"use client";
import { adminPayTokenAndSubmit } from "./AdminTokenPaymentIntegration";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  Users,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";
import Pagination from "@/app/component/Pagination";
import PmTablePending, {
  type PmItem,
} from "@/app/component/Admin/Table/PmTablepending";

type EmitraFilterUser = {
  id: number;
  name: string;
  email?: string | null;
  phone: string;
  role?: string;
  emitra_owner_name?: string | null;
  emitra_kiosk_code?: string | null;
  emitra_kiosk_name?: string | null;
  emitra_district?: string | null;
  emitra_tehsil?: string | null;
  emitra_city?: string | null;
  verified?: string;
  status?: string;
  application_count?: number;
};

type ApplicationFilters = {
  search: string;
  status: string;
  state: string;
  district: string;
  otpVerified: string;
  emitraUserId: string;
};

type DebouncedTextFilters = Pick<
  ApplicationFilters,
  "search" | "state" | "district"
>;

const PAGE_LIMIT = 10;
const DEFAULT_STATUS = "Pending";

const DEFAULT_FILTERS: ApplicationFilters = {
  search: "",
  status: DEFAULT_STATUS,
  state: "",
  district: "",
  otpVerified: "",
  emitraUserId: "",
};
interface ActionApiResponse {
  success: boolean;
  message?: string;
}
const APPLICATION_STATUSES = [
  "Pending",
  "Submitted",
  "Under Review",
  "Approved",
  "Rejected",
];

export default function Page() {
  const [applications, setApplications] = useState<PmItem[]>([]);
  const [emitraUsers, setEmitraUsers] = useState<EmitraFilterUser[]>([]);
  const getPageAfterRemoval = () => {
    const isLastRecordOnCurrentPage =
      applications.length === 1 && currentPage > 1;

    return isLastRecordOnCurrentPage
      ? currentPage - 1
      : currentPage;
  };

  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [filters, setFilters] =
    useState<ApplicationFilters>(DEFAULT_FILTERS);
  const [debouncedTextFilters, setDebouncedTextFilters] =
    useState<DebouncedTextFilters>({
      search: DEFAULT_FILTERS.search,
      state: DEFAULT_FILTERS.state,
      district: DEFAULT_FILTERS.district,
    });

  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const requestControllerRef = useRef<AbortController | null>(null);

  const selectedEmitra = useMemo(
    () =>
      emitraUsers.find(
        (user) => String(user.id) === filters.emitraUserId
      ),
    [emitraUsers, filters.emitraUserId]
  );

  const textFiltersAreUpdating =
    filters.search.trim() !== debouncedTextFilters.search ||
    filters.state.trim() !== debouncedTextFilters.state ||
    filters.district.trim() !== debouncedTextFilters.district;

  const canResetFilters =
    filters.search !== DEFAULT_FILTERS.search ||
    filters.status !== DEFAULT_FILTERS.status ||
    filters.state !== DEFAULT_FILTERS.state ||
    filters.district !== DEFAULT_FILTERS.district ||
    filters.otpVerified !== DEFAULT_FILTERS.otpVerified ||
    filters.emitraUserId !== DEFAULT_FILTERS.emitraUserId;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedTextFilters((current) => {
        const next = {
          search: filters.search.trim(),
          state: filters.state.trim(),
          district: filters.district.trim(),
        };

        if (
          current.search === next.search &&
          current.state === next.state &&
          current.district === next.district
        ) {
          return current;
        }

        return next;
      });
    }, 450);

    return () => window.clearTimeout(timer);
  }, [filters.search, filters.state, filters.district]);

  const updateFilter = <K extends keyof ApplicationFilters>(
    key: K,
    value: ApplicationFilters[K]
  ) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };
  const [successMessage, setSuccessMessage] = useState("");

  const fetchEmitraUsers = useCallback(async () => {
    setFilterLoading(true);

    try {
      const params = new URLSearchParams({
        role: "emitr",
        page: "1",
        limit: "1000",
      });

      const response = await baseapi(`/api/user?${params.toString()}`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load E-Mitra users.");
      }

      const receivedUsers = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.users)
          ? result.users
          : [];

      const filteredUsers = receivedUsers
        .filter(
          (user: EmitraFilterUser) =>
            !user.role || user.role.toLowerCase() === "emitr"
        )
        .sort((first: EmitraFilterUser, second: EmitraFilterUser) => {
          const firstName = first.emitra_owner_name || first.name || "";
          const secondName = second.emitra_owner_name || second.name || "";

          return firstName.localeCompare(secondName);
        });

      setEmitraUsers(filteredUsers);
    } catch (err) {
      console.error("E-Mitra filter error:", err);
      setEmitraUsers([]);
    } finally {
      setFilterLoading(false);
    }
  }, []);
  const [actionLoadingId, setActionLoadingId] = useState<
    string | number | null
  >(null);

  const fetchApplications = useCallback(
    async (page = 1) => {
      requestControllerRef.current?.abort();

      const controller = new AbortController();
      requestControllerRef.current = controller;

      const requestId = ++requestIdRef.current;

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        if (debouncedTextFilters.search) {
          params.set("search", debouncedTextFilters.search);
        }

        if (filters.status) {
          params.set("status", filters.status);
        }

        if (debouncedTextFilters.state) {
          params.set("state", debouncedTextFilters.state);
        }

        if (debouncedTextFilters.district) {
          params.set("district", debouncedTextFilters.district);
        }

        if (filters.otpVerified) {
          params.set("otp_verified", filters.otpVerified);
        }

        if (filters.emitraUserId) {
          params.set("emitra_user_id", filters.emitraUserId);
        }

        const response = await baseapi(
          `/api/pmSuryaGhar?${params.toString()}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load applications.");
        }

        if (requestId !== requestIdRef.current) return;

        const pagination = result.pagination || {};

        setApplications(Array.isArray(result.data) ? result.data : []);
        setTotal(Number(pagination.totalRecords || 0));
        setTotalPages(Number(pagination.totalPages || 0));
        setCurrentPage(Number(pagination.currentPage || page));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        if (requestId !== requestIdRef.current) return;

        console.error("PM Surya Ghar applications error:", err);

        setApplications([]);
        setTotal(0);
        setTotalPages(0);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading applications."
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [
      debouncedTextFilters,
      filters.status,
      filters.otpVerified,
      filters.emitraUserId,
    ]
  );

  useEffect(() => {
    void fetchEmitraUsers();
  }, [fetchEmitraUsers]);

  useEffect(() => {
    void fetchApplications(1);

    return () => requestControllerRef.current?.abort();
  }, [fetchApplications]);

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedTextFilters({
      search: DEFAULT_FILTERS.search,
      state: DEFAULT_FILTERS.state,
      district: DEFAULT_FILTERS.district,
    });
  };
  const handleSubmitApplication = async (item: PmItem) => {
    if (actionLoadingId !== null) return;

    const confirmed = window.confirm(
      "₹11,000 token payment करके application submit करनी है?",
    );

    if (!confirmed) return;

    const pageToFetch = getPageAfterRemoval();

    try {
      setActionLoadingId(item.id);
      setError("");
      setSuccessMessage("");

      const result = await adminPayTokenAndSubmit(item);

      setSuccessMessage(
        result.message ||
        "Token payment successful and application submitted.",
      );

      await fetchApplications(pageToFetch);
    } catch (error) {
      console.error("Payment and submission error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Payment failed. Application submit नहीं हुई.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectApplication = async (
    id: string | number
  ) => {
    if (actionLoadingId !== null) return;

    const confirmed = window.confirm(
      "Are you sure you want to Reject this application? "
    );

    if (!confirmed) return;

    const pageToFetch = getPageAfterRemoval();

    try {
      setActionLoadingId(id);
      setError("");
      setSuccessMessage("");

      const response = await baseapi(
        `/api/pmSuryaGhar/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "Rejected",
          }),
        }
      );

      const result: ActionApiResponse =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          "Unable to Rejected application."
        );
      }

      setSuccessMessage(
        result.message ||
        "Application Rejected successfully."
      );

      /*
       * Current API only fetches status=Pending applications.
       * After submission, refresh the current page.
       */
      await fetchApplications(pageToFetch);
    } catch (error) {
      console.error("Submit application error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to submit application."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteApplication = async (
    id: string | number
  ) => {
    if (actionLoadingId !== null) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    const pageToFetch = getPageAfterRemoval();

    try {
      setActionLoadingId(id);
      setError("");
      setSuccessMessage("");

      const response = await baseapi(
        `/api/pmSuryaGhar/${id}`,
        {
          method: "DELETE",
        }
      );

      const result: ActionApiResponse =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          "Unable to delete application."
        );
      }

      setSuccessMessage(
        result.message ||
        "Application deleted successfully."
      );

      await fetchApplications(pageToFetch);
    } catch (error) {
      console.error("Delete application error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete application."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Sun size={21} className="text-orange-500" />
              PM Surya Ghar Applications
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Filter applications and see the E-Mitra user who created each entry.
            </p>
          </div>

          <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
              Filtered Applications
            </p>
            <p className="text-xl font-bold text-orange-700">{total}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 bg-slate-50/70 p-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="md:col-span-2">
            <label
              htmlFor="application-search"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Search
            </label>

            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="application-search"
                type="search"
                value={filters.search}
                onChange={(event) =>
                  updateFilter("search", event.target.value)
                }
                placeholder="Applicant, mobile, consumer no. or E-Mitra..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {textFiltersAreUpdating && (
                <Loader2
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
                />
              )}
            </div>
          </div>

          {/* <div>
            <label
              htmlFor="status-filter"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Application Status
            </label>

            <select
              id="status-filter"
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div> */}

          {/* <div>
            <label
              htmlFor="otp-filter"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              OTP Verification
            </label>

            <div className="relative">
              <ShieldCheck
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                id="otp-filter"
                value={filters.otpVerified}
                onChange={(event) =>
                  updateFilter("otpVerified", event.target.value)
                }
                className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All OTP statuses</option>
                <option value="1">Verified</option>
                <option value="0">Not verified</option>
              </select>
            </div>
          </div> */}

          <div>
            <label
              htmlFor="emitra-user-filter"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              E-Mitra User
            </label>

            <div className="relative">
              <Users
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                id="emitra-user-filter"
                value={filters.emitraUserId}
                onChange={(event) =>
                  updateFilter("emitraUserId", event.target.value)
                }
                disabled={filterLoading}
                className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">
                  {filterLoading
                    ? "Loading E-Mitra users..."
                    : "All E-Mitra users"}
                </option>

                {emitraUsers.map((user) => {
                  const primaryName =
                    user.name?.trim();
                  const kiosk = user.emitra_kiosk_code
                    ? ` • ${user.emitra_kiosk_code}`
                    : "";
                  const entries = Number.isFinite(user.application_count)
                    ? ` • ${user.application_count} entries`
                    : "";

                  return (
                    <option key={user.id} value={user.id}>
                      {primaryName} • {user.phone}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="state-filter"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              State
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="state-filter"
                type="text"
                value={filters.state}
                onChange={(event) => updateFilter("state", event.target.value)}
                placeholder="Enter state"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="district-filter"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              District
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="district-filter"
                type="text"
                value={filters.district}
                onChange={(event) =>
                  updateFilter("district", event.target.value)
                }
                placeholder="Enter district"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              disabled={!canResetFilters}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset filters
            </button>
          </div>
        </div>

        {selectedEmitra && (
          <div className="border-t border-violet-100 bg-violet-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              <span className="font-bold text-violet-900">
                Showing entries by:{" "}

              </span>

              <span className="text-violet-700">
                Account: {selectedEmitra.name}
              </span>

              <span className="text-violet-700">
                Phone: {selectedEmitra.phone}
              </span>

              {selectedEmitra.emitra_kiosk_code && (
                <span className="text-violet-700">
                  Kiosk: {selectedEmitra.emitra_kiosk_code}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>

          <button
            type="button"
            onClick={() => void fetchApplications(currentPage)}
            className="shrink-0 font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="relative">
        {loading && applications.length > 0 && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px]">
            <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-slate-700 shadow-lg">
              <Loader2 size={18} className="animate-spin text-blue-700" />
              Updating applications...
            </div>
          </div>
        )}

        {loading && applications.length === 0 ? (
          <div className="flex min-h-72 items-center justify-center rounded-xl border border-slate-200 bg-white">
            <div className="text-center">
              <Loader2
                size={30}
                className="mx-auto animate-spin text-blue-800"
              />
              <p className="mt-3 text-sm font-semibold text-slate-600">
                Loading applications...
              </p>
            </div>
          </div>
        ) : applications.length > 0 ? (
          <PmTablePending
            data={applications}
            onSubmit={(item) => {
              void handleSubmitApplication(item);
            }}
            onDelete={(item) => {
              handleDeleteApplication(item.id);
            }}
            onReject={(item) => {
              handleRejectApplication(item.id);
            }}
            onEdit={(item) => {
              // Navigate or route to your form page with edit mode, e.g.:
              window.location.href = `/Admin/Application/NewApplication?edit=${item.id}`;
            }}
          />
        ) : (
          <div className="flex min-h-60 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-center">
            <div>
              <Search size={28} className="mx-auto text-slate-400" />
              <p className="mt-3 font-semibold text-slate-700">
                No applications found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Change or reset the filters and try again.
              </p>
            </div>
          </div>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => void fetchApplications(page)}
        />
      )}
    </div>
  );
}