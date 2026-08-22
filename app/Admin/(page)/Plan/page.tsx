"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Crown,
  Edit,
  IndianRupee,
  Loader2,
  Plus,
  RefreshCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

type PlanStatus = number | string | boolean;

interface Plan {
  id: number;
  name: string;
  price: number | string;
  type: string;
  status: PlanStatus;
  duration_type: string;
  duration_value: number | string | null;
  description: string | null;
  active_users?: number | string;
  expired_users?: number | string;
  cancelled_users?: number | string;
  total_users?: number | string;
  created_at?: string | null;
  updated_at?: string | null;
}

interface PaginationMetadata {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PlansApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data: Plan[];
  pagination: PaginationMetadata;
}

interface SinglePlanApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data: Plan;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: Plan;
}

interface PlanFormState {
  name: string;
  price: string;
  type: string;
  status: string;
  duration_type: string;
  duration_value: string;
  description: string;
}

interface FilterState {
  name: string;
  type: string;
  status: string;
  duration_type: string;
  duration_value: string;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

const initialFormState: PlanFormState = {
  name: "",
  price: "",
  type: "",
  status: "1",
  duration_type: "months",
  duration_value: "",
  description: "",
};

const initialFilters: FilterState = {
  name: "",
  type: "",
  status: "all",
  duration_type: "all",
  duration_value: "",
  sortBy: "id",
  sortOrder: "DESC",
};

const initialPagination: PaginationMetadata = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);

  const [isModalOpen, setIsModalOpen] =
    useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] =
    useState(false);

  const [formData, setFormData] =
    useState<PlanFormState>(initialFormState);

  const [editingId, setEditingId] = useState<
    number | null
  >(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);
  const [editLoadingId, setEditLoadingId] =
    useState<number | null>(null);
  const [deleteLoadingId, setDeleteLoadingId] =
    useState<number | null>(null);

  const [successMessage, setSuccessMessage] =
    useState("");
  const [errorMessage, setErrorMessage] =
    useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [filterForm, setFilterForm] =
    useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(initialFilters);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] =
    useState<PaginationMetadata>(
      initialPagination
    );

  // =====================================================
  // Helpers
  // =====================================================
  const readResponse = async <T,>(
    response: Response
  ): Promise<T> => {
    const payload = (await response.json()) as T;

    if (!response.ok) {
      const errorPayload = payload as ApiResponse;

      throw new Error(
        errorPayload.message ||
          errorPayload.error ||
          "Request failed"
      );
    }

    return payload;
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setErrorMessage("");

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  const showError = (message: string) => {
    setErrorMessage(message);
    setSuccessMessage("");
  };

  const formatCurrency = (
    value: number | string
  ) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  const formatDate = (value?: string | null) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  const formatPlanType = (type: string) => {
    return type
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

  const formatDuration = (plan: Plan) => {
    if (plan.duration_type === "lifetime") {
      return "Lifetime";
    }

    if (
      plan.duration_value === null ||
      plan.duration_value === undefined
    ) {
      return "—";
    }

    const value = Number(plan.duration_value);

    const labels: Record<string, string> = {
      days: value === 1 ? "Day" : "Days",
      months: value === 1 ? "Month" : "Months",
      years: value === 1 ? "Year" : "Years",
    };

    return `${value} ${
      labels[plan.duration_type] ||
      plan.duration_type
    }`;
  };

  // =====================================================
  // Search Debounce
  // =====================================================
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  // =====================================================
  // Modal Body Scroll Lock
  // =====================================================
  useEffect(() => {
    document.body.style.overflow = isModalOpen
      ? "hidden"
      : "unset";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  // =====================================================
  // Get All Plans
  // =====================================================
  const fetchPlans = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(pageSize),
        sortBy: appliedFilters.sortBy,
        sortOrder: appliedFilters.sortOrder,
      });

      // Backend currently supports name LIKE search.
      if (debouncedSearch) {
        params.set("name", debouncedSearch);
      }

      if (appliedFilters.type !== "all") {
        params.set("type", appliedFilters.type);
      }

      if (appliedFilters.status !== "all") {
        params.set(
          "status",
          appliedFilters.status
        );
      }

      if (
        appliedFilters.duration_type !== "all"
      ) {
        params.set(
          "duration_type",
          appliedFilters.duration_type
        );
      }

      if (appliedFilters.duration_value) {
        params.set(
          "duration_value",
          appliedFilters.duration_value
        );
      }

      const response = await baseapi(
        `/api/plan/plans?${params.toString()}`,
        {
          method: "GET",
        }
      );

      const payload =
        await readResponse<PlansApiResponse>(
          response
        );

      if (!payload.success) {
        throw new Error(
          payload.message ||
            "Failed to fetch plans"
        );
      }

      setPlans(payload.data || []);

      setPagination({
        ...initialPagination,
        ...payload.pagination,
        totalPages:
          payload.pagination?.totalPages || 1,
      });

      if (
        payload.pagination.totalPages > 0 &&
        currentPage >
          payload.pagination.totalPages
      ) {
        setCurrentPage(
          payload.pagination.totalPages
        );
      }
    } catch (error) {
      console.error("GET PLANS ERROR:", error);

      setPlans([]);

      showError(
        error instanceof Error
          ? error.message
          : "Failed to fetch plans"
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    currentPage,
    pageSize,
    debouncedSearch,
    appliedFilters,
  ]);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  // =====================================================
  // Form Input
  // =====================================================
  const handleFormChange = (
    event: React.ChangeEvent<
      | HTMLInputElement
      | HTMLSelectElement
      | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => {
      if (
        name === "duration_type" &&
        value === "lifetime"
      ) {
        return {
          ...previous,
          duration_type: value,
          duration_value: "",
        };
      }

      return {
        ...previous,
        [name]: value,
      };
    });

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleFilterChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFilterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // Open / Close Modal
  // =====================================================
  const openCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(initialFormState);
  };

  // =====================================================
  // Validation
  // =====================================================
  const validateForm = () => {
    const price = Number(formData.price);
    const durationValue = Number(
      formData.duration_value
    );

    if (!formData.name.trim()) {
      showError("Plan name is required.");
      return false;
    }

    if (!formData.type) {
      showError("Plan type is required.");
      return false;
    }

    if (
      formData.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      showError(
        "Price must be a valid non-negative number."
      );
      return false;
    }

    if (!formData.duration_type) {
      showError("Billing cycle is required.");
      return false;
    }

    if (
      formData.duration_type !== "lifetime" &&
      (!formData.duration_value ||
        !Number.isFinite(durationValue) ||
        durationValue <= 0)
    ) {
      showError(
        "Duration value must be greater than zero."
      );
      return false;
    }

    if (!["0", "1"].includes(formData.status)) {
      showError("Please select a valid status.");
      return false;
    }

    return true;
  };

  // =====================================================
  // Create / Update Plan
  // =====================================================
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage("");

    const payload = {
      name: formData.name.trim(),
      price: Number.parseFloat(formData.price),
      type: formData.type,
      status: Number.parseInt(
        formData.status,
        10
      ),
      duration_type: formData.duration_type,
      duration_value:
        formData.duration_type === "lifetime"
          ? null
          : Number.parseInt(
              formData.duration_value,
              10
            ),
      description:
        formData.description.trim() || null,
    };

    const isUpdate = editingId !== null;

    try {
      const endpoint = isUpdate
        ? `/api/plan/plans/${editingId}`
        : "/api/plan";

      const response = await baseapi(endpoint, {
        method: isUpdate ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
 
      });

      const result =
        await readResponse<ApiResponse>(response);

      if (!result.success) {
        throw new Error(
          result.message ||
            `Failed to ${
              isUpdate ? "update" : "create"
            } plan`
        );
      }

      closeModal();

      showSuccess(
        result.message ||
          `Plan ${
            isUpdate ? "updated" : "created"
          } successfully`
      );

      if (!isUpdate && currentPage !== 1) {
        setCurrentPage(1);
      } else {
        await fetchPlans();
      }
    } catch (error) {
      console.error(
        `${
          isUpdate ? "UPDATE" : "CREATE"
        } PLAN ERROR:`,
        error
      );

      showError(
        error instanceof Error
          ? error.message
          : `Failed to ${
              isUpdate ? "update" : "create"
            } plan`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================================
  // Get Single Plan for Update
  // =====================================================
  const handleEdit = async (id: number) => {
    setEditLoadingId(id);
    setErrorMessage("");

    try {
      const response = await baseapi(
        `/api/plan/plans/${id}`,
        {
          method: "GET",
        }
      );

      const payload =
        await readResponse<SinglePlanApiResponse>(
          response
        );

      if (!payload.success || !payload.data) {
        throw new Error(
          payload.message || "Plan not found"
        );
      }

      const plan = payload.data;

      setEditingId(plan.id);

      setFormData({
        name: plan.name || "",
        price: String(plan.price ?? ""),
        type: plan.type || "",
        status: String(Number(plan.status)),
        duration_type:
          plan.duration_type || "months",
        duration_value:
          plan.duration_type === "lifetime" ||
          plan.duration_value === null
            ? ""
            : String(plan.duration_value),
        description: plan.description || "",
      });

      setIsModalOpen(true);
    } catch (error) {
      console.error(
        "GET SINGLE PLAN ERROR:",
        error
      );

      showError(
        error instanceof Error
          ? error.message
          : "Failed to fetch plan details"
      );
    } finally {
      setEditLoadingId(null);
    }
  };

  // =====================================================
  // Delete Plan
  // =====================================================
  const handleDelete = async (plan: Plan) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${plan.name}"?`
    );

    if (!confirmed) return;

    setDeleteLoadingId(plan.id);
    setErrorMessage("");

    try {
      const response = await baseapi(
        `/api/plan/plans/${plan.id}`,
        {
          method: "DELETE",
        }
      );

      const payload =
        await readResponse<ApiResponse>(response);

      if (!payload.success) {
        throw new Error(
          payload.message ||
            "Failed to delete plan"
        );
      }

      showSuccess(
        payload.message ||
          "Plan deleted successfully"
      );

      if (
        plans.length === 1 &&
        currentPage > 1
      ) {
        setCurrentPage(
          (previous) => previous - 1
        );
      } else {
        await fetchPlans();
      }
    } catch (error) {
      console.error("DELETE PLAN ERROR:", error);

      showError(
        error instanceof Error
          ? error.message
          : "Failed to delete plan"
      );
    } finally {
      setDeleteLoadingId(null);
    }
  };

  // =====================================================
  // Filters
  // =====================================================
  const applyFilters = () => {
    if (
      filterForm.duration_value &&
      Number(filterForm.duration_value) <= 0
    ) {
      showError(
        "Duration value must be greater than zero."
      );
      return;
    }

    setErrorMessage("");
    setAppliedFilters(filterForm);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setFilterForm(initialFilters);
    setAppliedFilters(initialFilters);
    setCurrentPage(1);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-gray-50  ">
      {/* Success Message */}
      {successMessage && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-start gap-2">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span className="font-medium">
              {errorMessage}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="text-red-400 transition hover:text-red-700"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Subscription Plans
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage plan pricing, billing cycles and
            user subscriptions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:scale-[1.02] hover:shadow-lg"
        >
          <Plus size={17} />
          Add Plan
        </button>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search plan by name..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() =>
                    setSearchTerm("")
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={filterForm.status}
                onChange={(event) => {
                  const value = event.target.value;

                  setFilterForm((previous) => ({
                    ...previous,
                    status: value,
                  }));

                  setAppliedFilters(
                    (previous) => ({
                      ...previous,
                      status: value,
                    })
                  );

                  setCurrentPage(1);
                }}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-amber-500"
              >
                <option value="all">
                  All Status
                </option>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setShowAdvancedFilters(
                    (previous) => !previous
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                <SlidersHorizontal size={16} />
                Advanced Filters
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                <RefreshCcw size={16} />
                Reset
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50/70 p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-600">
                    Plan Type
                  </label>

                  <select
                    name="type"
                    value={filterForm.type}
                    onChange={handleFilterChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                  >
                    <option value="all">
                      All Types
                    </option>
                    <option value="emitr_active">
                      Emitr Active
                    </option>
                    <option value="sales_active">
                      Sales Active
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-600">
                    Duration Type
                  </label>

                  <select
                    name="duration_type"
                    value={
                      filterForm.duration_type
                    }
                    onChange={handleFilterChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                  >
                    <option value="all">
                      All Durations
                    </option>
                    <option value="days">Days</option>
                    <option value="months">
                      Months
                    </option>
                    <option value="years">
                      Years
                    </option>
                    <option value="lifetime">
                      Lifetime
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-600">
                    Duration Value
                  </label>

                  <input
                    name="duration_value"
                    type="number"
                    min="1"
                    value={
                      filterForm.duration_value
                    }
                    onChange={handleFilterChange}
                    placeholder="e.g. 1, 3, 12"
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-600">
                    Sort By
                  </label>

                  <select
                    name="sortBy"
                    value={filterForm.sortBy}
                    onChange={handleFilterChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                  >
                    <option value="id">Plan ID</option>
                    <option value="name">
                      Plan Name
                    </option>
                    <option value="price">
                      Price
                    </option>
                    <option value="type">Type</option>
                    <option value="status">
                      Status
                    </option>
                    <option value="duration_type">
                      Duration Type
                    </option>
                    <option value="duration_value">
                      Duration Value
                    </option>
                    <option value="created_at">
                      Created Date
                    </option>
                    <option value="updated_at">
                      Updated Date
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-600">
                    Sort Order
                  </label>

                  <select
                    name="sortOrder"
                    value={filterForm.sortOrder}
                    onChange={handleFilterChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                  >
                    <option value="DESC">
                      Descending
                    </option>
                    <option value="ASC">
                      Ascending
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex justify-end border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={applyFilters}
                  className="rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead className="bg-gray-50 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Plan</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">
                  Duration
                </th>
                <th className="px-5 py-4">
                  Users
                </th>
                <th className="px-5 py-4">
                  Status
                </th>
                <th className="px-5 py-4">
                  Created
                </th>
                <th className="px-5 py-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center text-gray-400"
                  >
                    <Loader2
                      size={28}
                      className="mx-auto mb-2 animate-spin text-amber-500"
                    />
                    Fetching plans...
                  </td>
                </tr>
              ) : plans.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center"
                  >
                    <Crown
                      size={36}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-600">
                      No plans found
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Change filters or create a new
                      plan.
                    </p>
                  </td>
                </tr>
              ) : (
                plans.map((plan) => (
                  <tr
                    key={plan.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-amber-100 to-orange-100 text-orange-600">
                          <Crown size={18} />
                        </div>

                        <div className="max-w-[230px]">
                          <p className="font-bold text-gray-900">
                            {plan.name}
                          </p>

                          <p
                            title={
                              plan.description || ""
                            }
                            className="truncate text-xs text-gray-400"
                          >
                            {plan.description ||
                              "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 font-bold text-gray-800">
                        <IndianRupee size={14} />
                        {formatCurrency(
                          plan.price
                        ).replace("₹", "")}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {formatPlanType(plan.type)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDuration(plan)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users size={15} />

                        <div>
                          <p className="font-semibold text-gray-800">
                            {Number(
                              plan.active_users || 0
                            )}{" "}
                            active
                          </p>

                          <p className="text-xs text-gray-400">
                            {Number(
                              plan.total_users || 0
                            )}{" "}
                            total
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                          Number(plan.status) === 1
                            ? "bg-green-50 text-green-700 ring-green-600/20"
                            : "bg-red-50 text-red-700 ring-red-600/20"
                        }`}
                      >
                        {Number(plan.status) === 1
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(
                        plan.created_at
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleEdit(plan.id)
                          }
                          disabled={
                            editLoadingId ===
                              plan.id ||
                            deleteLoadingId ===
                              plan.id
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {editLoadingId ===
                          plan.id ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Edit size={14} />
                          )}

                          Update
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleDelete(plan)
                          }
                          disabled={
                            deleteLoadingId ===
                            plan.id
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deleteLoadingId ===
                          plan.id ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={14} />
                          )}

                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm text-gray-600">
              Showing{" "}
              <span className="font-semibold">
                {plans.length === 0
                  ? 0
                  : (currentPage - 1) *
                      pageSize +
                    1}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {Math.min(
                  (currentPage - 1) * pageSize +
                    plans.length,
                  pagination.total
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold">
                {pagination.total}
              </span>
            </p>

            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(
                  Number(event.target.value)
                );
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 px-2 py-1.5 text-xs outline-none"
            >
              {[5, 10, 25, 50].map((size) => (
                <option key={size} value={size}>
                  Show {size}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.max(previous - 1, 1)
                )
              }
              disabled={
                currentPage === 1 || isLoading
              }
              className="rounded-l-lg border border-gray-300 bg-white p-2 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="border-y border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700">
              Page {pagination.page} of{" "}
              {pagination.totalPages || 1}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.min(
                    previous + 1,
                    pagination.totalPages || 1
                  )
                )
              }
              disabled={
                currentPage >=
                  (pagination.totalPages || 1) ||
                isLoading
              }
              className="rounded-r-lg border border-gray-300 bg-white p-2 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Update Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={closeModal}
          />

          <div className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-inner">
                  <Crown
                    size={24}
                    strokeWidth={2.5}
                  />
                </div>

                <div>
                  <h2 className="text-xl font-bold tracking-tight text-gray-900">
                    {editingId
                      ? "Update Plan"
                      : "Create New Plan"}
                  </h2>

                  <p className="mt-0.5 text-sm font-medium text-gray-500">
                    {editingId
                      ? "Update subscription tier details"
                      : "Configure a new subscription tier"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-full p-2.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={handleSubmit}
            >
              {/* Scrollable Form */}
              <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                {errorMessage && (
                  <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
                    <AlertCircle
                      size={18}
                      className="shrink-0 text-red-500"
                    />

                    <p className="font-medium">
                      {errorMessage}
                    </p>
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Plan Name{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="e.g. Premium Plan"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Price */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Price{" "}
                      <span className="text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium text-gray-500">
                        ₹
                      </span>

                      <input
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={formData.price}
                        onChange={handleFormChange}
                        placeholder="99.00"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3 pl-8 pr-4 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                      />
                    </div>
                  </div>

                  {/* Type */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Plan Type{" "}
                      <span className="text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      name="type"
                      required
                      value={formData.type}
                      onChange={handleFormChange}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                    >
                      <option value="" disabled>
                        Select Plan
                      </option>

                      <option value="emitr_active">
                        Emitr Active
                      </option>

                      <option value="sales_active">
                        Sales Active
                      </option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Status
                    </label>

                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                    >
                      <option value="1">
                        Active
                      </option>

                      <option value="0">
                        Inactive
                      </option>
                    </select>
                  </div>

                  {/* Duration Type */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Billing Cycle{" "}
                      <span className="text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      name="duration_type"
                      value={
                        formData.duration_type
                      }
                      onChange={handleFormChange}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                    >
                      <option value="days">
                        Daily
                      </option>

                      <option value="months">
                        Monthly
                      </option>

                      <option value="years">
                        Yearly
                      </option>

                      <option value="lifetime">
                        Lifetime
                      </option>
                    </select>
                  </div>

                  {/* Duration Value */}
                  <div>
                    <label
                      className={`mb-2 block text-sm font-semibold ${
                        formData.duration_type ===
                        "lifetime"
                          ? "text-gray-400"
                          : "text-gray-700"
                      }`}
                    >
                      Duration Value{" "}
                      {formData.duration_type !==
                        "lifetime" && (
                        <span className="text-red-500">
                          *
                        </span>
                      )}
                    </label>

                    <input
                      name="duration_value"
                      type="number"
                      min="1"
                      required={
                        formData.duration_type !==
                        "lifetime"
                      }
                      disabled={
                        formData.duration_type ===
                        "lifetime"
                      }
                      value={
                        formData.duration_value
                      }
                      onChange={handleFormChange}
                      placeholder={
                        formData.duration_type ===
                        "lifetime"
                          ? "N/A"
                          : "e.g. 1, 3, 12"
                      }
                      className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleFormChange}
                    placeholder="Write plan details and features included..."
                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition hover:border-gray-300 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex shrink-0 flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50/50 p-5 sm:flex-row sm:rounded-b-3xl sm:p-6">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:scale-[1.02] hover:shadow-lg disabled:opacity-70 disabled:hover:scale-100 sm:w-auto"
                >
                  {isSubmitting && (
                    <Loader2
                      size={16}
                      className="mr-2 animate-spin"
                    />
                  )}

                  {isSubmitting
                    ? editingId
                      ? "Updating..."
                      : "Creating..."
                    : editingId
                      ? "Update Plan"
                      : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}