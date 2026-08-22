"use client";

import React, {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  Banknote,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Clock3,
  Copy,
  Download,
  Eye,
  Filter,
  FilterX,
  Landmark,
  Loader2,
  RefreshCcw,
  Search,
  ShieldCheck,
  Smartphone,
  User,
  WalletCards,
  X,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type WithdrawalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

type PaymentMethod =
  | "bank"
  | "upi";

type WithdrawalRequest = {
  id: number;
  request_key: string;

  wallet_id: number;
  user_id: number;

  amount: string;
  status: WithdrawalStatus;
  payment_method: PaymentMethod;

  account_holder_name?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
  ifsc_code?: string | null;
  upi_id?: string | null;

  user_note?: string | null;
  admin_remark?: string | null;

  processed_by?: number | null;
  processed_by_name?: string | null;
  processed_at?: string | null;

  wallet_transaction_id?: number | null;
  wallet_transaction_key?: string | null;

  balance_before?: string | null;
  balance_after?: string | null;
  transaction_created_at?: string | null;

  created_at: string;
  updated_at?: string | null;

  name?: string | null;
  phone?: string | null;
  email?: string | null;

  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_kiosk_name?: string | null;
};

type WithdrawalSummary = {
  total_requests: number;
  total_requested_amount: string;

  pending_count: number;
  pending_amount: string;

  approved_count: number;
  approved_amount: string;

  rejected_count: number;
  rejected_amount: string;

  cancelled_count: number;
  cancelled_amount: string;
};

type PaginationData = {
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

type ListResponse = {
  success: boolean;
  message?: string;

  data?: WithdrawalRequest[];

  summary?: WithdrawalSummary;

  pagination?: PaginationData;
};

type ProcessResponse = {
  success: boolean;
  message?: string;

  data?: {
    request_id?: number;
    transaction_id?: number;
    amount?: string;
    balance_before?: string;
    balance_after?: string;
  };
};

type Filters = {
  search: string;
  status: string;
  paymentMethod: string;
  startDate: string;
  endDate: string;
};

type ProcessModalState = {
  request: WithdrawalRequest;
  action: "approve" | "reject";
} | null;

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const PAGE_LIMIT = 10;

const DEFAULT_FILTERS: Filters = {
  search: "",
  status: "",
  paymentMethod: "",
  startDate: "",
  endDate: "",
};

const DEFAULT_SUMMARY: WithdrawalSummary = {
  total_requests: 0,
  total_requested_amount: "0.00",

  pending_count: 0,
  pending_amount: "0.00",

  approved_count: 0,
  approved_amount: "0.00",

  rejected_count: 0,
  rejected_amount: "0.00",

  cancelled_count: 0,
  cancelled_amount: "0.00",
};

const REJECTION_REASONS = [
  "Incorrect bank account details",
  "Invalid IFSC code",
  "Account holder name does not match",
  "Invalid UPI ID",
  "Insufficient wallet balance",
  "Duplicate withdrawal request",
  "Additional verification required",
  "Other",
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

async function readResponse<T>(
  response: Response
): Promise<T> {
  const text =
    await response.text();

  if (!text) {
    throw new Error(
      "Server returned an empty response"
    );
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      "Server returned an invalid response"
    );
  }
}

function formatCurrency(
  value?: string | number | null
) {
  const amount =
    Number(value || 0);

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(
    Number.isFinite(amount)
      ? amount
      : 0
  );
}

function formatDate(
  value?: string | null
) {
  if (!value) {
    return "Not available";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function getDisplayName(
  request: WithdrawalRequest
) {
  return (
    request.emitra_owner_name ||
    request.name ||
    "E-Mitra User"
  );
}

function maskAccountNumber(
  value?: string | null
) {
  if (!value) {
    return "Not available";
  }

  if (value.length <= 4) {
    return value;
  }

  return `${"•".repeat(
    Math.max(
      4,
      value.length - 4
    )
  )}${value.slice(-4)}`;
}

function escapeCsv(
  value: unknown
) {
  const text =
    String(value ?? "");

  return `"${text.replace(
    /"/g,
    '""'
  )}"`;
}

/* -------------------------------------------------------------------------- */
/* Copy button                                                                */
/* -------------------------------------------------------------------------- */

function CopyButton({
  value,
  label = "Copy",
}: {
  value?: string | null;
  label?: string;
}) {
  const [copied, setCopied] =
    useState(false);

  const copyValue = async () => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(
        value
      );

      setCopied(true);

      window.setTimeout(
        () => {
          setCopied(false);
        },
        1500
      );
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      disabled={!value}
      onClick={copyValue}
      title={label}
      className="
        inline-flex h-8
        shrink-0 items-center
        justify-center gap-1
        rounded-lg border
        border-slate-300
        bg-white px-2
        text-xs font-bold
        text-slate-600
        hover:bg-slate-100
        disabled:opacity-40
      "
    >
      {copied ? (
        <Check
          size={13}
          className="text-emerald-600"
        />
      ) : (
        <Copy size={13} />
      )}

      {copied
        ? "Copied"
        : label}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Status badge                                                               */
/* -------------------------------------------------------------------------- */

function StatusBadge({
  status,
}: {
  status: WithdrawalStatus;
}) {
  const styles: Record<
    WithdrawalStatus,
    string
  > = {
    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    approved:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    rejected:
      "border-red-200 bg-red-50 text-red-700",

    cancelled:
      "border-slate-200 bg-slate-100 text-slate-600",
  };

  const icons: Record<
    WithdrawalStatus,
    React.ReactNode
  > = {
    pending: (
      <Clock3 size={13} />
    ),

    approved: (
      <CheckCircle2
        size={13}
      />
    ),

    rejected: (
      <CircleX size={13} />
    ),

    cancelled: (
      <CircleX size={13} />
    ),
  };

  return (
    <span
      className={`
        inline-flex items-center
        gap-1 rounded-full
        border px-2.5 py-1
        text-xs font-bold
        capitalize
        ${styles[status]}
      `}
    >
      {icons[status]}
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Payment badge                                                              */
/* -------------------------------------------------------------------------- */

function PaymentBadge({
  method,
}: {
  method: PaymentMethod;
}) {
  const isBank =
    method === "bank";

  return (
    <span
      className={`
        inline-flex items-center
        gap-1 rounded-full
        px-2.5 py-1
        text-xs font-bold
        uppercase
        ${
          isBank
            ? "bg-blue-50 text-blue-700"
            : "bg-violet-50 text-violet-700"
        }
      `}
    >
      {isBank ? (
        <Landmark size={13} />
      ) : (
        <Smartphone
          size={13}
        />
      )}

      {isBank
        ? "Bank"
        : "UPI"}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Summary card                                                               */
/* -------------------------------------------------------------------------- */

function SummaryCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;

  tone:
    | "blue"
    | "amber"
    | "green"
    | "red"
    | "slate";
}) {
  const styles = {
    blue:
      "border-blue-100 bg-blue-50 text-blue-700",

    amber:
      "border-amber-100 bg-amber-50 text-amber-700",

    green:
      "border-emerald-100 bg-emerald-50 text-emerald-700",

    red:
      "border-red-100 bg-red-50 text-red-700",

    slate:
      "border-slate-200 bg-slate-50 text-slate-700",
  }[tone];

  return (
    <div
      className={`
        min-w-0 rounded-2xl
        border p-4 shadow-sm
        ${styles}
      `}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-wide opacity-75">
            {label}
          </p>

          <p
            className="mt-1 truncate text-xl font-black sm:text-2xl"
            title={String(value)}
          >
            {value}
          </p>

          <p className="mt-1 truncate text-xs opacity-70">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80">
          {icon}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pagination                                                                 */
/* -------------------------------------------------------------------------- */

function Pagination({
  page,
  totalPages,
  totalRecords,
  loading,
  onChange,
}: {
  page: number;
  totalPages: number;
  totalRecords: number;
  loading: boolean;
  onChange: (
    page: number
  ) => void;
}) {
  if (totalPages <= 1) {
    return null;
  }

  const pages: Array<
    number | "ellipsis"
  > = [];

  if (totalPages <= 7) {
    for (
      let index = 1;
      index <= totalPages;
      index += 1
    ) {
      pages.push(index);
    }
  } else {
    pages.push(1);

    if (page > 4) {
      pages.push(
        "ellipsis"
      );
    }

    const start =
      Math.max(
        2,
        page - 1
      );

    const end =
      Math.min(
        totalPages - 1,
        page + 1
      );

    for (
      let index = start;
      index <= end;
      index += 1
    ) {
      pages.push(index);
    }

    if (
      page <
      totalPages - 3
    ) {
      pages.push(
        "ellipsis"
      );
    }

    pages.push(
      totalPages
    );
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        Page {page} of{" "}
        {totalPages} •{" "}
        {totalRecords} request
        {totalRecords === 1
          ? ""
          : "s"}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={
            loading ||
            page <= 1
          }
          onClick={() =>
            onChange(
              page - 1
            )
          }
          className="
            inline-flex h-9
            items-center gap-1
            rounded-lg border
            border-slate-300
            bg-white px-3
            text-sm font-semibold
            text-slate-700
            hover:bg-slate-50
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <ChevronLeft
            size={15}
          />

          Previous
        </button>

        {pages.map(
          (
            pageItem,
            index
          ) => {
            if (
              pageItem ===
              "ellipsis"
            ) {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="flex h-9 w-9 items-center justify-center text-sm text-slate-400"
                >
                  ...
                </span>
              );
            }

            return (
              <button
                key={pageItem}
                type="button"
                disabled={
                  loading
                }
                onClick={() =>
                  onChange(
                    pageItem
                  )
                }
                className={`
                  flex h-9 min-w-9
                  items-center
                  justify-center
                  rounded-lg border
                  px-2 text-sm
                  font-bold
                  ${
                    page ===
                    pageItem
                      ? "border-blue-700 bg-blue-700 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }
                `}
              >
                {pageItem}
              </button>
            );
          }
        )}

        <button
          type="button"
          disabled={
            loading ||
            page >=
              totalPages
          }
          onClick={() =>
            onChange(
              page + 1
            )
          }
          className="
            inline-flex h-9
            items-center gap-1
            rounded-lg border
            border-slate-300
            bg-white px-3
            text-sm font-semibold
            text-slate-700
            hover:bg-slate-50
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          Next

          <ChevronRight
            size={15}
          />
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Detail field                                                               */
/* -------------------------------------------------------------------------- */

function DetailField({
  label,
  value,
  copyValue,
  fullWidth = false,
}: {
  label: string;
  value: React.ReactNode;
  copyValue?: string | null;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={`
        min-w-0 rounded-xl
        border border-slate-200
        bg-slate-50 p-3
        ${
          fullWidth
            ? "sm:col-span-2"
            : ""
        }
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            {label}
          </p>

          <div className="mt-1 break-words text-sm font-semibold text-slate-900">
            {value}
          </div>
        </div>

        {copyValue && (
          <CopyButton
            value={
              copyValue
            }
          />
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Details modal                                                              */
/* -------------------------------------------------------------------------- */

function RequestDetailsModal({
  request,
  onClose,
  onApprove,
  onReject,
}: {
  request: WithdrawalRequest;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const [
    showAccount,
    setShowAccount,
  ] = useState(false);

  useEffect(() => {
    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (
        event.key ===
        "Escape"
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        "";
    };
  }, [onClose]);

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-center
        justify-center
        bg-slate-950/60
        p-3 backdrop-blur-sm
      "
      onMouseDown={(
        event
      ) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 bg-slate-950 px-5 py-4 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">
              Withdrawal
              Request
            </h2>

            <p className="truncate text-xs text-slate-300">
              {
                request.request_key
              }
            </p>
          </div>

          <button
            type="button"
            onClick={
              onClose
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={
                    request.status
                  }
                />

                <PaymentBadge
                  method={
                    request.payment_method
                  }
                />
              </div>

              <h3 className="mt-3 text-lg font-black text-slate-950">
                {getDisplayName(
                  request
                )}
              </h3>

              <p className="text-xs text-slate-500">
                User #
                {
                  request.user_id
                }
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase text-slate-500">
                Requested
                Amount
              </p>

              <p className="mt-1 text-3xl font-black text-slate-950">
                {formatCurrency(
                  request.amount
                )}
              </p>
            </div>
          </div>

          <h4 className="mt-5 flex items-center gap-2 font-bold text-slate-900">
            <User
              size={17}
              className="text-blue-700"
            />

            E-Mitra
            Details
          </h4>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailField
              label="Owner Name"
              value={getDisplayName(
                request
              )}
            />

            <DetailField
              label="Mobile Number"
              value={
                request.phone ||
                "Not available"
              }
              copyValue={
                request.phone
              }
            />

            <DetailField
              label="Email"
              value={
                request.email ||
                "Not available"
              }
              copyValue={
                request.email
              }
            />

            <DetailField
              label="Kiosk Code"
              value={
                request.emitra_kiosk_code ||
                "Not available"
              }
              copyValue={
                request.emitra_kiosk_code
              }
            />

            <DetailField
              label="Kiosk Name"
              value={
                request.emitra_kiosk_name ||
                "Not available"
              }
              fullWidth
            />
          </div>

          <h4 className="mt-5 flex items-center gap-2 font-bold text-slate-900">
            {request.payment_method ===
            "bank" ? (
              <Landmark
                size={17}
                className="text-blue-700"
              />
            ) : (
              <Smartphone
                size={17}
                className="text-violet-700"
              />
            )}

            Payment Details
          </h4>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {request.payment_method ===
            "bank" ? (
              <>
                <DetailField
                  label="Account Holder"
                  value={
                    request.account_holder_name ||
                    "Not available"
                  }
                  copyValue={
                    request.account_holder_name
                  }
                />

                <DetailField
                  label="Bank Name"
                  value={
                    request.bank_name ||
                    "Not available"
                  }
                  copyValue={
                    request.bank_name
                  }
                />

                <DetailField
                  label="Account Number"
                  value={
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        {showAccount
                          ? request.account_number ||
                            "Not available"
                          : maskAccountNumber(
                              request.account_number
                            )}
                      </span>

                      {request.account_number && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowAccount(
                              (
                                current
                              ) =>
                                !current
                            )
                          }
                          className="text-xs font-bold text-blue-700"
                        >
                          {showAccount
                            ? "Hide"
                            : "Show"}
                        </button>
                      )}
                    </div>
                  }
                  copyValue={
                    request.account_number
                  }
                />

                <DetailField
                  label="IFSC Code"
                  value={
                    request.ifsc_code ||
                    "Not available"
                  }
                  copyValue={
                    request.ifsc_code
                  }
                />
              </>
            ) : (
              <DetailField
                label="UPI ID"
                value={
                  request.upi_id ||
                  "Not available"
                }
                copyValue={
                  request.upi_id
                }
                fullWidth
              />
            )}
          </div>

          <h4 className="mt-5 flex items-center gap-2 font-bold text-slate-900">
            <WalletCards
              size={17}
              className="text-blue-700"
            />

            Request &
            Transaction
          </h4>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailField
              label="Request ID"
              value={`#${request.id}`}
            />

            <DetailField
              label="Request Key"
              value={
                request.request_key
              }
              copyValue={
                request.request_key
              }
            />

            <DetailField
              label="Requested At"
              value={formatDate(
                request.created_at
              )}
            />

            <DetailField
              label="Processed At"
              value={formatDate(
                request.processed_at
              )}
            />

            <DetailField
              label="Processed By"
              value={
                request.processed_by_name ||
                (request.processed_by
                  ? `User #${request.processed_by}`
                  : "Not processed")
              }
            />

            <DetailField
              label="Transaction ID"
              value={
                request.wallet_transaction_id
                  ? `#${request.wallet_transaction_id}`
                  : "Not available"
              }
            />

            <DetailField
              label="Transaction Reference"
              value={
                request.wallet_transaction_key ||
                "Not available"
              }
              copyValue={
                request.wallet_transaction_key
              }
            />

            <DetailField
              label="Transaction Date"
              value={formatDate(
                request.transaction_created_at
              )}
            />

            <DetailField
              label="Balance Before"
              value={formatCurrency(
                request.balance_before
              )}
            />

            <DetailField
              label="Balance After"
              value={formatCurrency(
                request.balance_after
              )}
            />
          </div>

          {request.user_note && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                User Note
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-blue-950">
                {
                  request.user_note
                }
              </p>
            </div>
          )}

          {request.admin_remark && (
            <div
              className={`mt-4 rounded-xl border p-4 ${
                request.status ===
                "rejected"
                  ? "border-red-200 bg-red-50 text-red-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wide">
                {request.status ===
                "rejected"
                  ? "Rejection Reason"
                  : "Approval Remark"}
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                {
                  request.admin_remark
                }
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={
              onClose
            }
            className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
          >
            Close
          </button>

          {request.status ===
            "pending" && (
            <>
              <button
                type="button"
                onClick={
                  onReject
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800"
              >
                <CircleX
                  size={16}
                />

                Reject
              </button>

              <button
                type="button"
                onClick={
                  onApprove
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <CheckCircle2
                  size={16}
                />

                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Process modal                                                              */
/* -------------------------------------------------------------------------- */

function ProcessRequestModal({
  modal,
  processing,
  error,
  onClose,
  onSubmit,
}: {
  modal: NonNullable<ProcessModalState>;
  processing: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (
    remark: string
  ) => Promise<void>;
}) {
  const isApprove =
    modal.action ===
    "approve";

  const [
    selectedReason,
    setSelectedReason,
  ] = useState("");

  const [
    customRemark,
    setCustomRemark,
  ] = useState("");

  const [
    paymentReference,
    setPaymentReference,
  ] = useState("");

  const finalRemark =
    isApprove
      ? [
          customRemark.trim(),

          paymentReference.trim()
            ? `Payment Reference/UTR: ${paymentReference.trim()}`
            : "",
        ]
          .filter(Boolean)
          .join(" | ")
      : selectedReason ===
          "Other"
        ? customRemark.trim()
        : [
            selectedReason,
            customRemark.trim(),
          ]
            .filter(Boolean)
            .join(" - ");

  useEffect(() => {
    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (
        event.key ===
          "Escape" &&
        !processing
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        "";
    };
  }, [
    processing,
    onClose,
  ]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(
        event
      ) => {
        if (
          event.target ===
            event.currentTarget &&
          !processing
        ) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={(
          event: FormEvent
        ) => {
          event.preventDefault();

          void onSubmit(
            finalRemark
          );
        }}
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div
          className={`flex items-center justify-between px-5 py-4 text-white ${
            isApprove
              ? "bg-emerald-700"
              : "bg-red-700"
          }`}
        >
          <div>
            <h2 className="text-lg font-bold">
              {isApprove
                ? "Approve Withdrawal"
                : "Reject Withdrawal"}
            </h2>

            <p className="text-xs text-white/80">
              {
                modal.request
                  .request_key
              }
            </p>
          </div>

          <button
            type="button"
            disabled={
              processing
            }
            onClick={
              onClose
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[78dvh] overflow-y-auto p-5">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="min-w-0">
              <p className="truncate font-bold text-slate-900">
                {getDisplayName(
                  modal.request
                )}
              </p>

              <p className="text-xs text-slate-500">
                User #
                {
                  modal.request
                    .user_id
                }
              </p>
            </div>

            <p className="shrink-0 text-xl font-black text-slate-950">
              {formatCurrency(
                modal.request
                  .amount
              )}
            </p>
          </div>

          {isApprove ? (
            <>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <p>
                  Approve करते
                  ही{" "}
                  <strong>
                    {formatCurrency(
                      modal
                        .request
                        .amount
                    )}
                  </strong>{" "}
                  user wallet से
                  debit हो जाएगा।
                </p>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-bold text-slate-700">
                  Payment
                  Reference /
                  UTR
                </label>

                <input
                  value={
                    paymentReference
                  }
                  onChange={(
                    event
                  ) =>
                    setPaymentReference(
                      event
                        .target
                        .value
                    )
                  }
                  maxLength={
                    100
                  }
                  placeholder="Example: UTR123456789"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-bold text-slate-700">
                  Approval
                  Remark
                </label>

                <textarea
                  value={
                    customRemark
                  }
                  onChange={(
                    event
                  ) =>
                    setCustomRemark(
                      event
                        .target
                        .value
                    )
                  }
                  rows={4}
                  maxLength={
                    150
                  }
                  placeholder="Optional approval remark..."
                  className="w-full resize-none rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </>
          ) : (
            <>
              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-bold text-slate-700">
                  Rejection
                  Reason
                  <span className="text-red-600">
                    {" "}
                    *
                  </span>
                </label>

                <select
                  required
                  value={
                    selectedReason
                  }
                  onChange={(
                    event
                  ) =>
                    setSelectedReason(
                      event
                        .target
                        .value
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-red-500"
                >
                  <option value="">
                    Select reason
                  </option>

                  {REJECTION_REASONS.map(
                    (
                      reason
                    ) => (
                      <option
                        key={
                          reason
                        }
                        value={
                          reason
                        }
                      >
                        {reason}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-bold text-slate-700">
                  Additional
                  Details

                  {selectedReason ===
                    "Other" && (
                    <span className="text-red-600">
                      {" "}
                      *
                    </span>
                  )}
                </label>

                <textarea
                  required={
                    selectedReason ===
                    "Other"
                  }
                  value={
                    customRemark
                  }
                  onChange={(
                    event
                  ) =>
                    setCustomRemark(
                      event
                        .target
                        .value
                    )
                  }
                  rows={4}
                  maxLength={
                    200
                  }
                  placeholder="Explain rejection reason..."
                  className="w-full resize-none rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-red-500"
                />
              </div>
            </>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              {error}
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={
                processing
              }
              onClick={
                onClose
              }
              className="h-10 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                processing ||
                (!isApprove &&
                  (!selectedReason ||
                    (selectedReason ===
                      "Other" &&
                      !customRemark.trim())))
              }
              className={`
                inline-flex h-10
                items-center
                justify-center
                gap-2 rounded-xl
                px-5 text-sm
                font-bold text-white
                disabled:opacity-50
                ${
                  isApprove
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-red-700 hover:bg-red-800"
                }
              `}
            >
              {processing ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : isApprove ? (
                <CheckCircle2
                  size={16}
                />
              ) : (
                <CircleX
                  size={16}
                />
              )}

              {processing
                ? "Processing..."
                : isApprove
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main page                                                                  */
/* -------------------------------------------------------------------------- */

export default function AdminWalletWithdrawalsPage() {
  const [
    requests,
    setRequests,
  ] =
    useState<
      WithdrawalRequest[]
    >([]);

  const [
    summary,
    setSummary,
  ] =
    useState<WithdrawalSummary>(
      DEFAULT_SUMMARY
    );

  const [
    filters,
    setFilters,
  ] =
    useState<Filters>(
      DEFAULT_FILTERS
    );

  const [
    debouncedSearch,
    setDebouncedSearch,
  ] = useState("");

  const [page, setPage] =
    useState(1);

  const [
    totalRecords,
    setTotalRecords,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(0);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    selectedRequest,
    setSelectedRequest,
  ] =
    useState<WithdrawalRequest | null>(
      null
    );

  const [
    processModal,
    setProcessModal,
  ] =
    useState<ProcessModalState>(
      null
    );

  const [
    processing,
    setProcessing,
  ] = useState(false);

  const [
    processError,
    setProcessError,
  ] = useState("");

  const [
    refreshKey,
    setRefreshKey,
  ] = useState(0);

  const [
    showFilters,
    setShowFilters,
  ] = useState(true);

  const controllerRef =
    useRef<AbortController | null>(
      null
    );

  /* Search debounce */

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setDebouncedSearch(
            filters.search.trim()
          );

          setPage(1);
        },
        400
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, [filters.search]);

  /* Fetch data */

  const fetchRequests =
    useCallback(async () => {
      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current =
        controller;

      setLoading(true);
      setError("");

      try {
        const params =
          new URLSearchParams({
            page: String(page),
            limit: String(
              PAGE_LIMIT
            ),
          });

        if (
          debouncedSearch
        ) {
          params.set(
            "search",
            debouncedSearch
          );
        }

        if (
          filters.status
        ) {
          params.set(
            "status",
            filters.status
          );
        }

        if (
          filters.paymentMethod
        ) {
          params.set(
            "payment_method",
            filters.paymentMethod
          );
        }

        if (
          filters.startDate
        ) {
          params.set(
            "start_date",
            filters.startDate
          );
        }

        if (
          filters.endDate
        ) {
          params.set(
            "end_date",
            filters.endDate
          );
        }

        const response =
          await baseapi(
            `/api/wallet/withdrawals/admin?${params.toString()}`,
            {
              method:
                "GET",

              signal:
                controller.signal,
            }
          );

        const result =
          await readResponse<ListResponse>(
            response
          );

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.message ||
              "Unable to fetch withdrawal requests"
          );
        }

        setRequests(
          Array.isArray(
            result.data
          )
            ? result.data
            : []
        );

        setSummary(
          result.summary ||
            DEFAULT_SUMMARY
        );

        setTotalRecords(
          Number(
            result
              .pagination
              ?.totalRecords ||
              0
          )
        );

        setTotalPages(
          Number(
            result
              .pagination
              ?.totalPages ||
              0
          )
        );

        const serverPages =
          Number(
            result
              .pagination
              ?.totalPages ||
              0
          );

        if (
          serverPages > 0 &&
          page >
            serverPages
        ) {
          setPage(
            serverPages
          );
        }
      } catch (
        fetchError
      ) {
        if (
          fetchError instanceof
            Error &&
          fetchError.name ===
            "AbortError"
        ) {
          return;
        }

        setError(
          fetchError instanceof
            Error
            ? fetchError.message
            : "Unable to fetch withdrawal requests"
        );
      } finally {
        if (
          !controller
            .signal.aborted
        ) {
          setLoading(
            false
          );
        }
      }
    }, [
      page,
      debouncedSearch,
      filters.status,
      filters.paymentMethod,
      filters.startDate,
      filters.endDate,
      refreshKey,
    ]);

  useEffect(() => {
    void fetchRequests();

    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchRequests]);

  /* Update filter */

  const updateFilter = <
    K extends keyof Filters,
  >(
    key: K,
    value: Filters[K]
  ) => {
    setFilters(
      (current) => ({
        ...current,
        [key]: value,
      })
    );

    if (
      key !== "search"
    ) {
      setPage(1);
    }
  };

  /* Reset filters */

  const resetFilters =
    () => {
      setFilters(
        DEFAULT_FILTERS
      );

      setDebouncedSearch(
        ""
      );

      setPage(1);
    };

  /* Process approve/reject */

  const processRequest =
    async (
      remark: string
    ) => {
      if (!processModal) {
        return;
      }

      setProcessing(true);
      setProcessError("");
      setSuccess("");

      try {
        const response =
          await baseapi(
            `/api/wallet/withdrawals/${processModal.request.id}/process`,
            {
              method:
                "PATCH",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify(
                {
                  action:
                    processModal.action,

                  admin_remark:
                    remark ||
                    null,
                }
              ),
            }
          );

        const result =
          await readResponse<ProcessResponse>(
            response
          );

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.message ||
              "Unable to process withdrawal request"
          );
        }

        setSuccess(
          result.message ||
            "Withdrawal request processed successfully"
        );

        setProcessModal(
          null
        );

        setSelectedRequest(
          null
        );

        setRefreshKey(
          (current) =>
            current + 1
        );
      } catch (
        requestError
      ) {
        setProcessError(
          requestError instanceof
            Error
            ? requestError.message
            : "Unable to process withdrawal request"
        );
      } finally {
        setProcessing(
          false
        );
      }
    };

  /* Export current filtered page */

  const exportCurrentPage =
    () => {
      if (
        requests.length ===
        0
      ) {
        setError(
          "No records available to export"
        );

        return;
      }

      const headers = [
        "Request ID",
        "Request Key",
        "User ID",
        "E-Mitra Owner",
        "Mobile",
        "Email",
        "Kiosk Code",
        "Kiosk Name",
        "Amount",
        "Payment Method",
        "Account Holder",
        "Bank Name",
        "Account Number",
        "IFSC Code",
        "UPI ID",
        "Status",
        "User Note",
        "Admin Remark",
        "Processed By",
        "Requested At",
        "Processed At",
        "Transaction ID",
        "Transaction Reference",
        "Balance Before",
        "Balance After",
      ];

      const rows =
        requests.map(
          (
            request
          ) => [
            request.id,
            request.request_key,
            request.user_id,
            getDisplayName(
              request
            ),
            request.phone ||
              "",
            request.email ||
              "",
            request.emitra_kiosk_code ||
              "",
            request.emitra_kiosk_name ||
              "",
            request.amount,
            request.payment_method,
            request.account_holder_name ||
              "",
            request.bank_name ||
              "",
            request.account_number ||
              "",
            request.ifsc_code ||
              "",
            request.upi_id ||
              "",
            request.status,
            request.user_note ||
              "",
            request.admin_remark ||
              "",
            request.processed_by_name ||
              request.processed_by ||
              "",
            request.created_at,
            request.processed_at ||
              "",
            request.wallet_transaction_id ||
              "",
            request.wallet_transaction_key ||
              "",
            request.balance_before ||
              "",
            request.balance_after ||
              "",
          ]
        );

      const csv = [
        headers
          .map(
            escapeCsv
          )
          .join(","),

        ...rows.map(
          (row) =>
            row
              .map(
                escapeCsv
              )
              .join(",")
        ),
      ].join("\n");

      const blob =
        new Blob(
          [
            `\uFEFF${csv}`,
          ],
          {
            type: "text/csv;charset=utf-8;",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href = url;

      link.download =
        `withdrawal-requests-page-${page}-${new Date()
          .toISOString()
          .slice(
            0,
            10
          )}.csv`;

      document.body.appendChild(
        link
      );

      link.click();
      link.remove();

      URL.revokeObjectURL(
        url
      );
    };

  const activeFilterCount =
    Object.values(
      filters
    ).filter(Boolean)
      .length;

  return (
    <div className="min-h-screen bg-slate-100 p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-[1600px] space-y-4">
        {/* Header */}

        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white shadow-xl">
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-200">
                <ShieldCheck
                  size={18}
                />

                Finance
                Administration
              </div>

              <h1 className="mt-2 text-2xl font-black sm:text-3xl">
                Wallet
                Withdrawals
              </h1>

              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Review E-Mitra
                payment details
                and securely
                approve or reject
                withdrawal
                requests.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={
                  exportCurrentPage
                }
                disabled={
                  loading ||
                  requests.length ===
                    0
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 text-sm font-bold hover:bg-white/20 disabled:opacity-40"
              >
                <Download
                  size={15}
                />

                Export Page
              </button>

              <button
                type="button"
                onClick={() =>
                  setRefreshKey(
                    (
                      current
                    ) =>
                      current +
                      1
                  )
                }
                disabled={
                  loading
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold hover:bg-blue-500 disabled:opacity-50"
              >
                <RefreshCcw
                  size={15}
                  className={
                    loading
                      ? "animate-spin"
                      : ""
                  }
                />

                Refresh
              </button>
            </div>
          </div>
        </section>

        {/* Summary */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            label="Total Requested"
            value={formatCurrency(
              summary.total_requested_amount
            )}
            description={`${summary.total_requests} total requests`}
            icon={
              <WalletCards
                size={21}
              />
            }
            tone="blue"
          />

          <SummaryCard
            label="Pending"
            value={formatCurrency(
              summary.pending_amount
            )}
            description={`${summary.pending_count} pending requests`}
            icon={
              <Clock3
                size={21}
              />
            }
            tone="amber"
          />

          <SummaryCard
            label="Approved"
            value={formatCurrency(
              summary.approved_amount
            )}
            description={`${summary.approved_count} approved requests`}
            icon={
              <CheckCircle2
                size={21}
              />
            }
            tone="green"
          />

          <SummaryCard
            label="Rejected"
            value={formatCurrency(
              summary.rejected_amount
            )}
            description={`${summary.rejected_count} rejected requests`}
            icon={
              <CircleX
                size={21}
              />
            }
            tone="red"
          />

          <SummaryCard
            label="Cancelled"
            value={formatCurrency(
              summary.cancelled_amount
            )}
            description={`${summary.cancelled_count} cancelled requests`}
            icon={
              <CircleX
                size={21}
              />
            }
            tone="slate"
          />
        </div>

        {/* Main */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div>
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <Banknote
                  size={19}
                  className="text-blue-700"
                />

                Withdrawal
                Requests
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                {totalRecords}{" "}
                filtered request
                {totalRecords ===
                1
                  ? ""
                  : "s"}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowFilters(
                  (
                    current
                  ) =>
                    !current
                )
              }
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700"
            >
              <Filter
                size={15}
              />

              Filters

              {activeFilterCount >
                0 && (
                <span className="rounded-full bg-blue-700 px-1.5 py-0.5 text-[10px] text-white">
                  {
                    activeFilterCount
                  }
                </span>
              )}
            </button>
          </div>

          {/* Filters */}

          {showFilters && (
            <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 p-4 md:grid-cols-2 xl:grid-cols-7">
              <div className="relative md:col-span-2 xl:col-span-2">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={
                    filters.search
                  }
                  onChange={(
                    event
                  ) =>
                    updateFilter(
                      "search",
                      event
                        .target
                        .value
                    )
                  }
                  placeholder="Name, mobile, kiosk, request key..."
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <select
                value={
                  filters.status
                }
                onChange={(
                  event
                ) =>
                  updateFilter(
                    "status",
                    event
                      .target
                      .value
                  )
                }
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">
                  All statuses
                </option>

                <option value="pending">
                  Pending
                </option>

                <option value="approved">
                  Approved
                </option>

                <option value="rejected">
                  Rejected
                </option>

                <option value="cancelled">
                  Cancelled
                </option>
              </select>

              <select
                value={
                  filters.paymentMethod
                }
                onChange={(
                  event
                ) =>
                  updateFilter(
                    "paymentMethod",
                    event
                      .target
                      .value
                  )
                }
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">
                  All payment
                  methods
                </option>

                <option value="bank">
                  Bank
                  Transfer
                </option>

                <option value="upi">
                  UPI
                </option>
              </select>

              <input
                type="date"
                value={
                  filters.startDate
                }
                onChange={(
                  event
                ) =>
                  updateFilter(
                    "startDate",
                    event
                      .target
                      .value
                  )
                }
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
              />

              <input
                type="date"
                min={
                  filters.startDate ||
                  undefined
                }
                value={
                  filters.endDate
                }
                onChange={(
                  event
                ) =>
                  updateFilter(
                    "endDate",
                    event
                      .target
                      .value
                  )
                }
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                type="button"
                onClick={
                  resetFilters
                }
                disabled={
                  activeFilterCount ===
                  0
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <FilterX
                  size={15}
                />

                Reset
              </button>
            </div>
          )}

          {/* Messages */}

          {error && (
            <div className="m-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              {error}
            </div>
          )}

          {success && (
            <div className="m-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0"
              />

              {success}
            </div>
          )}

          {/* Loading/content */}

          {loading ? (
            <div className="flex min-h-72 items-center justify-center">
              <div className="text-center text-slate-500">
                <Loader2
                  size={30}
                  className="mx-auto animate-spin text-blue-700"
                />

                <p className="mt-2 text-sm font-semibold">
                  Loading
                  withdrawal
                  requests...
                </p>
              </div>
            </div>
          ) : requests.length ===
            0 ? (
            <div className="flex min-h-72 items-center justify-center p-5 text-center">
              <div>
                <Banknote
                  size={38}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 font-bold text-slate-700">
                  No withdrawal
                  requests
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Try changing
                  the filters.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile */}

              <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:hidden">
                {requests.map(
                  (
                    request
                  ) => (
                    <article
                      key={
                        request.id
                      }
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-900">
                            {getDisplayName(
                              request
                            )}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {
                              request.request_key
                            }
                          </p>
                        </div>

                        <StatusBadge
                          status={
                            request.status
                          }
                        />
                      </div>

                      <div className="mt-4 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-500">
                            Amount
                          </p>

                          <p className="text-xl font-black text-slate-950">
                            {formatCurrency(
                              request.amount
                            )}
                          </p>
                        </div>

                        <PaymentBadge
                          method={
                            request.payment_method
                          }
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">
                            Mobile
                          </p>

                          <p className="truncate font-semibold">
                            {request.phone ||
                              "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Kiosk
                          </p>

                          <p className="truncate font-semibold">
                            {request.emitra_kiosk_code ||
                              "N/A"}
                          </p>
                        </div>

                        <div className="col-span-2">
                          <p className="text-xs text-slate-500">
                            Requested
                          </p>

                          <p className="font-semibold">
                            {formatDate(
                              request.created_at
                            )}
                          </p>
                        </div>
                      </div>

                      {request.admin_remark && (
                        <div
                          className={`mt-3 rounded-xl border p-3 text-sm ${
                            request.status ===
                            "rejected"
                              ? "border-red-200 bg-red-50 text-red-800"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          <p className="text-[11px] font-bold uppercase">
                            {request.status ===
                            "rejected"
                              ? "Rejection Reason"
                              : "Approval Remark"}
                          </p>

                          <p className="mt-1 line-clamp-3">
                            {
                              request.admin_remark
                            }
                          </p>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedRequest(
                              request
                            )
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-50 px-3 text-xs font-bold text-blue-700"
                        >
                          <Eye
                            size={14}
                          />

                          Details
                        </button>

                        {request.status ===
                          "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setProcessModal(
                                  {
                                    request,
                                    action:
                                      "approve",
                                  }
                                )
                              }
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white"
                            >
                              <CheckCircle2
                                size={14}
                              />

                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setProcessModal(
                                  {
                                    request,
                                    action:
                                      "reject",
                                  }
                                )
                              }
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-700 px-3 text-xs font-bold text-white"
                            >
                              <CircleX
                                size={14}
                              />

                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  )
                )}
              </div>

              {/* Desktop */}

              <div className="hidden overflow-x-auto xl:block">
                <table className="w-full min-w-[1450px] table-fixed">
                  <thead className="bg-slate-950 text-white">
                    <tr>
                      <th className="w-[18%] px-4 py-3 text-left text-xs uppercase">
                        E-Mitra
                      </th>

                      <th className="w-[16%] px-3 py-3 text-left text-xs uppercase">
                        Request
                      </th>

                      <th className="w-[11%] px-3 py-3 text-right text-xs uppercase">
                        Amount
                      </th>

                      <th className="w-[9%] px-3 py-3 text-center text-xs uppercase">
                        Method
                      </th>

                      <th className="w-[10%] px-3 py-3 text-center text-xs uppercase">
                        Status
                      </th>

                      <th className="w-[17%] px-3 py-3 text-left text-xs uppercase">
                        Remark /
                        Reason
                      </th>

                      <th className="w-[12%] px-3 py-3 text-left text-xs uppercase">
                        Requested
                      </th>

                      <th className="w-[7%] px-3 py-3 text-center text-xs uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {requests.map(
                      (
                        request
                      ) => (
                        <tr
                          key={
                            request.id
                          }
                          className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40"
                        >
                          <td className="px-4 py-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                <User
                                  size={
                                    17
                                  }
                                />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-900">
                                  {getDisplayName(
                                    request
                                  )}
                                </p>

                                <p className="truncate text-xs text-slate-500">
                                  {request.phone ||
                                    "No phone"}

                                  {request.emitra_kiosk_code
                                    ? ` • ${request.emitra_kiosk_code}`
                                    : ""}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-3">
                            <p
                              className="truncate text-sm font-semibold"
                              title={
                                request.request_key
                              }
                            >
                              {
                                request.request_key
                              }
                            </p>

                            <p className="text-xs text-slate-500">
                              Request #
                              {
                                request.id
                              }
                            </p>
                          </td>

                          <td className="px-3 py-3 text-right text-sm font-black">
                            {formatCurrency(
                              request.amount
                            )}
                          </td>

                          <td className="px-3 py-3 text-center">
                            <PaymentBadge
                              method={
                                request.payment_method
                              }
                            />
                          </td>

                          <td className="px-3 py-3 text-center">
                            <StatusBadge
                              status={
                                request.status
                              }
                            />
                          </td>

                          <td className="px-3 py-3">
                            {request.admin_remark ? (
                              <div
                                className={`rounded-lg p-2 text-xs ${
                                  request.status ===
                                  "rejected"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                                title={
                                  request.admin_remark
                                }
                              >
                                <p className="line-clamp-2">
                                  {
                                    request.admin_remark
                                  }
                                </p>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">
                                No remark
                              </span>
                            )}
                          </td>

                          <td className="px-3 py-3 text-sm text-slate-600">
                            {formatDate(
                              request.created_at
                            )}
                          </td>

                          <td className="px-3 py-3">
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedRequest(
                                    request
                                  )
                                }
                                title="View details"
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                              >
                                <Eye
                                  size={
                                    14
                                  }
                                />
                              </button>

                              {request.status ===
                                "pending" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setProcessModal(
                                        {
                                          request,
                                          action:
                                            "approve",
                                        }
                                      )
                                    }
                                    title="Approve"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  >
                                    <CheckCircle2
                                      size={
                                        15
                                      }
                                    />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setProcessModal(
                                        {
                                          request,
                                          action:
                                            "reject",
                                        }
                                      )
                                    }
                                    title="Reject"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                                  >
                                    <CircleX
                                      size={
                                        15
                                      }
                                    />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <Pagination
            page={page}
            totalPages={
              totalPages
            }
            totalRecords={
              totalRecords
            }
            loading={
              loading
            }
            onChange={
              setPage
            }
          />
        </section>
      </div>

      {selectedRequest && (
        <RequestDetailsModal
          request={
            selectedRequest
          }
          onClose={() =>
            setSelectedRequest(
              null
            )
          }
          onApprove={() =>
            setProcessModal({
              request:
                selectedRequest,

              action:
                "approve",
            })
          }
          onReject={() =>
            setProcessModal({
              request:
                selectedRequest,

              action:
                "reject",
            })
          }
        />
      )}

      {processModal && (
        <ProcessRequestModal
          modal={
            processModal
          }
          processing={
            processing
          }
          error={
            processError
          }
          onClose={() => {
            if (
              !processing
            ) {
              setProcessModal(
                null
              );

              setProcessError(
                ""
              );
            }
          }}
          onSubmit={
            processRequest
          }
        />
      )}
    </div>
  );
}