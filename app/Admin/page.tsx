"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  Layers3,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  WalletCards,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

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
  user_id: number;
  applicant_name: string;
  mobile?: string | null;
  state?: string | null;
  district?: string | null;
  status: string;
  solar_plan_id?: number | null;
  solar_capacity_kw?: string | number | null;
  created_at: string;
  user_name?: string | null;
  user_phone?: string | null;
  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  solar_plan_capacity_watt?: string | number | null;
  solar_plan_price?: string | null;
  solar_plan_emitr_commission?: string | null;
};

type RecentUser = {
  id: number;
  name: string;
  email?: string | null;
  phone: string;
  role: string;
  status: string;
  verified: string;
  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_kiosk_name?: string | null;
  emitra_district?: string | null;
  created_at: string;
};

type TopEmitra = {
  id: number;
  name: string;
  phone: string;
  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_kiosk_name?: string | null;
  emitra_district?: string | null;
  status: string;
  verified: string;
  total_applications: number;
  installed_applications: number;
  successful_applications: number;
  wallet_balance: string;
  total_earned: string;
};

type AdminDashboardData = {
  overview: {
    total_users: number;
    total_emitra: number;
    total_applications: number;
    applications_today: number;
    applications_this_month: number;
    active_applications: number;
    successful_applications: number;
    success_rate: number;
    total_wallet_balance: string;
    total_commission_paid: string;
  };
  users: {
    total: number;
    emitra: number;
    sales: number;
    admins: number;
    active: number;
    pending: number;
    disabled: number;
    verified: number;
    not_verified: number;
    rejected: number;
    added_today: number;
    added_this_month: number;
  };
  application_statuses: ApplicationStatuses;
  finance: {
    total_wallets: number;
    total_wallet_balance: string;
    total_credited: string;
    total_debited: string;
    total_transactions: number;
    solar_commission_paid: string;
  };
  solar_plans: {
    total: number;
    active: number;
    inactive: number;
    minimum_price: string;
    maximum_price: string;
    average_price: string;
    average_commission: string;
  };
  recent_applications: RecentApplication[];
  recent_users: RecentUser[];
  top_emitra: TopEmitra[];
  monthly_applications: Array<{
    month_key: string;
    month_label: string;
    application_count: number;
  }>;
  monthly_users: Array<{
    month_key: string;
    month_label: string;
    user_count: number;
  }>;
  top_districts: Array<{
    district: string;
    application_count: number;
  }>;
};

type AdminDashboardResponse = {
  success: boolean;
  message?: string;
  data?: AdminDashboardData;
};

const APPLICATION_STATUS_ITEMS: Array<{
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
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatNumber = (value: number | string | null | undefined) =>
  new Intl.NumberFormat("en-IN").format(Number(value || 0));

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

const getApplicationStatusClasses = (status: string) => {
  const normalized = status.toLowerCase();

  if (normalized === "rejected") return "bg-red-100 text-red-700";
  if (normalized === "subsidy released") return "bg-green-100 text-green-700";
  if (normalized === "installed") return "bg-indigo-100 text-indigo-700";
  if (normalized === "commissioned") return "bg-emerald-100 text-emerald-700";
  if (normalized === "submitted") return "bg-blue-100 text-blue-700";
  if (normalized === "pending") return "bg-amber-100 text-amber-700";

  return "bg-slate-100 text-slate-700";
};

const getUserStatusClasses = (status: string) => {
  if (status.toLowerCase() === "active") return "bg-green-100 text-green-700";
  if (status.toLowerCase() === "disabled") return "bg-red-100 text-red-700";

  return "bg-amber-100 text-amber-700";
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
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p
            className="mt-1 truncate text-2xl font-black text-slate-900 sm:text-3xl"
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

function SectionHeading({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
        {icon}
      </div>
      <div className="min-w-0">
        <h2
          className="truncate text-base font-black text-slate-900"
          title={title}
        >
          {title}
        </h2>
        <p className="truncate text-xs text-slate-500" title={subtitle}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone = "text-slate-900",
}: {
  label: string;
  value: string | number;
  tone?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1 truncate text-base font-black ${tone}`}
        title={String(value)}
      >
        {value}
      </p>
    </div>
  );
}

function TrendChart({
  rows,
  color,
  emptyText,
}: {
  rows: Array<{
    month_key: string;
    month_label: string;
    value: number;
  }>;
  color: string;
  emptyText: string;
}) {
  const maximum = Math.max(1, ...rows.map((row) => row.value));

  if (rows.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="flex h-48 min-w-0 items-end gap-2 overflow-hidden pt-5 sm:gap-3">
      {rows.map((row) => {
        const value = row.value;
        const height = Math.max(8, (value / maximum) * 138);
        const label = String(row.month_label || row.month_key || "Month");

        return (
          <div
            key={String(row.month_key)}
            className="flex min-w-0 flex-1 flex-col items-center"
          >
            <span
              className="mb-1 max-w-full truncate text-[10px] font-bold text-slate-600"
              title={String(value)}
            >
              {formatNumber(value)}
            </span>
            <div
              className={`w-full max-w-10 rounded-t-lg ${color} transition-all`}
              style={{ height }}
              title={`${label}: ${formatNumber(value)}`}
            />
            <span
              className="mt-2 w-full truncate text-center text-[9px] text-slate-500 sm:text-[10px]"
              title={label}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const response = await baseapi("/api/dashboard/admindashboard/admin", {
        method: "GET",
      });
      const payload = await readResponse<AdminDashboardResponse>(response);

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message || "Unable to load admin dashboard");
      }

      setDashboard(payload.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load admin dashboard",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const largestDistrictCount = useMemo(
    () =>
      Math.max(
        1,
        ...(dashboard?.top_districts.map((item) => item.application_count) ||
          []),
      ),
    [dashboard],
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-orange-600" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 ">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-lg font-black text-slate-900">
            Dashboard unavailable
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {error || "No dashboard data was returned"}
          </p>
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { overview, users, finance, solar_plans: solarPlans } = dashboard;

  return (
    <main className="min-h-screen min-w-0 overflow-x-hidden bg-slate-50 ">
      <div className="mx-auto min-w-0 max-w-[1600px] space-y-5">
        <section className="overflow-hidden rounded-3xl bg-slate-950 p-5 text-white shadow-xl sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin control centre
              </div>
              <h1
                className="truncate text-2xl font-black sm:text-3xl"
                title="Admin Dashboard"
              >
                Admin Dashboard
              </h1>
              <p
                className="mt-1 max-w-2xl truncate text-sm text-slate-300"
                title="Users, applications, wallets and solar-plan performance in one place."
              >
                Users, applications, wallets and solar-plan performance in one
                place.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchDashboard(true)}
              disabled={refreshing}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh data"}
            </button>
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Total applications"
            value={formatNumber(overview.total_applications)}
            detail={`${formatNumber(overview.applications_today)} added today`}
            icon={<FileText className="h-5 w-5" />}
            tone="bg-orange-100 text-orange-700"
          />
          <OverviewCard
            label="Registered users"
            value={formatNumber(overview.total_users)}
            detail={`${formatNumber(overview.total_emitra)} eMitra users`}
            icon={<Users className="h-5 w-5" />}
            tone="bg-blue-100 text-blue-700"
          />
          <OverviewCard
            label="Successful applications"
            value={formatNumber(overview.successful_applications)}
            detail={`${overview.success_rate}% overall success rate`}
            icon={<CheckCircle2 className="h-5 w-5" />}
            tone="bg-green-100 text-green-700"
          />
          <OverviewCard
            label="Commission paid"
            value={formatCurrency(overview.total_commission_paid)}
            detail={`${formatCurrency(overview.total_wallet_balance)} wallet balance`}
            icon={<CircleDollarSign className="h-5 w-5" />}
            tone="bg-violet-100 text-violet-700"
          />
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <SectionHeading
              icon={<BarChart3 className="h-4 w-4" />}
              title="Application growth"
              subtitle="Applications created during the last six months"
            />
            <TrendChart
              rows={dashboard.monthly_applications.map((item) => ({
                month_key: item.month_key,
                month_label: item.month_label,
                value: item.application_count,
              }))}
              color="bg-orange-500"
              emptyText="No application trend available"
            />
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <SectionHeading
              icon={<TrendingUp className="h-4 w-4" />}
              title="User growth"
              subtitle="New user registrations during the last six months"
            />
            <TrendChart
              rows={dashboard.monthly_users.map((item) => ({
                month_key: item.month_key,
                month_label: item.month_label,
                value: item.user_count,
              }))}
              color="bg-blue-500"
              emptyText="No user trend available"
            />
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-5">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 xl:col-span-3">
            <SectionHeading
              icon={<Activity className="h-4 w-4" />}
              title="Application status"
              subtitle="Current stage-wise distribution"
            />
            <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {APPLICATION_STATUS_ITEMS.map((item) => {
                const value = dashboard.application_statuses[item.key];
                const percentage =
                  overview.total_applications > 0
                    ? Math.min(100, (value / overview.total_applications) * 100)
                    : 0;

                return (
                  <div
                    key={item.key}
                    className="min-w-0 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex min-w-0 items-center justify-between gap-3">
                      <span
                        className="truncate text-xs font-semibold text-slate-600"
                        title={item.label}
                      >
                        {item.label}
                      </span>
                      <span className="shrink-0 text-sm font-black text-slate-900">
                        {formatNumber(value)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 xl:col-span-2">
            <SectionHeading
              icon={<UserCheck className="h-4 w-4" />}
              title="User overview"
              subtitle="Roles, account status and verification"
            />
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2">
              <MiniStat
                label="eMitra"
                value={formatNumber(users.emitra)}
                tone="text-blue-700"
              />
              <MiniStat
                label="Sales"
                value={formatNumber(users.sales)}
                tone="text-violet-700"
              />
              <MiniStat label="Admins" value={formatNumber(users.admins)} />
              <MiniStat
                label="Active"
                value={formatNumber(users.active)}
                tone="text-green-700"
              />
              <MiniStat
                label="Pending"
                value={formatNumber(users.pending)}
                tone="text-amber-700"
              />
              <MiniStat
                label="Disabled"
                value={formatNumber(users.disabled)}
                tone="text-red-700"
              />
              <MiniStat
                label="Verified"
                value={formatNumber(users.verified)}
                tone="text-emerald-700"
              />
              <MiniStat
                label="Not verified"
                value={formatNumber(users.not_verified)}
                tone="text-orange-700"
              />
            </div>
            <div className="mt-3 flex min-w-0 items-center justify-between gap-3 rounded-xl bg-blue-50 px-3 py-2.5 text-xs text-blue-800">
              <span className="truncate font-semibold">
                New users this month
              </span>
              <span className="shrink-0 font-black">
                {formatNumber(users.added_this_month)}
              </span>
            </div>
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <SectionHeading
              icon={<WalletCards className="h-4 w-4" />}
              title="Wallet and finance"
              subtitle={`${formatNumber(finance.total_transactions)} transactions across ${formatNumber(finance.total_wallets)} wallets`}
            />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <MiniStat
                label="Wallet balance"
                value={formatCurrency(finance.total_wallet_balance)}
                tone="text-violet-700"
              />
              <MiniStat
                label="Total credited"
                value={formatCurrency(finance.total_credited)}
                tone="text-green-700"
              />
              <MiniStat
                label="Total debited"
                value={formatCurrency(finance.total_debited)}
                tone="text-red-700"
              />
              <MiniStat
                label="Solar commission"
                value={formatCurrency(finance.solar_commission_paid)}
                tone="text-orange-700"
              />
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <SectionHeading
              icon={<Layers3 className="h-4 w-4" />}
              title="Solar plans"
              subtitle={`${formatNumber(solarPlans.active)} active of ${formatNumber(solarPlans.total)} plans`}
            />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <MiniStat
                label="Active plans"
                value={formatNumber(solarPlans.active)}
                tone="text-green-700"
              />
              <MiniStat
                label="Inactive plans"
                value={formatNumber(solarPlans.inactive)}
                tone="text-red-700"
              />
              <MiniStat
                label="Average price"
                value={formatCurrency(solarPlans.average_price)}
                tone="text-blue-700"
              />
              <MiniStat
                label="Avg. commission"
                value={formatCurrency(solarPlans.average_commission)}
                tone="text-orange-700"
              />
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <SectionHeading
              icon={<MapPin className="h-4 w-4" />}
              title="Top districts"
              subtitle="Districts with the most applications"
            />
            <div className="mt-5 space-y-3">
              {dashboard.top_districts.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                  No district data available
                </p>
              ) : (
                dashboard.top_districts.map((item, index) => (
                  <div key={`${item.district}-${index}`} className="min-w-0">
                    <div className="flex min-w-0 items-center justify-between gap-3 text-xs">
                      <span
                        className="truncate font-semibold text-slate-700"
                        title={item.district}
                      >
                        {index + 1}. {item.district}
                      </span>
                      <span className="shrink-0 font-black text-slate-900">
                        {formatNumber(item.application_count)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-teal-500"
                        style={{
                          width: `${(item.application_count / largestDistrictCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <SectionHeading
              icon={<BadgeCheck className="h-4 w-4" />}
              title="Top eMitra performers"
              subtitle="Ranked by total submitted applications"
            />
          </div>
          {dashboard.top_emitra.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No eMitra performance data available
            </p>
          ) : (
            <>
              <div className="grid min-w-0 grid-cols-1 gap-3 p-4 md:hidden">
                {dashboard.top_emitra.map((item, index) => (
                  <div
                    key={item.id}
                    className="min-w-0 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-black text-orange-700">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-sm font-black text-slate-900"
                          title={item.emitra_owner_name || item.name}
                        >
                          {item.emitra_owner_name || item.name}
                        </p>
                        <p
                          className="truncate text-xs text-slate-500"
                          title={item.emitra_kiosk_code || item.phone}
                        >
                          {item.emitra_kiosk_code || item.phone}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${getUserStatusClasses(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <MiniStat
                        label="Applications"
                        value={formatNumber(item.total_applications)}
                      />
                      <MiniStat
                        label="Successful"
                        value={formatNumber(item.successful_applications)}
                        tone="text-green-700"
                      />
                      <MiniStat
                        label="Earned"
                        value={formatCurrency(item.total_earned)}
                        tone="text-violet-700"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-hidden md:block">
                <table className="w-full table-fixed text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="w-14 px-4 py-3">Rank</th>
                      <th className="w-[26%] px-4 py-3">eMitra</th>
                      <th className="w-[17%] px-4 py-3">District</th>
                      <th className="w-[13%] px-4 py-3 text-right">
                        Applications
                      </th>
                      <th className="w-[13%] px-4 py-3 text-right">
                        Successful
                      </th>
                      <th className="px-4 py-3 text-right">Total earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dashboard.top_emitra.map((item, index) => (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-black text-orange-600">
                          #{index + 1}
                        </td>
                        <td className="min-w-0 px-4 py-3">
                          <p
                            className="truncate font-bold text-slate-900"
                            title={item.emitra_owner_name || item.name}
                          >
                            {item.emitra_owner_name || item.name}
                          </p>
                          <p
                            className="truncate text-xs text-slate-500"
                            title={item.emitra_kiosk_code || item.phone}
                          >
                            {item.emitra_kiosk_code || item.phone}
                          </p>
                        </td>
                        <td
                          className="truncate px-4 py-3 text-slate-600"
                          title={item.emitra_district || "Not provided"}
                        >
                          {item.emitra_district || "Not provided"}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-800">
                          {formatNumber(item.total_applications)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-green-700">
                          {formatNumber(item.successful_applications)}
                        </td>
                        <td
                          className="truncate px-4 py-3 text-right font-black text-violet-700"
                          title={formatCurrency(item.total_earned)}
                        >
                          {formatCurrency(item.total_earned)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-5 2xl:grid-cols-3">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm 2xl:col-span-2">
            <div className="border-b border-slate-200 p-4 sm:p-5">
              <SectionHeading
                icon={<Clock3 className="h-4 w-4" />}
                title="Recent applications"
                subtitle="Latest applications submitted across the platform"
              />
            </div>
            {dashboard.recent_applications.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No applications found
              </p>
            ) : (
              <>
                <div className="grid min-w-0 grid-cols-1 gap-3 p-4 md:hidden">
                  {dashboard.recent_applications.map((item) => (
                    <article
                      key={item.id}
                      className="min-w-0 rounded-xl border border-slate-200 p-3"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-black text-slate-900"
                            title={item.applicant_name}
                          >
                            {item.applicant_name}
                          </p>
                          <p
                            className="truncate text-xs text-slate-500"
                            title={item.mobile || "Not provided"}
                          >
                            #{item.id} · {item.mobile || "No mobile"}
                          </p>
                        </div>
                        <span
                          className={`max-w-[48%] shrink-0 truncate rounded-full px-2 py-1 text-[10px] font-bold ${getApplicationStatusClasses(item.status)}`}
                          title={item.status}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <MiniStat
                          label="eMitra"
                          value={
                            item.emitra_owner_name ||
                            item.user_name ||
                            `User #${item.user_id}`
                          }
                        />
                        <MiniStat
                          label="District"
                          value={item.district || "Not provided"}
                        />
                        <MiniStat
                          label="Plan"
                          value={
                            item.solar_plan_capacity_watt
                              ? `${item.solar_plan_capacity_watt} W`
                              : "Not selected"
                          }
                        />
                        <MiniStat
                          label="Created"
                          value={formatDate(item.created_at)}
                        />
                      </div>
                    </article>
                  ))}
                </div>

                <div className="hidden overflow-hidden md:block">
                  <table className="w-full table-fixed text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="w-20 px-4 py-3">ID</th>
                        <th className="w-[23%] px-4 py-3">Applicant</th>
                        <th className="w-[22%] px-4 py-3">eMitra</th>
                        <th className="w-[16%] px-4 py-3">District</th>
                        <th className="w-[17%] px-4 py-3">Status</th>
                        <th className="px-4 py-3">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dashboard.recent_applications.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80">
                          <td
                            className="truncate px-4 py-3 font-bold text-slate-500"
                            title={`#${item.id}`}
                          >
                            #{item.id}
                          </td>
                          <td className="min-w-0 px-4 py-3">
                            <p
                              className="truncate font-bold text-slate-900"
                              title={item.applicant_name}
                            >
                              {item.applicant_name}
                            </p>
                            <p
                              className="truncate text-xs text-slate-500"
                              title={item.mobile || "Not provided"}
                            >
                              {item.mobile || "Not provided"}
                            </p>
                          </td>
                          <td
                            className="truncate px-4 py-3 text-slate-700"
                            title={
                              item.emitra_owner_name ||
                              item.user_name ||
                              `User #${item.user_id}`
                            }
                          >
                            {item.emitra_owner_name ||
                              item.user_name ||
                              `User #${item.user_id}`}
                          </td>
                          <td
                            className="truncate px-4 py-3 text-slate-600"
                            title={item.district || "Not provided"}
                          >
                            {item.district || "Not provided"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`block truncate rounded-full px-2 py-1 text-center text-[10px] font-bold ${getApplicationStatusClasses(item.status)}`}
                              title={item.status}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td
                            className="truncate px-4 py-3 text-slate-600"
                            title={formatDate(item.created_at)}
                          >
                            {formatDate(item.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4 sm:p-5">
              <SectionHeading
                icon={<UserPlus className="h-4 w-4" />}
                title="Recent users"
                subtitle="Newest accounts registered"
              />
            </div>
            <div className="divide-y divide-slate-100">
              {dashboard.recent_users.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No users found
                </p>
              ) : (
                dashboard.recent_users.map((item) => (
                  <div
                    key={item.id}
                    className="flex min-w-0 items-center gap-3 p-4 hover:bg-slate-50/80"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-black uppercase text-blue-700">
                      {(item.name || "U").slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-bold text-slate-900"
                        title={item.emitra_owner_name || item.name}
                      >
                        {item.emitra_owner_name || item.name}
                      </p>
                      <p
                        className="truncate text-xs text-slate-500"
                        title={`${item.phone} · ${item.role}`}
                      >
                        {item.phone} · {item.role}
                      </p>
                    </div>
                    <div className="min-w-0 max-w-[36%] text-right">
                      <span
                        className={`block truncate rounded-full px-2 py-1 text-[10px] font-bold ${getUserStatusClasses(item.status)}`}
                        title={item.status}
                      >
                        {item.status}
                      </span>
                      <p
                        className="mt-1 truncate text-[10px] text-slate-400"
                        title={formatDate(item.created_at)}
                      >
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat
            label="Active applications"
            value={formatNumber(overview.active_applications)}
            tone="text-blue-700"
          />
          <MiniStat
            label="Applications this month"
            value={formatNumber(overview.applications_this_month)}
            tone="text-orange-700"
          />
          <MiniStat
            label="Users added today"
            value={formatNumber(users.added_today)}
            tone="text-green-700"
          />
          <MiniStat
            label="Rejected users"
            value={formatNumber(users.rejected)}
            tone="text-red-700"
          />
        </section>

        <p className="pb-2 text-center text-[11px] text-slate-400">
          Dashboard data is protected and available only to authenticated admin
          accounts.
        </p>
      </div>
    </main>
  );
}