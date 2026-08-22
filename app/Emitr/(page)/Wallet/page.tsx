"use client";

import React, {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Clock3,
  Eye,
  Landmark,
  Loader2,
  ReceiptText,
  RefreshCcw,
  RotateCcw,
  Search,
  Send,
  Smartphone,
  User,
  WalletCards,
  X,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type WalletUser = {
  id: number;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  status?: string | null;
  verified?: string | null;
  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_kiosk_name?: string | null;
};

type WalletSummary = {
  id: number | null;
  user_id: number;
  balance: string;
  total_credited: string;
  total_debited: string;
  currency: string;
  created_at?: string | null;
  updated_at?: string | null;
};

type WalletTransaction = {
  id: number;
  wallet_id: number;
  user_id: number;

  application_id: number | null;
  solar_plan_id: number | null;

  transaction_key: string;
  transaction_type: "credit" | "debit";
  transaction_status: "completed" | "reversed";

  amount: string;
  balance_before: string;
  balance_after: string;

  source_module: string;
  reason_code: string;
  description?: string | null;

  proof_data?: Record<string, unknown> | null;

  created_at: string;

  applicant_name?: string | null;
  application_status?: string | null;
  solar_plan_capacity_watt?: string | number | null;
  current_solar_plan_price?: string | null;
};

type WithdrawalRequest = {
  id: number;
  request_key: string;
  wallet_id: number;
  user_id: number;
  amount: string;

  status:
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled";

  payment_method: "bank" | "upi";

  account_holder_name?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
  ifsc_code?: string | null;
  upi_id?: string | null;

  user_note?: string | null;
  admin_remark?: string | null;

  processed_by?: number | null;
  processed_at?: string | null;

  wallet_transaction_id?: number | null;

  created_at: string;
  updated_at?: string | null;
};

type PaginationData = {
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  limit: number;
};

type WalletApiResponse = {
  success: boolean;
  message?: string;

  data?: {
    user: WalletUser;
    wallet: WalletSummary;
    transactions: WalletTransaction[];
  };

  pagination?: PaginationData;
};

type WithdrawalApiResponse = {
  success: boolean;
  message?: string;

  data?: {
    wallet_balance: string;
    pending_amount: string;
    available_to_withdraw: string;
    requests: WithdrawalRequest[];
  };

  pagination?: PaginationData;
};

type Filters = {
  search: string;
  transactionType: string;
  status: string;
  startDate: string;
  endDate: string;
};

type WithdrawalForm = {
  amount: string;
  payment_method: "bank" | "upi";
  account_holder_name: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  upi_id: string;
  user_note: string;
};

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const PAGE_LIMIT = 10;

const DEFAULT_FILTERS: Filters = {
  search: "",
  transactionType: "",
  status: "",
  startDate: "",
  endDate: "",
};

const DEFAULT_WITHDRAWAL_FORM: WithdrawalForm = {
  amount: "",
  payment_method: "bank",
  account_holder_name: "",
  bank_name: "",
  account_number: "",
  ifsc_code: "",
  upi_id: "",
  user_note: "",
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

async function readResponse<T>(
  response: Response
): Promise<T> {
  const text = await response.text();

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
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(
    Number.isFinite(amount) ? amount : 0
  );
}

function formatDate(
  value?: string | null
) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function maskAccount(
  value?: string | null
) {
  if (!value) return "N/A";
  if (value.length <= 4) return value;

  return `••••${value.slice(-4)}`;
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
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "..."> = [];

  if (totalPages <= 7) {
    for (let index = 1; index <= totalPages; index++) {
      pages.push(index);
    }
  } else {
    pages.push(1);

    if (page > 4) pages.push("...");

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let index = start; index <= end; index++) {
      pages.push(index);
    }

    if (page < totalPages - 3) pages.push("...");

    pages.push(totalPages);
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        Page {page} of {totalPages} • {totalRecords} records
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => onChange(page - 1)}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-semibold disabled:opacity-40"
        >
          <ChevronLeft size={15} />
          Previous
        </button>

        {pages.map((item, index) =>
          item === "..." ? (
            <span
              key={`dots-${index}`}
              className="flex h-9 w-9 items-center justify-center text-slate-400"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              disabled={loading}
              onClick={() => onChange(item)}
              className={`h-9 min-w-9 rounded-lg border px-2 text-sm font-bold ${
                page === item
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-300 bg-white text-slate-700"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-semibold disabled:opacity-40"
        >
          Next
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Badges                                                                     */
/* -------------------------------------------------------------------------- */

function TransactionBadge({
  type,
}: {
  type: "credit" | "debit";
}) {
  const isCredit = type === "credit";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
        isCredit
          ? "bg-emerald-100 text-emerald-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {isCredit ? (
        <ArrowDownLeft size={13} />
      ) : (
        <ArrowUpRight size={13} />
      )}

      {isCredit ? "Credit" : "Debit"}
    </span>
  );
}

function WithdrawalStatusBadge({
  status,
}: {
  status: WithdrawalRequest["status"];
}) {
  const styles = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-slate-100 text-slate-600",
  }[status];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${styles}`}
    >
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Transaction proof modal                                                    */
/* -------------------------------------------------------------------------- */

function TransactionModal({
  transaction,
  onClose,
}: {
  transaction: WalletTransaction;
  onClose: () => void;
}) {
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", escape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", escape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const fields = [
    ["Transaction", `#${transaction.id}`],
    ["Reference", transaction.transaction_key],
    ["Type", transaction.transaction_type.toUpperCase()],
    ["Status", transaction.transaction_status.toUpperCase()],
    ["Amount", formatCurrency(transaction.amount)],
    ["Balance Before", formatCurrency(transaction.balance_before)],
    ["Balance After", formatCurrency(transaction.balance_after)],
    ["Source", transaction.source_module],
    ["Reason", transaction.reason_code],
    ["Description", transaction.description || "N/A"],
    ["Created At", formatDate(transaction.created_at)],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
          <div>
            <h2 className="font-bold">Transaction Details</h2>
            <p className="text-xs text-slate-300">
              {transaction.transaction_key}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <p className="text-[11px] font-bold uppercase text-slate-500">
                  {label}
                </p>

                <p className="mt-1 break-words text-sm font-semibold">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {transaction.proof_data && (
            <div className="mt-4 rounded-xl bg-slate-950 p-4">
              <p className="mb-2 text-xs font-bold uppercase text-slate-400">
                Proof Data
              </p>

              <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words text-xs text-emerald-300">
                {JSON.stringify(transaction.proof_data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main page                                                                  */
/* -------------------------------------------------------------------------- */

export default function UserWalletPage() {
  const [userId, setUserId] = useState("");

  const [user, setUser] = useState<WalletUser | null>(null);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);

  const [selectedTransaction, setSelectedTransaction] =
    useState<WalletTransaction | null>(null);

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionTotalPages, setTransactionTotalPages] = useState(0);
  const [transactionTotalRecords, setTransactionTotalRecords] = useState(0);
  const [transactionLoading, setTransactionLoading] = useState(true);
  const [transactionError, setTransactionError] = useState("");

  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [withdrawalPage, setWithdrawalPage] = useState(1);
  const [withdrawalTotalPages, setWithdrawalTotalPages] = useState(0);
  const [withdrawalTotalRecords, setWithdrawalTotalRecords] = useState(0);
  const [withdrawalLoading, setWithdrawalLoading] = useState(false);
  const [withdrawalError, setWithdrawalError] = useState("");
("");
  const [withdrawalSuccess, setWithdrawalSuccess] = useState("");
  const [withdrawalRefreshKey, setWithdrawalRefreshKey] = useState(0);

  const [pendingAmount, setPendingAmount] = useState("0.00");
  const [availableToWithdraw, setAvailableToWithdraw] = useState("0.00");

  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false);
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false);

  const [withdrawalForm, setWithdrawalForm] =
    useState<WithdrawalForm>(DEFAULT_WITHDRAWAL_FORM);

  const transactionController = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        setTransactionError("User is not logged in");
        setTransactionLoading(false);
        return;
      }

      const loggedInUser = JSON.parse(storedUser);
      const id = Number(loggedInUser?.id);

      if (!Number.isInteger(id) || id <= 0) {
        setTransactionError("Valid user ID is missing");
        setTransactionLoading(false);
        return;
      }

      setUserId(String(id));
    } catch {
      setTransactionError("Unable to identify logged-in user");
      setTransactionLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
      setTransactionPage(1);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const fetchWallet = useCallback(async () => {
    if (!userId) return;

    transactionController.current?.abort();

    const controller = new AbortController();
    transactionController.current = controller;

    setTransactionLoading(true);
    setTransactionError("");

    try {
      const params = new URLSearchParams({
        page: String(transactionPage),
        limit: String(PAGE_LIMIT),
      });

      if (debouncedSearch) params.set("search", debouncedSearch);

      if (filters.transactionType) {
        params.set("transaction_type", filters.transactionType);
      }

      if (filters.status) params.set("status", filters.status);
      if (filters.startDate) params.set("start_date", filters.startDate);
      if (filters.endDate) params.set("end_date", filters.endDate);

      const response = await baseapi(
        `/api/wallet/${userId}?${params.toString()}`,
        {
          method: "GET",
          signal: controller.signal,
        }
      );

      const result = await readResponse<WalletApiResponse>(response);

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Unable to fetch wallet");
      }

      setUser(result.data.user);
      setWallet(result.data.wallet);
      setTransactions(
        Array.isArray(result.data.transactions)
          ? result.data.transactions
          : []
      );

      setTransactionTotalPages(
        Number(result.pagination?.totalPages || 0)
      );

      setTransactionTotalRecords(
        Number(result.pagination?.totalRecords || 0)
      );
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;

      setTransactionError(
        error instanceof Error
          ? error.message
          : "Unable to fetch wallet"
      );
    } finally {
      if (!controller.signal.aborted) {
        setTransactionLoading(false);
      }
    }
  }, [
    userId,
    transactionPage,
    debouncedSearch,
    filters.transactionType,
    filters.status,
    filters.startDate,
    filters.endDate,
  ]);

  useEffect(() => {
    void fetchWallet();

    return () => transactionController.current?.abort();
  }, [fetchWallet]);

  const fetchWithdrawals = useCallback(async () => {
    if (!userId) return;

    setWithdrawalLoading(true);
    setWithdrawalError("");

    try {
      const params = new URLSearchParams({
        page: String(withdrawalPage),
        limit: String(PAGE_LIMIT),
      });

      const response = await baseapi(
        `/api/wallet/withdrawals/my?${params.toString()}`,
        { method: "GET" }
      );

      const result = await readResponse<WithdrawalApiResponse>(response);

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to fetch withdrawal requests"
        );
      }

      setWithdrawals(
        Array.isArray(result.data.requests)
          ? result.data.requests
          : []
      );

      setPendingAmount(result.data.pending_amount || "0.00");

      setAvailableToWithdraw(
        result.data.available_to_withdraw || "0.00"
      );

      setWithdrawalTotalPages(
        Number(result.pagination?.totalPages || 0)
      );

      setWithdrawalTotalRecords(
        Number(result.pagination?.totalRecords || 0)
      );
    } catch (error) {
      setWithdrawalError(
        error instanceof Error
          ? error.message
          : "Unable to fetch withdrawal requests"
      );
    } finally {
      setWithdrawalLoading(false);
    }
  }, [userId, withdrawalPage, withdrawalRefreshKey]);

  useEffect(() => {
    void fetchWithdrawals();
  }, [fetchWithdrawals]);

  const submitWithdrawal = async (event: FormEvent) => {
    event.preventDefault();

    setSubmittingWithdrawal(true);
    setWithdrawalError("");
    setWithdrawalSuccess("");

    try {
      const response = await baseapi("/api/wallet/withdrawals", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...withdrawalForm,
          amount: Number(withdrawalForm.amount),
          ifsc_code: withdrawalForm.ifsc_code.toUpperCase(),
        }),
      });

      const result = await readResponse<{
        success: boolean;
        message?: string;
      }>(response);

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to submit withdrawal request"
        );
      }

      setWithdrawalSuccess(
        result.message || "Withdrawal request submitted"
      );

      setWithdrawalForm(DEFAULT_WITHDRAWAL_FORM);
      setShowWithdrawalForm(false);
      setWithdrawalPage(1);
      setWithdrawalRefreshKey((current) => current + 1);
    } catch (error) {
      setWithdrawalError(
        error instanceof Error
          ? error.message
          : "Unable to submit withdrawal request"
      );
    } finally {
      setSubmittingWithdrawal(false);
    }
  };

  const cancelWithdrawal = async (id: number) => {
    if (!window.confirm("Cancel this withdrawal request?")) return;

    setWithdrawalError("");
    setWithdrawalSuccess("");

    try {
      const response = await baseapi(
        `/api/wallet/withdrawals/${id}/cancel`,
        { method: "PATCH" }
      );

      const result = await readResponse<{
        success: boolean;
        message?: string;
      }>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to cancel request");
      }

      setWithdrawalSuccess(result.message || "Request cancelled");
      setWithdrawalRefreshKey((current) => current + 1);
    } catch (error) {
      setWithdrawalError(
        error instanceof Error
          ? error.message
          : "Unable to cancel request"
      );
    }
  };

  const walletValues = useMemo(
    () => ({
      balance: formatCurrency(wallet?.balance),
      credited: formatCurrency(wallet?.total_credited),
      debited: formatCurrency(wallet?.total_debited),
    }),
    [wallet]
  );

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
    setTransactionPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-5 text-white shadow-xl sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-blue-200">
                <WalletCards size={18} />
                E-Mitra Wallet
              </p>

              <p className="mt-2 text-3xl font-black sm:text-4xl">
                {walletValues.balance}
              </p>

              <p className="mt-1 text-sm text-slate-300">
                Current wallet balance
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/10 p-4">
              <p className="font-bold">
                {user?.emitra_owner_name || user?.name || "User"}
              </p>

              <p className="text-xs text-slate-300">
                User #{user?.id || userId} • {user?.phone || "No phone"}
              </p>

              {user?.emitra_kiosk_code && (
                <p className="mt-1 text-xs text-blue-200">
                  Kiosk: {user.emitra_kiosk_code}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ["Current Balance", walletValues.balance, "blue"],
            ["Total Credited", walletValues.credited, "green"],
            ["Total Debited", walletValues.debited, "red"],
          ].map(([label, value, tone]) => (
            <div
              key={label}
              className={`rounded-2xl border p-4 ${
                tone === "green"
                  ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                  : tone === "red"
                    ? "border-red-100 bg-red-50 text-red-700"
                    : "border-blue-100 bg-blue-50 text-blue-700"
              }`}
            >
              <p className="text-xs font-bold uppercase opacity-75">
                {label}
              </p>

              <p className="mt-1 text-xl font-black">{value}</p>
            </div>
          ))}
        </div>

        {/* Withdrawal */}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-bold">
                <Banknote size={19} className="text-blue-700" />
                Wallet Withdrawal
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Available:{" "}
                <strong className="text-emerald-700">
                  {formatCurrency(availableToWithdraw)}
                </strong>

                {Number(pendingAmount) > 0 && (
                  <>
                    {" "}
                    • Pending:{" "}
                    <strong>{formatCurrency(pendingAmount)}</strong>
                  </>
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={Number(availableToWithdraw) <= 0}
              onClick={() => setShowWithdrawalForm((value) => !value)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white disabled:opacity-40"
            >
              <Send size={15} />
              Request Withdrawal
            </button>
          </div>

          {withdrawalError && (
            <div className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {withdrawalError}
            </div>
          )}

          {withdrawalSuccess && (
            <div className="m-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              {withdrawalSuccess}
            </div>
          )}

          {showWithdrawalForm && (
            <form
              onSubmit={submitWithdrawal}
              className="m-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
            >
              <input
                required
                type="number"
                min="1"
                step="0.01"
                max={availableToWithdraw}
                value={withdrawalForm.amount}
                onChange={(event) =>
                  setWithdrawalForm((current) => ({
                    ...current,
                    amount: event.target.value,
                  }))
                }
                placeholder="Withdrawal amount"
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />

              <select
                value={withdrawalForm.payment_method}
                onChange={(event) =>
                  setWithdrawalForm((current) => ({
                    ...current,
                    payment_method: event.target.value as "bank" | "upi",
                  }))
                }
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="bank">Bank Account</option>
                <option value="upi">UPI</option>
              </select>

              {withdrawalForm.payment_method === "bank" ? (
                <>
                  <input
                    required
                    value={withdrawalForm.account_holder_name}
                    onChange={(event) =>
                      setWithdrawalForm((current) => ({
                        ...current,
                        account_holder_name: event.target.value,
                      }))
                    }
                    placeholder="Account holder name"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
                  />

                  <input
                    required
                    value={withdrawalForm.bank_name}
                    onChange={(event) =>
                      setWithdrawalForm((current) => ({
                        ...current,
                        bank_name: event.target.value,
                      }))
                    }
                    placeholder="Bank name"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
                  />

                  <input
                    required
                    value={withdrawalForm.account_number}
                    onChange={(event) =>
                      setWithdrawalForm((current) => ({
                        ...current,
                        account_number: event.target.value,
                      }))
                    }
                    placeholder="Account number"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
                  />

                  <input
                    required
                    value={withdrawalForm.ifsc_code}
                    onChange={(event) =>
                      setWithdrawalForm((current) => ({
                        ...current,
                        ifsc_code: event.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="IFSC code"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-sm uppercase"
                  />
                </>
              ) : (
                <input
                  required
                  value={withdrawalForm.upi_id}
                  onChange={(event) =>
                    setWithdrawalForm((current) => ({
                      ...current,
                      upi_id: event.target.value,
                    }))
                  }
                  placeholder="UPI ID"
                  className="h-10 rounded-xl border border-slate-300 px-3 text-sm sm:col-span-2"
                />
              )}

              <input
                value={withdrawalForm.user_note}
                onChange={(event) =>
                  setWithdrawalForm((current) => ({
                    ...current,
                    user_note: event.target.value,
                  }))
                }
                placeholder="Optional note"
                className="h-10 rounded-xl border border-slate-300 px-3 text-sm sm:col-span-2"
              />

              <button
                disabled={submittingWithdrawal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
              >
                {submittingWithdrawal ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}

                Submit Request
              </button>
            </form>
          )}

          <div className="flex items-center justify-between border-y border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <h3 className="font-bold">Withdrawal History</h3>
              <p className="text-xs text-slate-500">
                {withdrawalTotalRecords} requests
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setWithdrawalRefreshKey((current) => current + 1)
              }
              className="rounded-lg border border-slate-300 bg-white p-2"
            >
              <RefreshCcw
                size={15}
                className={withdrawalLoading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {withdrawalLoading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 className="animate-spin text-blue-700" />
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No withdrawal requests found
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {withdrawals.map((request) => (
                <article key={request.id} className="p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-black">
                          {formatCurrency(request.amount)}
                        </p>

                        <WithdrawalStatusBadge status={request.status} />

                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold uppercase text-blue-700">
                          {request.payment_method}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        {request.request_key}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(request.created_at)}
                      </p>
                    </div>

                    {request.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => cancelWithdrawal(request.id)}
                        className="h-9 rounded-lg bg-red-50 px-3 text-xs font-bold text-red-700"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                    {request.payment_method === "bank" ? (
                      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <div>
                          <p className="text-xs text-slate-500">Holder</p>
                          <p className="font-semibold">
                            {request.account_holder_name || "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">Bank</p>
                          <p className="font-semibold">
                            {request.bank_name || "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">Account</p>
                          <p className="font-semibold">
                            {maskAccount(request.account_number)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">IFSC</p>
                          <p className="font-semibold">
                            {request.ifsc_code || "N/A"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p>
                        UPI: <strong>{request.upi_id || "N/A"}</strong>
                      </p>
                    )}
                  </div>

                  {request.user_note && (
                    <div className="mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
                      <strong>Your Note:</strong> {request.user_note}
                    </div>
                  )}

                  {request.admin_remark && (
                    <div
                      className={`mt-3 rounded-xl border p-3 ${
                        request.status === "rejected"
                          ? "border-red-200 bg-red-50 text-red-800"
                          : "border-emerald-200 bg-emerald-50 text-emerald-800"
                      }`}
                    >
                      <p className="text-xs font-bold uppercase">
                        {request.status === "rejected"
                          ? "Rejection Reason"
                          : "Approval Remark"}
                      </p>

                      <p className="mt-1 text-sm">
                        {request.admin_remark}
                      </p>
                    </div>
                  )}

                  {request.wallet_transaction_id && (
                    <p className="mt-2 text-xs text-slate-500">
                      Transaction #{request.wallet_transaction_id}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          <Pagination
            page={withdrawalPage}
            totalPages={withdrawalTotalPages}
            totalRecords={withdrawalTotalRecords}
            loading={withdrawalLoading}
            onChange={setWithdrawalPage}
          />
        </section>

        {/* Transactions */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <h2 className="flex items-center gap-2 font-bold">
              <ReceiptText size={19} className="text-blue-700" />
              Transaction History
            </h2>

            <p className="text-xs text-slate-500">
              {transactionTotalRecords} transactions
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 bg-slate-50 p-4 md:grid-cols-2 xl:grid-cols-6">
            <div className="relative md:col-span-2">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={filters.search}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    search: event.target.value,
                  }))
                }
                placeholder="Search transaction..."
                className="h-10 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={filters.transactionType}
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  transactionType: event.target.value,
                }));

                setTransactionPage(1);
              }}
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
            >
              <option value="">All types</option>
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
            </select>

            <select
              value={filters.status}
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  status: event.target.value,
                }));

                setTransactionPage(1);
              }}
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
            >
              <option value="">All statuses</option>
              <option value="completed">Completed</option>
              <option value="reversed">Reversed</option>
            </select>

            <input
              type="date"
              value={filters.startDate}
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  startDate: event.target.value,
                }));

                setTransactionPage(1);
              }}
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm"
            />

            <div className="flex gap-2">
              <input
                type="date"
                min={filters.startDate || undefined}
                value={filters.endDate}
                onChange={(event) => {
                  setFilters((current) => ({
                    ...current,
                    endDate: event.target.value,
                  }));

                  setTransactionPage(1);
                }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-sm"
              />

              <button
                type="button"
                onClick={resetFilters}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          {transactionError && (
            <div className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {transactionError}
            </div>
          )}

          {transactionLoading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-blue-700" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No transactions found
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 p-3 lg:hidden">
                {transactions.map((transaction) => (
                  <article
                    key={transaction.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold">
                          {transaction.description ||
                            transaction.reason_code}
                        </p>

                        <p className="text-xs text-slate-500">
                          {transaction.application_id
                            ? `Application #${transaction.application_id}`
                            : "Wallet withdrawal"}
                        </p>
                      </div>

                      <TransactionBadge type={transaction.transaction_type} />
                    </div>

                    <div className="mt-3 flex justify-between">
                      <p className="font-black">
                        {formatCurrency(transaction.amount)}
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(transaction)}
                        className="text-xs font-bold text-blue-700"
                      >
                        View
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px]">
                  <thead className="bg-slate-950 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs">REFERENCE</th>
                      <th className="px-3 py-3 text-center text-xs">TYPE</th>
                      <th className="px-3 py-3 text-right text-xs">AMOUNT</th>
                      <th className="px-3 py-3 text-right text-xs">BALANCE</th>
                      <th className="px-3 py-3 text-left text-xs">DATE</th>
                      <th className="px-3 py-3 text-center text-xs">ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-slate-100"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold">
                            {transaction.description ||
                              transaction.reason_code}
                          </p>

                          <p className="text-xs text-slate-500">
                            {transaction.application_id
                              ? `App #${transaction.application_id}`
                              : "Wallet withdrawal"}
                          </p>
                        </td>

                        <td className="px-3 py-3 text-center">
                          <TransactionBadge
                            type={transaction.transaction_type}
                          />
                        </td>

                        <td className="px-3 py-3 text-right font-bold">
                          {formatCurrency(transaction.amount)}
                        </td>

                        <td className="px-3 py-3 text-right">
                          {formatCurrency(transaction.balance_after)}
                        </td>

                        <td className="px-3 py-3 text-sm">
                          {formatDate(transaction.created_at)}
                        </td>

                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedTransaction(transaction)}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700"
                          >
                            <Eye size={13} className="inline" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <Pagination
            page={transactionPage}
            totalPages={transactionTotalPages}
            totalRecords={transactionTotalRecords}
            loading={transactionLoading}
            onChange={setTransactionPage}
          />
        </section>
      </div>

      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}