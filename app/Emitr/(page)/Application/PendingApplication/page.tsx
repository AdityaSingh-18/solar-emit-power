"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Sun } from "lucide-react";

import { baseapi } from "@/app/constants/api";
import Pagination from "@/app/component/Pagination";
import PmTablePending, {
    type PmItem,
} from "@/app/component/Emitr/Table/PmTablepending";
import Image from "next/image";
declare global {
    interface Window {
        Razorpay: new (options: Record<string, unknown>) => {
            open: () => void;
            on: (event: string, callback: (response: unknown) => void) => void;
        };
    }
}

interface ApplicationApiResponse {
    success: boolean;
    message?: string;
    data?: PmItem[];
    pagination?: {
        totalRecords: number | string;
        totalPages: number | string;
        currentPage: number | string;
    };
}

interface ActionApiResponse {
    success: boolean;
    message?: string;
}

interface RecoveryApiResponse extends ActionApiResponse {
    recovered?: boolean;
    code?: string;
}

interface TokenOrderResponse extends ActionApiResponse {
    key_id: string;
    order_id: string;
    application_id: number;
    amount: number;
    amount_rupees: number;
    currency: string;
}

interface RazorpaySuccess {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

const TOKEN_AMOUNT = 11000;

const paymentStorageKey = (applicationId: string | number) =>
    `pm_surya_ghar_paid_token_${applicationId}`;

const readJsonResponse = async <T,>(response: Response): Promise<T> => {
    const text = await response.text();

    if (!text) throw new Error("Server returned an empty response");

    try {
        return JSON.parse(text) as T;
    } catch {
        throw new Error("Server returned an invalid response");
    }
};

const loadRazorpayCheckout = () =>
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

// Receipt Modal Component Integrated Directly
interface ReceiptModalProps {
    open: boolean;
    receipt: {
        paymentId: string;
        orderId: string;
        itemName: string;
        amount: number;
        date: string;
        userName: string;
        userEmail: string;
    } | null;
    onClose: () => void;
}

function TaxInvoiceReceiptModal({ open, receipt, onClose }: ReceiptModalProps) {
    if (!open || !receipt) return null;

    const handleDownload = () => {
        window.print();
    };

    const totalAmount = Number(receipt.amount);
    const subtotal = (totalAmount / 1.18).toFixed(2);
    const gstAmount = (totalAmount - Number(subtotal)).toFixed(2);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-none w-full max-w-2xl p-8 shadow-2xl border border-gray-300 text-gray-900">

                {/* Printable Content Area */}
                <div id="printable-receipt" className="space-y-6 bg-white">

                    {/* Header: Logo & Invoice Title */}
                    <div className="flex justify-between items-start border-b border-gray-200 pb-6">
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-3">
                                {/* Replace with your company logo img tag if available */}
                                {/* <div className="w-16 h-16 rounded-full border border-gray-300 flex items-center justify-center bg-gray-50 text-xs font-bold text-gray-500"> */}
                                <Image src="/solarlogo.svg" alt="" height={50} width={150} />
                                {/* </div> */}
                            </div>
                        </div>
                        <div className="text-right">
                            <h1 className="text-2xl font-bold tracking-widest text-gray-900">TAX INVOICE</h1>
                            <p className="text-sm font-mono text-gray-500 mt-1"># INV-{receipt.orderId.slice(-6).toUpperCase()}</p>
                        </div>
                    </div>

                    {/* Billed By & Billed To Section */}
                    <div className="grid grid-cols-2 gap-8 text-sm">
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Billed By</p>
                            <h3 className="font-bold text-gray-900">EMIT POWER</h3>
                            <p className="text-gray-600 mt-0.5">123 Business Street</p>
                            <p className="text-gray-600">Jaipur, Rajasthan</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Billed To</p>
                            <h3 className="font-bold text-gray-900">{receipt.userName || "Valued Customer"}</h3>
                            <p className="text-gray-600 mt-0.5">{receipt.userEmail || "N/A"}</p>
                            <p className="text-gray-600">Jaipur, Rajasthan</p>
                        </div>
                    </div>

                    {/* Invoice Date Details */}
                    <div className="grid grid-cols-2 gap-8 text-sm border-t border-b py-3 border-gray-200">
                        <div>
                            <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Invoice Date</span>
                            <span className="font-medium text-gray-800">{receipt.date}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Payment ID</span>
                            <span className="font-mono text-xs text-gray-800">{receipt.paymentId}</span>
                        </div>
                    </div>

                    {/* Item Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-300 text-xs font-bold text-gray-500 uppercase">
                                    <th className="pb-3">Item Description</th>
                                    <th className="pb-3 text-center">Qty</th>
                                    <th className="pb-3 text-right">Rate (₹)</th>
                                    <th className="pb-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700">
                                <tr>
                                    <td className="py-3 font-medium text-gray-900">{receipt.itemName}</td>
                                    <td className="py-3 text-center">1</td>
                                    <td className="py-3 text-right">₹{receipt.amount.toLocaleString("en-IN")}</td>
                                    <td className="py-3 text-right font-semibold">₹{receipt.amount.toLocaleString("en-IN")}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Payment Details & Summary Block */}
                    <div className="flex justify-between items-start pt-6 border-t border-gray-200">
                        <div className="w-1/2 pr-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Payment Details</p>
                            <div className="bg-gray-50 p-3 rounded text-xs text-gray-600 border border-gray-200 space-y-1">
                                <p className="font-semibold text-gray-800">Razorpay Secure Gateway</p>
                                <p className="font-mono text-[11px]">Txn: {receipt.paymentId}</p>
                            </div>
                        </div>

                        <div className="w-1/2 space-y-2 text-sm text-right pl-4">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="font-medium text-gray-800">₹{receipt.amount}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2 border-gray-100">
                                <span className="text-gray-500">IGST @ 18%</span>
                                <span className="font-medium text-gray-800">Included</span>
                            </div>
                            <div className="flex justify-between text-base font-bold pt-1 text-gray-900">
                                <span>Total Amount</span>
                                <span>₹{receipt.amount.toLocaleString("en-IN")}</span>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-200 print:hidden">
                    <button
                        onClick={() => {
                            onClose();
                            window.location.reload();
                        }}
                        className="px-5 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded text-sm font-semibold transition"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleDownload}

                        className="px-5 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded text-sm font-semibold transition shadow-sm"
                    >
                        Download PDF
                    </button>

                </div>

            </div>
        </div>
    );
}

export default function Page() {
    const [applications, setApplications] = useState<PmItem[]>([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [actionLoadingId, setActionLoadingId] = useState<
        string | number | null
    >(null);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Receipt modal states
    const [receiptData, setReceiptData] = useState<any | null>(null);
    const [showReceipt, setShowReceipt] = useState(false);

    const fetchApplications = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const userData = localStorage.getItem("user");

            if (!userData) throw new Error("User information not found.");

            const user = JSON.parse(userData);

            if (!user?.id) throw new Error("Invalid user information.");

            const response = await baseapi(
                `/api/pmSuryaGhar/getlist/list?user_id=${encodeURIComponent(
                    user.id,
                )}&page=${page}&limit=10&status=Pending`,
            );
            const result = await readJsonResponse<ApplicationApiResponse>(response);

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to fetch applications.");
            }

            setApplications(result.data || []);
            setTotal(Number(result.pagination?.totalRecords || 0));
            setCurrentPage(Number(result.pagination?.currentPage || page));
            setTotalPages(Math.max(Number(result.pagination?.totalPages || 1), 1));
        } catch (caughtError) {
            console.error("Fetch applications error:", caughtError);
            setApplications([]);
            setTotal(0);
            setError(
                caughtError instanceof Error
                    ? caughtError.message
                    : "Unable to fetch applications.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const getPageAfterRemoval = () =>
        applications.length === 1 && currentPage > 1
            ? currentPage - 1
            : currentPage;

    const handleDeleteApplication = async (id: string | number) => {
        if (actionLoadingId !== null) return;

        if (!window.confirm("Are you sure you want to delete this application?")) {
            return;
        }

        try {
            setActionLoadingId(id);
            setError("");
            setSuccessMessage("");

            const response = await baseapi(`/api/pmSuryaGhar/${id}`, {
                method: "DELETE",
            });
            const result = await readJsonResponse<ActionApiResponse>(response);

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete application.");
            }

            setSuccessMessage(result.message || "Application deleted successfully.");
            await fetchApplications(getPageAfterRemoval());
        } catch (caughtError) {
            console.error("Delete application error:", caughtError);
            setError(
                caughtError instanceof Error
                    ? caughtError.message
                    : "Unable to delete application.",
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    const verifyPaymentAndSubmit = async (
        applicationId: string | number,
        payment: RazorpaySuccess,
    ) => {
        const response = await baseapi(
            `/api/pmSuryaGhar/${applicationId}/token-payment/verify-and-submit`,
            {
                method: "POST",
                body: JSON.stringify(payment),
            },
        );
        const result = await readJsonResponse<ActionApiResponse>(response);

        if (!response.ok || !result.success) {
            throw new Error(
                result.message ||
                "Payment succeeded, but submission confirmation failed. Click Submit again; no second payment will be taken.",
            );
        }

        return result;
    };

    const recoverExistingPayment = async (applicationId: string | number) => {
        const response = await baseapi(
            `/api/pmSuryaGhar/${applicationId}/token-payment/recover-and-submit`,
            { method: "POST", body: JSON.stringify({}) },
        );
        const result = await readJsonResponse<RecoveryApiResponse>(response);

        if (response.ok && result.success) return result;

        if (result.code === "NO_CAPTURED_PAYMENT") return null;

        throw new Error(
            result.message || "Unable to check previous token payment.",
        );
    };

    const handleSubmitApplication = async (item: PmItem) => {
        const id = item.id;

        if (actionLoadingId !== null) return;

        if (
            !window.confirm(
                `Pay fixed token amount of ₹${TOKEN_AMOUNT.toLocaleString(
                    "en-IN",
                )} and submit this application?`,
            )
        ) {
            return;
        }

        try {
            setActionLoadingId(id);
            setError("");
            setSuccessMessage("");

            const userData = localStorage.getItem("user");
            const user = userData ? JSON.parse(userData) : {};

            const savedPayment = localStorage.getItem(paymentStorageKey(id));

            if (savedPayment) {
                const parsedPayment: RazorpaySuccess = JSON.parse(savedPayment);
                await verifyPaymentAndSubmit(id, parsedPayment);
                localStorage.removeItem(paymentStorageKey(id));

                // Trigger Receipt View
                setReceiptData({
                    paymentId: parsedPayment.razorpay_payment_id,
                    orderId: parsedPayment.razorpay_order_id,
                    itemName: "PM Surya Ghar Token Amount",
                    amount: TOKEN_AMOUNT,
                    date: new Date().toLocaleDateString("en-IN"),
                    userName: user.name || (item as any).applicant_name || "",
                    userEmail: user.email || (item as any).email || "",
                });
                setShowReceipt(true);
                return;
            }

            // Handles payment captured at Razorpay when earlier callback failed
            const recoveredPayment = await recoverExistingPayment(id);

            if (recoveredPayment) {
                localStorage.removeItem(paymentStorageKey(id));
                setSuccessMessage(
                    recoveredPayment.message ||
                    "Existing ₹11,000 payment recovered and application submitted.",
                );
                await fetchApplications(getPageAfterRemoval());
                return;
            }

            await loadRazorpayCheckout();

            const orderResponse = await baseapi(
                "/api/pmSuryaGhar/token-payment/order",
                {
                    method: "POST",
                    body: JSON.stringify({ application_id: id }),
                },
            );
            const order = await readJsonResponse<TokenOrderResponse>(orderResponse);

            if (!orderResponse.ok || !order.success) {
                throw new Error(order.message || "Unable to create payment order.");
            }

            await new Promise<void>((resolve, reject) => {
                const checkout = new window.Razorpay({
                    key: order.key_id,
                    amount: order.amount,
                    currency: order.currency,
                    name: "Emit Power",
                    description: "PM Surya Ghar token amount",
                    order_id: order.order_id,
                    prefill: {
                        name:
                            (item as PmItem & { applicant_name?: string }).applicant_name ||
                            user.name ||
                            "",
                        email: (item as PmItem & { email?: string }).email || user.email || "",
                        contact: (item as PmItem & { mobile?: string }).mobile || user.mobile || "",
                    },
                    notes: { application_id: String(id) },
                    retry: { enabled: true },
                    theme: { color: "#f97316" },
                    modal: {
                        ondismiss: () =>
                            reject(
                                new Error("Payment cancelled. Application is still Pending."),
                            ),
                    },
                    handler: async (payment: RazorpaySuccess) => {
                        try {
                            localStorage.setItem(
                                paymentStorageKey(id),
                                JSON.stringify(payment),
                            );
                            await verifyPaymentAndSubmit(id, payment);
                            localStorage.removeItem(paymentStorageKey(id));

                            // Set receipt data and pop up modal
                            setReceiptData({
                                paymentId: payment.razorpay_payment_id,
                                orderId: payment.razorpay_order_id,
                                itemName: "PM Surya Ghar Token Amount",
                                amount: TOKEN_AMOUNT,
                                date: new Date().toLocaleDateString("en-IN"),
                                userName: user.name || (item as any).applicant_name || "",
                                userEmail: user.email || (item as any).email || "",
                            });
                            setShowReceipt(true);
                            resolve();
                        } catch (caughtError) {
                            reject(caughtError);
                        }
                    },
                });

                checkout.on("payment.failed", (response) => {
                    console.error("Razorpay payment failed:", response);
                });
                checkout.open();
            });

            await fetchApplications(getPageAfterRemoval());
        } catch (caughtError) {
            console.error("Pay and submit error:", caughtError);
            setError(
                caughtError instanceof Error
                    ? caughtError.message
                    : "Unable to pay token amount and submit application.",
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    useEffect(() => {
        void fetchApplications(1);
    }, [fetchApplications]);

    useEffect(() => {
        if (!successMessage) return;
        const timeout = window.setTimeout(() => setSuccessMessage(""), 4000);
        return () => window.clearTimeout(timeout);
    }, [successMessage]);

    if (loading && applications.length === 0) {
        return (
            <div className="flex min-h-75 items-center justify-center">
                <div className="text-center">
                    <Loader2 className="mx-auto h-9 w-9 animate-spin text-blue-900" />
                    <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading applications...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="flex items-center gap-2 font-bold text-slate-900">
                        <Sun size={20} className="text-orange-500" />
                        PM Surya Ghar Applications
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Pay ₹11,000 token amount and submit pending applications
                    </p>
                </div>
                <div className="rounded-lg bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700">
                    Total Applications: {total}
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {successMessage}
                </div>
            )}

            {actionLoadingId !== null && (
                <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
                    <Loader2 size={17} className="animate-spin" />
                    Processing payment and application...
                </div>
            )}

            <PmTablePending
                data={applications}
                onDelete={(item) => void handleDeleteApplication(item.id)}
                onSubmit={(item) => void handleSubmitApplication(item)}
                onEdit={(item) => {
                    // Navigate or route to your form page with edit mode, e.g.:
                    window.location.href = `/Emitr/Application/NewApplication?edit=${item.id}`;
                }}
            />

            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => {
                        if (!loading && actionLoadingId === null && page !== currentPage) {
                            void fetchApplications(page);
                        }
                    }}
                />
            )}

            {/* Tax Invoice Receipt Modal Popup */}
            <TaxInvoiceReceiptModal
                open={showReceipt}
                receipt={receiptData}
                onClose={() => {
                    setShowReceipt(false);
                    window.location.reload();
                }}
            />
        </div>
    );
}