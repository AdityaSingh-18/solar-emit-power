"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  ShieldCheck,
  TrendingUp,
  User,
  WalletCards,
  Zap,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

type DashboardUser = {
  id: number;
  name: string;
  email?: string | null;
  phone: string;
  dob?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_sso_id?: string | null;
  emitra_kiosk_name?: string | null;
  emitra_owner_name?: string | null;
  emitra_registered_mobile?: string | null;
  emitra_district?: string | null;
  emitra_tehsil?: string | null;
  emitra_city?: string | null;
  emitra_address?: string | null;
  emitra_document?: string | null;
  emitra_kiosk_status: string;
  verified: string;
  verified_at?: string | null;
  status: string;
  role: string;
  created_at: string;
  updated_at: string;
};

type ApplicationStatuses = {
  pending: number;
  submitted: number;
  feasibility_approved: number; 
  installed: number;
  net_metered: number;
  commissioned: number;
  subsidy_released: number;
  rejected: number;
};

type RecentApplication = {
  id: number;
  applicant_name: string;
  mobile?: string | null;
  state?: string | null;
  district?: string | null;
  consumer_number?: string | null;
  status: string;
  solar_plan_id?: number | null;
  solar_capacity_kw?: string | number | null;
  solar_plan_capacity_watt?: string | number | null;
  solar_plan_price?: string | null;
  solar_plan_emitr_commission?: string | null;
  created_at: string;
  updated_at: string;
};

type DashboardData = {
  user: DashboardUser;
  account_completion: {
    completed_fields: number;
    total_fields: number;
    percentage: number;
    missing_fields: string[];
  };
  overview: {
    total_applications: number;
    today_applications: number;
    this_month_applications: number;
    active_applications: number;
    successful_applications: number;
    rejected_applications: number;
    success_rate: number;
  };
  application_statuses: ApplicationStatuses;
  wallet: {
    id: number | null;
    user_id: number;
    balance: string;
    total_credited: string;
    total_debited: string;
    currency: string;
    total_transactions: number;
    credit_transactions: number;
    debit_transactions: number;
    created_at?: string | null;
    updated_at?: string | null;
  };
  recent_applications: RecentApplication[];
  monthly_applications: Array<{
    month_key: string;
    month_label: string;
    application_count: number;
  }>;
};

type DashboardApiResponse = {
  success: boolean;
  message?: string;
  data?: DashboardData;
};

const STATUS_ITEMS: Array<{
  key: keyof ApplicationStatuses;
  label: string;
  color: string;
}> = [
  { key: "pending", label: "Pending", color: "bg-amber-500" },
  { key: "submitted", label: "Submitted", color: "bg-blue-500" },
  {
    key: "feasibility_approved",
    label: "Feasibility Approved",
    color: "bg-cyan-500",
  }, 
  { key: "installed", label: "Installed", color: "bg-indigo-500" },
  { key: "net_metered", label: "Net Metered", color: "bg-teal-500" },
  { key: "commissioned", label: "Commissioned", color: "bg-emerald-500" },
  {
    key: "subsidy_released",
    label: "Subsidy Released",
    color: "bg-green-600",
  },
  { key: "rejected", label: "Rejected", color: "bg-red-500" },
];

async function readResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) throw new Error("The server returned an empty response");

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("The server returned an invalid response");
  }
}

const formatCurrency = (value: string | number | null | undefined) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (value?: string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusClasses = (status: string) => {
  const normalized = status.toLowerCase();

  if (normalized === "rejected") return "bg-red-100 text-red-700";
  if (normalized === "subsidy released") return "bg-green-100 text-green-700";
  if (normalized === "installed") return "bg-indigo-100 text-indigo-700";
  if (normalized === "submitted") return "bg-blue-100 text-blue-700";
  if (normalized === "pending") return "bg-amber-100 text-amber-700";

  return "bg-slate-100 text-slate-700";
};

function OverviewCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p
            className="mt-1 truncate text-2xl font-black text-slate-900"
            title={String(value)}
          >
            {value}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500" title={detail}>
            {detail}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  const displayValue = value?.trim() || "Not provided";

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className="mt-1 truncate text-sm font-semibold text-slate-800"
        title={displayValue}
      >
        {displayValue}
      </p>
    </div>
  );
}

export default function UserDashboardPage() {
  const [userId, setUserId] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const requestedUserId = new URLSearchParams(window.location.search).get(
        "user_id",
      );
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      const resolvedUserId = requestedUserId || String(storedUser?.id || "");

      if (!resolvedUserId) {
        setError("User ID is missing");
        setLoading(false);
        return;
      }

      setUserId(resolvedUserId);
    } catch {
      setError("Unable to identify the dashboard user");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await baseapi(`/api/dashboard/${userId}`, {
          method: "GET",
          signal: controller.signal,
        });
        const result = await readResponse<DashboardApiResponse>(response);

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Unable to load dashboard");
        }

        setDashboard(result.data);
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }

        setDashboard(null);
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load dashboard",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void fetchDashboard();
    return () => controller.abort();
  }, [userId]);

  const maxMonthlyApplications = useMemo(
    () =>
      Math.max(
        1,
        ...(dashboard?.monthly_applications.map(
          (item) => item.application_count,
        ) || []),
      ),
    [dashboard?.monthly_applications],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center text-slate-600">
          <Loader2 className="mx-auto animate-spin text-blue-700" size={32} />
          <p className="mt-3 text-sm font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={34} />
          <h2 className="mt-3 font-bold text-slate-900">
            Dashboard unavailable
          </h2>
          <p className="mt-1 text-sm text-red-600">
            {error || "Unable to load dashboard"}
          </p>
        </div>
      </div>
    );
  }

  const { user, overview, wallet, account_completion: completion } = dashboard;
  const displayName = user.emitra_owner_name || user.name;

  return (
    <div className="min-h-screen bg-slate-100 ">
      <div className="mx-auto max-w-7xl space-y-4">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-cyan-950 text-white shadow-xl">
          <div className="flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-cyan-300">
                E-Mitra Dashboard
              </p>
              <h1
                className="mt-1 truncate text-2xl font-black sm:text-3xl"
                title={displayName}
              >
                Welcome, {displayName}
              </h1>
              <p className="mt-2 truncate text-sm text-slate-300">
                User #{user.id} • {user.phone} •{" "}
                {user.emitra_kiosk_code || "No kiosk code"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:min-w-96">
              <div className="rounded-xl border border-white/10 bg-white/10 p-3">
                <p className="text-xs text-slate-300">Account Status</p>
                <p className="mt-1 flex items-center gap-1.5 truncate font-bold capitalize">
                  <ShieldCheck size={16} className="text-emerald-300" />{" "}
                  {user.status}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3">
                <p className="text-xs text-slate-300">Verification</p>
                <p className="mt-1 flex items-center gap-1.5 truncate font-bold capitalize">
                  <BadgeCheck size={16} className="text-cyan-300" />{" "}
                  {user.verified.replaceAll("_", " ")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Total Applications"
            value={overview.total_applications}
            detail={`${overview.today_applications} added today`}
            icon={<FileText size={21} />}
            tone="bg-blue-100 text-blue-700"
          />
          <OverviewCard
            label="This Month"
            value={overview.this_month_applications}
            detail={`${overview.active_applications} currently active`}
            icon={<CalendarDays size={21} />}
            tone="bg-violet-100 text-violet-700"
          />
          <OverviewCard
            label="Successful"
            value={overview.successful_applications}
            detail={`${overview.success_rate}% success rate`}
            icon={<CheckCircle2 size={21} />}
            tone="bg-emerald-100 text-emerald-700"
          />
          <OverviewCard
            label="Wallet Balance"
            value={formatCurrency(wallet.balance)}
            detail={`${wallet.total_transactions} transactions`}
            icon={<WalletCards size={21} />}
            tone="bg-amber-100 text-amber-700"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <Activity size={19} className="text-blue-700" /> Application
                Status Overview
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {STATUS_ITEMS.map((statusItem) => {
                const count = dashboard.application_statuses[statusItem.key];
                const percentage =
                  overview.total_applications > 0
                    ? Math.round((count / overview.total_applications) * 100)
                    : 0;

                return (
                  <div
                    key={statusItem.key}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p
                        className="truncate text-sm font-semibold text-slate-700"
                        title={statusItem.label}
                      >
                        {statusItem.label}
                      </p>
                      <span className="font-black text-slate-900">{count}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${statusItem.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <p className="mt-1 text-right text-[10px] text-slate-400">
                      {percentage}%
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <TrendingUp size={19} className="text-emerald-700" /> Six-Month
                Activity
              </h2>
            </div>
            <div className="space-y-3 p-4">
              {dashboard.monthly_applications.length > 0 ? (
                dashboard.monthly_applications.map((month) => (
                  <div key={month.month_key}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-slate-600">
                        {month.month_label}
                      </span>
                      <span className="font-bold text-slate-900">
                        {month.application_count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                        style={{
                          width: `${Math.max(
                            6,
                            (month.application_count / maxMonthlyApplications) *
                              100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-sm text-slate-500">
                  No application activity yet.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <Clock3 size={19} className="text-blue-700" /> Recent
                Applications
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                Latest 6
              </span>
            </div>

            {dashboard.recent_applications.length === 0 ? (
              <div className="py-14 text-center text-sm text-slate-500">
                No applications added yet.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 lg:hidden">
                  {dashboard.recent_applications.map((application) => (
                    <article
                      key={application.id}
                      className="min-w-0 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className="truncate font-bold text-slate-900"
                            title={application.applicant_name}
                          >
                            {application.applicant_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Application #{application.id}
                          </p>
                        </div>
                        <span
                          className={`max-w-[48%] truncate rounded-full px-2.5 py-1 text-xs font-bold ${getStatusClasses(application.status)}`}
                          title={application.status}
                        >
                          {application.status}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="text-slate-400">Location</p>
                          <p className="truncate font-semibold text-slate-700">
                            {[application.district, application.state]
                              .filter(Boolean)
                              .join(", ") || "N/A"}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-slate-400">Solar Plan</p>
                          <p className="truncate font-semibold text-slate-700">
                            #{application.solar_plan_id || "N/A"} •{" "}
                            {application.solar_plan_capacity_watt ||
                              application.solar_capacity_kw ||
                              "N/A"}{" "}
                            KW
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-400">
                        {formatDate(application.created_at)}
                      </p>
                    </article>
                  ))}
                </div>

                <div className="hidden lg:block">
                  <table className="w-full table-fixed">
                    <thead className="bg-slate-950 text-white">
                      <tr>
                        <th className="w-[28%] px-4 py-3 text-left text-xs uppercase">
                          Applicant
                        </th>
                        <th className="w-[20%] px-3 py-3 text-left text-xs uppercase">
                          Location
                        </th>
                        <th className="w-[18%] px-3 py-3 text-left text-xs uppercase">
                          Plan
                        </th>
                        <th className="w-[18%] px-3 py-3 text-center text-xs uppercase">
                          Status
                        </th>
                        <th className="w-[16%] px-3 py-3 text-left text-xs uppercase">
                          Added
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recent_applications.map((application) => (
                        <tr
                          key={application.id}
                          className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40"
                        >
                          <td className="min-w-0 px-4 py-3">
                            <p
                              className="truncate text-sm font-bold text-slate-900"
                              title={application.applicant_name}
                            >
                              {application.applicant_name}
                            </p>
                            <p className="text-xs text-slate-500">
                              #{application.id} •{" "}
                              {application.mobile || "No phone"}
                            </p>
                          </td>
                          <td className="truncate px-3 py-3 text-sm text-slate-700">
                            {[application.district, application.state]
                              .filter(Boolean)
                              .join(", ") || "N/A"}
                          </td>
                          <td className="truncate px-3 py-3 text-sm font-semibold text-slate-700">
                            #{application.solar_plan_id || "N/A"} •{" "}
                            {application.solar_plan_capacity_watt ||
                              application.solar_capacity_kw ||
                              "N/A"}{" "}
                            KW
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className={`inline-block max-w-full truncate rounded-full px-2.5 py-1 text-xs font-bold ${getStatusClasses(application.status)}`}
                              title={application.status}
                            >
                              {application.status}
                            </span>
                          </td>
                          <td className="truncate px-3 py-3 text-sm text-slate-500">
                            {formatDate(application.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <div className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="flex items-center gap-2 font-bold text-slate-900">
                  <User size={19} className="text-blue-700" /> Account
                  Completion
                </h2>
              </div>
              <div className="p-4">
                <div className="flex items-end justify-between gap-3">
                  <span className="text-3xl font-black text-slate-900">
                    {completion.percentage}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {completion.completed_fields}/{completion.total_fields}{" "}
                    fields
                  </span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                    style={{ width: `${completion.percentage}%` }}
                  />
                </div>
                {completion.missing_fields.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase text-slate-500">
                      Missing details
                    </p>
                    <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                      {completion.missing_fields.map((field) => (
                        <span
                          key={field}
                          className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700"
                        >
                          {field}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 size={16} /> Profile is complete
                  </p>
                )}
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="flex items-center gap-2 font-bold text-slate-900">
                  <CircleDollarSign size={19} className="text-emerald-700" />{" "}
                  Earnings
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4">
                <div className="rounded-xl bg-emerald-50 p-3">
                  <ArrowDownLeft size={17} className="text-emerald-700" />
                  <p className="mt-2 text-xs text-emerald-700">
                    Total credited
                  </p>
                  <p
                    className="truncate font-black text-emerald-900"
                    title={formatCurrency(wallet.total_credited)}
                  >
                    {formatCurrency(wallet.total_credited)}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3">
                  <Zap size={17} className="text-blue-700" />
                  <p className="mt-2 text-xs text-blue-700">Transactions</p>
                  <p className="font-black text-blue-900">
                    {wallet.total_transactions}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <Building2 size={19} className="text-violet-700" /> Account
              Details
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <DetailRow label="Account Name" value={user.name} />
            <DetailRow label="Owner Name" value={user.emitra_owner_name} />
            <DetailRow label="Phone" value={user.phone} />
            <DetailRow label="Email" value={user.email} />
            <DetailRow label="Kiosk Code" value={user.emitra_kiosk_code} />
            <DetailRow label="SSO ID" value={user.emitra_sso_id} />
            <DetailRow label="Kiosk Name" value={user.emitra_kiosk_name} />
            <DetailRow
              label="Registered Mobile"
              value={user.emitra_registered_mobile}
            />
            <DetailRow label="District" value={user.emitra_district} />
            <DetailRow label="Tehsil" value={user.emitra_tehsil} />
            <DetailRow label="City" value={user.emitra_city} />
            <DetailRow
              label="Member Since"
              value={formatDate(user.created_at)}
            />
            <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-2 lg:col-span-4">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                <MapPin size={12} /> Address
              </p>
              <p
                className="mt-1 line-clamp-2 text-sm font-semibold text-slate-800"
                title={user.emitra_address || "Not provided"}
              >
                {user.emitra_address || "Not provided"}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}