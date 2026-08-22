import { baseapi } from "@/app/constants/api";

export type PmPaymentItem = {
  id: string | number;
  applicant_name?: string | null;
  email?: string | null;
  mobile?: string | null;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  code?: string;
  key_id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
};

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (response: unknown) => void) => void;
    };
  }
}

const readResponse = async (response: Response) => {
  const text = await response.text();
  if (!text) throw new Error("Server returned an empty response");

  try {
    return JSON.parse(text) as ApiResponse;
  } catch {
    throw new Error("Server returned an invalid response");
  }
};

const loadRazorpay = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();

    const src = "https://checkout.razorpay.com/v1/checkout.js";
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`,
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Unable to load Razorpay checkout")),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Unable to load Razorpay checkout"));
    document.body.appendChild(script);
  });

const storageKey = (id: string | number) => `admin_pm_token_payment_${id}`;

const verifyAndSubmit = async (
  applicationId: string | number,
  payment: RazorpaySuccess,
) => {
  const response = await baseapi(
    `/api/pmSuryaGhar/${applicationId}/token-payment/verify-and-submit`,
    { method: "POST", body: JSON.stringify(payment) },
  );
  const result = await readResponse(response);

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Payment succeeded but submission failed. Click Submit again; payment will not repeat.",
    );
  }

  return result;
};

export const adminPayTokenAndSubmit = async (item: PmPaymentItem) => {
  const saved = localStorage.getItem(storageKey(item.id));

  if (saved) {
    const result = await verifyAndSubmit(item.id, JSON.parse(saved));
    localStorage.removeItem(storageKey(item.id));
    return result;
  }

  const recoveryResponse = await baseapi(
    `/api/pmSuryaGhar/${item.id}/token-payment/recover-and-submit`,
    { method: "POST", body: JSON.stringify({}) },
  );
  const recovery = await readResponse(recoveryResponse);

  if (recoveryResponse.ok && recovery.success) return recovery;

  if (recovery.code !== "NO_CAPTURED_PAYMENT") {
    throw new Error(recovery.message || "Unable to check previous payment");
  }

  await loadRazorpay();

  const orderResponse = await baseapi("/api/pmSuryaGhar/token-payment/order", {
    method: "POST",
    body: JSON.stringify({ application_id: item.id }),
  });
  const order = await readResponse(orderResponse);

  if (
    !orderResponse.ok ||
    !order.success ||
    !order.key_id ||
    !order.order_id ||
    !order.amount ||
    !order.currency
  ) {
    throw new Error(order.message || "Unable to create token payment order");
  }

  return new Promise<ApiResponse>((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Emit Power",
      description: "PM Surya Ghar ₹11,000 token amount",
      prefill: {
        name: item.applicant_name || "",
        email: item.email || "",
        contact: item.mobile || "",
      },
      notes: { application_id: String(item.id), paid_from: "admin_panel" },
      retry: { enabled: true },
      theme: { color: "#f97316" },
      modal: {
        ondismiss: () =>
          reject(new Error("Payment cancelled. Application is still Pending.")),
      },
      handler: async (payment: RazorpaySuccess) => {
        try {
          localStorage.setItem(storageKey(item.id), JSON.stringify(payment));
          const result = await verifyAndSubmit(item.id, payment);
          localStorage.removeItem(storageKey(item.id));
          resolve(result);
        } catch (error) {
          reject(error);
        }
      },
    });

    checkout.on("payment.failed", (response) => {
      console.error("Admin Razorpay payment failed:", response);
    });
    checkout.open();
  });
};
