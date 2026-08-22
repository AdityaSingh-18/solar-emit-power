"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Sun,
  Zap,
  IndianRupee,
  Package,
  Edit,
  Trash2,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";
export interface SolarPlan {
  id: number;
  panel_type: string;
  capacity_watt: number;
  company: string;
  price: number;
  stock: number;
  status: number | string | boolean;
  description: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PaginationMetadata {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface SolarPlansApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data: SolarPlan[];
  pagination: PaginationMetadata;
}

export interface SingleSolarPlanApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data: SolarPlan;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: SolarPlan;
}

interface FormState {
  panel_type: string;
  capacity_watt: string;
  company: string;
  price: string;
  stock: string;
  status: string;
  description: string;
}

interface FilterState {
  panel_type: string;
  company: string;
  min_watt: string;
  max_watt: string;
  min_price: string;
  max_price: string;
  start_date: string;
  end_date: string;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

const initialFormState: FormState = {
  panel_type: "",
  capacity_watt: "",
  company: "",
  price: "",
  stock: "0",
  status: "1",
  description: "",
};

const initialFilterState: FilterState = {
  panel_type: "",
  company: "",
  min_watt: "",
  max_watt: "",
  min_price: "",
  max_price: "",
  start_date: "",
  end_date: "",
  sortBy: "id",
  sortOrder: "DESC",
};

const initialPagination: PaginationMetadata = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function SolarPlansPage() {
  const [plans, setPlans] = useState<SolarPlan[]>([]);

  const [open, setOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [formData, setFormData] = useState<FormState>(initialFormState);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingLoadingId, setEditingLoadingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Search and status filter
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Advanced filters
  const [filterForm, setFilterForm] = useState<FilterState>(initialFilterState);

  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(initialFilterState);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pagination, setPagination] =
    useState<PaginationMetadata>(initialPagination);

  // =====================================================
  // Helpers
  // =====================================================
  const readResponse = async <T,>(response: Response): Promise<T> => {
    const payload = (await response.json()) as T;

    if (!response.ok) {
      const apiError = payload as ApiResponse;

      throw new Error(apiError.message || apiError.error || "Request failed");
    }

    return payload;
  };

  const showSuccess = (text: string) => {
    setMessage(text);
    setError("");

    window.setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const showError = (text: string) => {
    setError(text);
    setMessage("");
  };

  const formatCurrency = (value: number | string) => {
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
  // Fetch All Plans
  // =====================================================
  const fetchPlans = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(pageSize),
        sortBy: appliedFilters.sortBy,
        sortOrder: appliedFilters.sortOrder,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      if (appliedFilters.panel_type) {
        params.set("panel_type", appliedFilters.panel_type.trim());
      }

      if (appliedFilters.company) {
        params.set("company", appliedFilters.company.trim());
      }

      if (appliedFilters.min_watt) {
        params.set("min_watt", appliedFilters.min_watt);
      }

      if (appliedFilters.max_watt) {
        params.set("max_watt", appliedFilters.max_watt);
      }

      if (appliedFilters.min_price) {
        params.set("min_price", appliedFilters.min_price);
      }

      if (appliedFilters.max_price) {
        params.set("max_price", appliedFilters.max_price);
      }

    

      if (appliedFilters.start_date) {
        params.set("start_date", appliedFilters.start_date);
      }

      if (appliedFilters.end_date) {
        params.set("end_date", appliedFilters.end_date);
      }

      const response = await baseapi(`/api/solarplan?${params.toString()}`, {
        method: "GET",
      });

      const payload = await readResponse<SolarPlansApiResponse>(response);

      if (!payload.success) {
        throw new Error(payload.message || "Failed to fetch solar plans");
      }

      setPlans(payload.data || []);

      setPagination({
        ...initialPagination,
        ...payload.pagination,
        totalPages: payload.pagination?.totalPages || 1,
      });
    } catch (requestError) {
      console.error("Fetch solar plans error:", requestError);

      setPlans([]);

      showError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to fetch solar plans",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, statusFilter, appliedFilters]);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  // =====================================================
  // Form Handlers
  // =====================================================
  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFilterChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFilterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const panelType = formData.panel_type.trim();
    const company = formData.company.trim();
    const watt = Number(formData.capacity_watt);
    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (!panelType) {
      showError("Panel type is required.");
      return false;
    }

    if (!company) {
      showError("Company name is required.");
      return false;
    }

    if (!formData.capacity_watt || !Number.isFinite(watt) || watt <= 0) {
      showError("Solar capacity must be greater than zero.");
      return false;
    }

    if (formData.price === "" || !Number.isFinite(price) || price < 0) {
      showError("Price must be a valid non-negative number.");
      return false;
    }

    if (
      formData.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      showError("Stock must be a non-negative integer.");
      return false;
    }

    return true;
  };

  // =====================================================
  // Open Add Modal
  // =====================================================
  const openCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setError("");
    setOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;

    setOpen(false);
    setEditingId(null);
    setFormData(initialFormState);
  };

  // =====================================================
  // Create and Update Plan
  // =====================================================
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setError("");

    const payload = {
      panel_type: formData.panel_type.trim(),
      capacity_watt: Number.parseInt(formData.capacity_watt, 10),
      company: formData.company.trim(),
      price: Number.parseFloat(formData.price),
      stock: Number.parseInt(formData.stock, 10),
      status: Number.parseInt(formData.status, 10),
      description: formData.description.trim() || null,
    };

    const isUpdate = editingId !== null;

    try {
      const endpoint = isUpdate
        ? `/api/solarplan/${editingId}`
        : "/api/solarplan";

      const response = await baseapi(endpoint, {
        method: isUpdate ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      const result = await readResponse<ApiResponse>(response);

      if (!result.success) {
        throw new Error(
          result.message ||
          `Failed to ${isUpdate ? "update" : "create"} solar plan`,
        );
      }

      closeModal();

      showSuccess(
        result.message ||
        `Solar plan ${isUpdate ? "updated" : "created"} successfully`,
      );

      if (!isUpdate && currentPage !== 1) {
        setCurrentPage(1);
      } else {
        await fetchPlans();
      }
    } catch (requestError) {
      console.error(
        `${isUpdate ? "Update" : "Create"} solar plan error:`,
        requestError,
      );

      showError(
        requestError instanceof Error
          ? requestError.message
          : `Failed to ${isUpdate ? "update" : "create"} solar plan`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================================
  // Edit Button: Get Single Plan
  // =====================================================
  const handleEdit = async (id: number) => {
    setEditingLoadingId(id);
    setError("");

    try {
      const response = await baseapi(`/api/solarplan/${id}`, {
        method: "GET",
      });

      const payload = await readResponse<SingleSolarPlanApiResponse>(response);

      if (!payload.success || !payload.data) {
        throw new Error(payload.message || "Solar plan not found");
      }

      const plan = payload.data;

      setEditingId(plan.id);

      setFormData({
        panel_type: plan.panel_type || "",
        capacity_watt: String(plan.capacity_watt ?? ""),
        company: plan.company || "",
        price: String(plan.price ?? ""),
        stock: String(plan.stock ?? 0),
        status: String(Number(plan.status)),
        description: plan.description || "",
      });

      setOpen(true);
    } catch (requestError) {
      console.error("Get solar plan error:", requestError);

      showError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to fetch solar plan",
      );
    } finally {
      setEditingLoadingId(null);
    }
  };

  // =====================================================
  // Delete Button
  // =====================================================
  const handleDelete = async (plan: SolarPlan) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${plan.panel_type} - ${plan.capacity_watt} W - ${plan.company} solar plan?`,
    );

    if (!confirmed) return;

    setDeletingId(plan.id);
    setError("");

    try {
      const response = await baseapi(`/api/solarplan/${plan.id}`, {
        method: "DELETE",
      });

      const payload = await readResponse<ApiResponse>(response);

      if (!payload.success) {
        throw new Error(payload.message || "Failed to delete solar plan");
      }

      showSuccess(payload.message || "Solar plan deleted successfully");

      // Current page ka last record delete hua
      if (plans.length === 1 && currentPage > 1) {
        setCurrentPage((previous) => previous - 1);
      } else {
        await fetchPlans();
      }
    } catch (requestError) {
      console.error("Delete solar plan error:", requestError);

      showError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to delete solar plan",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // Filters
  // =====================================================
  const applyFilters = () => {
    if (
      filterForm.min_watt &&
      filterForm.max_watt &&
      Number(filterForm.min_watt) > Number(filterForm.max_watt)
    ) {
      showError("Minimum watt cannot be greater than maximum watt.");
      return;
    }

    if (
      filterForm.min_price &&
      filterForm.max_price &&
      Number(filterForm.min_price) > Number(filterForm.max_price)
    ) {
      showError("Minimum price cannot be greater than maximum price.");
      return;
    }

  

    if (
      filterForm.start_date &&
      filterForm.end_date &&
      filterForm.start_date > filterForm.end_date
    ) {
      showError("Start date cannot be after end date.");
      return;
    }

    setError("");
    setAppliedFilters(filterForm);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setFilterForm(initialFilterState);
    setAppliedFilters(initialFilterState);
    setCurrentPage(1);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50  ">
      {/* Messages */}
      {message && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Solar Plans
          </h1>

          <p className="text-sm text-slate-500">
            Manage solar package pricing and  structures.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-700"
        >
          <Plus size={16} />
          Add Solar Plan
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search Filters */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />

              <input
                type="text"
                placeholder="Search panel type, company, watt or price..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-green-500 focus:ring-1 focus:ring-green-500"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-green-500"
              >
                <option value="all">All Status</option>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>

              <button
                type="button"
                onClick={() => setShowFilters((previous) => !previous)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <SlidersHorizontal size={16} />
                Advanced Filters
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw size={15} />
                Reset
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 rounded-xl border border-slfate-200 bg-slate-50 p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Panel Type
                  </label>

                  <select
                    name="panel_type"
                    value={filterForm.panel_type}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500"
                  >
                    <option value="" disabled>
                      Select panel type
                    </option>
                    <option value="N-Type TOPCon">N-Type TOPCon</option>
                    <option value="Bifacial Solar Panels">Bifacial Solar Panels</option>
                    <option value="Bifacial TOPCon (The Hybrid)">
                      Bifacial TOPCon (The Hybrid)
                    </option>
                    <option value="Other Standard Technologies">
                      Other Standard Technologies
                    </option>
                  </select>
                </div>
                <FilterInput
                  label="Company"
                  name="company"
                  type="text"
                  value={filterForm.company}
                  onChange={handleFilterChange}
                  placeholder="Adani Solar"
                />

                <FilterInput
                  label="Minimum Watt"
                  name="min_watt"
                  type="number"
                  value={filterForm.min_watt}
                  onChange={handleFilterChange}
                  placeholder="1000"
                />

                <FilterInput
                  label="Maximum Watt"
                  name="max_watt"
                  type="number"
                  value={filterForm.max_watt}
                  onChange={handleFilterChange}
                  placeholder="10000"
                />

                <FilterInput
                  label="Minimum Price"
                  name="min_price"
                  type="number"
                  value={filterForm.min_price}
                  onChange={handleFilterChange}
                  placeholder="50000"
                />

                <FilterInput
                  label="Maximum Price"
                  name="max_price"
                  type="number"
                  value={filterForm.max_price}
                  onChange={handleFilterChange}
                  placeholder="500000"
                />

               


                <FilterInput
                  label="Created From"
                  name="start_date"
                  type="date"
                  value={filterForm.start_date}
                  onChange={handleFilterChange}
                />

                <FilterInput
                  label="Created To"
                  name="end_date"
                  type="date"
                  value={filterForm.end_date}
                  onChange={handleFilterChange}
                />

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Sort By
                  </label>

                  <select
                    name="sortBy"
                    value={filterForm.sortBy}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500"
                  >
                    <option value="id">Plan ID</option>
                    <option value="panel_type">Panel Type</option>
                    <option value="company">Company</option>
                    <option value="capacity_watt">Capacity</option>
                    <option value="price">Price</option>
                    <option value="stock">Stock</option>
                    <option value="status">Status</option>
                    <option value="created_at">Created Date</option>
                    <option value="updated_at">Updated Date</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Sort Order
                  </label>

                  <select
                    name="sortOrder"
                    value={filterForm.sortOrder}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500"
                  >
                    <option value="DESC">Descending</option>
                    <option value="ASC">Ascending</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex justify-end border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={applyFilters}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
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
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5"># ID</th>
                <th className="px-6 py-3.5">Panel Type</th>
                <th className="px-6 py-3.5">Company</th>
                <th className="px-6 py-3.5">Capacity</th>
                <th className="px-6 py-3.5">Base Price</th>
                <th className="px-6 py-3.5">Stock</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="py-14 text-center text-slate-400">
                    <Loader2
                      size={26}
                      className="mx-auto mb-2 animate-spin text-green-600"
                    />
                    Fetching solar plans...
                  </td>
                </tr>
              ) : plans.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-14 text-center text-slate-400">
                    No solar plans found.
                  </td>
                </tr>
              ) : (
                plans.map((plan) => (
                  <tr key={plan.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-500">
                      #{plan.id}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                        {plan.panel_type || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {plan.company || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
                          <Sun size={18} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {Number(plan.capacity_watt).toLocaleString("en-IN")}{" "}
                            W
                          </p>


                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                      {formatCurrency(plan.price)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                          Number(plan.stock) > 0
                            ? "bg-blue-50 text-blue-700 ring-blue-600/20"
                            : "bg-red-50 text-red-700 ring-red-600/20"
                        }`}
                      >
                        {Number(plan.stock) > 0
                          ? `${Number(plan.stock).toLocaleString("en-IN")} available`
                          : "Out of stock"}
                      </span>
                    </td>


                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${Number(plan.status) === 1
                          ? "bg-green-50 text-green-700 ring-green-600/20"
                          : "bg-red-50 text-red-700 ring-red-600/20"
                          }`}
                      >
                        {Number(plan.status) === 1 ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {/* Update Button */}
                        <button
                          type="button"
                          title="Update solar plan"
                          disabled={
                            editingLoadingId === plan.id ||
                            deletingId === plan.id
                          }
                          onClick={() => void handleEdit(plan.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {editingLoadingId === plan.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Edit size={14} />
                          )}
                          Update
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          title="Delete solar plan"
                          disabled={deletingId === plan.id}
                          onClick={() => void handleDelete(plan)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === plan.id ? (
                            <Loader2 size={14} className="animate-spin" />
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
        <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-4">
            <p className="text-sm text-slate-600">
              Showing{" "}
              <span className="font-medium">
                {plans.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(
                  (currentPage - 1) * pageSize + plans.length,
                  pagination.total,
                )}
              </span>{" "}
              of <span className="font-medium">{pagination.total}</span>
            </p>

            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none"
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
                setCurrentPage((previous) => Math.max(previous - 1, 1))
              }
              disabled={currentPage === 1 || isLoading}
              className="rounded-l-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="border-y border-slate-300 bg-white px-4 py-2 text-sm text-slate-700">
              Page {pagination.page} of {pagination.totalPages || 1}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.min(previous + 1, pagination.totalPages || 1),
                )
              }
              disabled={
                currentPage >= (pagination.totalPages || 1) || isLoading
              }
              className="rounded-r-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Update Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {editingId ? "Update Solar Plan" : "Add Solar Plan"}
                </h2>

                <p className="text-xs text-slate-400">
                  {editingId
                    ? "Update panel, company, pricing  details."
                    : "Create a panel type, capacity and company combination."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Panel Type
                  </label>
                  <select
                    name="panel_type"
                    required
                    value={formData.panel_type}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  >
                    <option value="" disabled>
                      Select panel type
                    </option>
                    <option value="N-Type TOPCon">N-Type TOPCon</option>
                    <option value="Bifacial Solar Panels">Bifacial Solar Panels</option>
                    <option value="Bifacial TOPCon (The Hybrid)">
                      Bifacial TOPCon (The Hybrid)
                    </option>
                    <option value="Other Standard Technologies">
                      Other Standard Technologies
                    </option>
                  </select>

                  <p className="mt-1 text-xs text-slate-400">
                    Select the solar panel technology.
                  </p>

                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Company
                  </label>

                  <input
                    name="company"
                    type="text"
                    required
                    maxLength={150}
                    placeholder="Adani Solar"
                    value={formData.company}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Company name is also fully dynamic.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Solar W
                  </label>

                  <div className="relative">
                    <Zap
                      size={15}
                      className="absolute left-3 top-2.5 text-slate-400"
                    />

                    <input
                      name="capacity_watt"
                      type="number"
                      min="1"
                      step="1"
                      required
                      placeholder="3"
                      value={formData.capacity_watt}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Price (₹)
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="absolute left-3 top-2.5 text-slate-400"
                    />

                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      placeholder="155000"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Stock
                  </label>

                  <div className="relative">
                    <Package
                      size={15}
                      className="absolute left-3 top-2.5 text-slate-400"
                    />

                    <input
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      required
                      placeholder="0"
                      value={formData.stock}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  >
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Description
                  </label>

                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Enter solar plan details..."
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-w-[130px] items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 size={14} className="animate-spin" />
                  )}

                  {isSubmitting
                    ? editingId
                      ? "Updating..."
                      : "Saving..."
                    : editingId
                      ? "Update Plan"
                      : "Save Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================
// Filter Input Component
// =====================================================
interface FilterInputProps {
  label: string;
  name: keyof FilterState;
  type: "text" | "number" | "date";
  value: string;
  placeholder?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

function FilterInput({
  label,
  name,
  type,
  value,
  placeholder,
  onChange,
}: FilterInputProps) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
        {label}
      </label>

      <input
        name={name}
        type={type}
        min={type === "number" ? 0 : undefined}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
      />
    </div>
  );
}