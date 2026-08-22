"use client";

import React, {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Cpu,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  Zap,
} from "lucide-react";

import { BASE_URL } from "@/app/constants/api";

type Inverter = {
  id: number;
  inverter_name: string;
  model_number: string;
  company: string;
  capacity_kw: number;
  phases: string[];
  price: number;
  stock: number;
  status: number;
  description: string | null;
  in_stock?: boolean;
  created_at: string;
  updated_at: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type InverterForm = {
  inverter_name: string;
  model_number: string;
  company: string;
  capacity_kw: string;
  phases: string[];
  price: string;
  stock: string;
  status: number;
  description: string;
};

type Toast = {
  type: "success" | "error";
  message: string;
};

const createEmptyForm = (): InverterForm => ({
  inverter_name: "",
  model_number: "",
  company: "",
  capacity_kw: "",
  phases: [],
  price: "",
  stock: "0",
  status: 1,
  description: "",
});

const formInputClassName =
  "h-12 w-full rounded-xl border border-[#DCE4E0] bg-[#FAFCFB] px-3.5 text-sm text-[#102437] outline-none transition placeholder:text-[#9AA59F] focus:border-[#F4B400] focus:bg-white focus:ring-4 focus:ring-[#F4B400]/10";

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    cache: "no-store",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || "Something went wrong"
    );
  }

  return result as T;
}

const formatCurrency = (amount: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (value?: string) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

export default function InverterManagement() {
  const [inverters, setInverters] = useState<Inverter[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] =
    useState<Pagination>({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [stockFilter, setStockFilter] =
    useState("all");
  const [phaseFilter, setPhaseFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInverter, setEditingInverter] =
    useState<Inverter | null>(null);
  const [form, setForm] = useState<InverterForm>(
    createEmptyForm()
  );
  const [phaseDraft, setPhaseDraft] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Inverter | null>(null);
  const [toast, setToast] = useState<Toast | null>(
    null
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(
      () => setToast(null),
      3000
    );

    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchInverters = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy: "id",
        sortOrder: "DESC",
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      if (stockFilter === "available") {
        params.set("in_stock", "true");
      }

      if (stockFilter === "out") {
        params.set("in_stock", "false");
      }

      if (phaseFilter.trim()) {
        params.set("phase", phaseFilter.trim());
      }

      const response = await apiRequest<{
        success: boolean;
        data: Inverter[];
        pagination: Pagination;
      }>(`/api/inverter?${params.toString()}`);

      setInverters(response.data || []);
      setPagination(
        response.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    } catch (error) {
      setInverters([]);
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to fetch inverters",
      });
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    statusFilter,
    stockFilter,
    phaseFilter,
  ]);

  useEffect(() => {
    fetchInverters();
  }, [fetchInverters]);

  const currentPageStock = useMemo(
    () =>
      inverters.reduce(
        (total, inverter) =>
          total + Number(inverter.stock || 0),
        0
      ),
    [inverters]
  );

  const activeOnPage = useMemo(
    () =>
      inverters.filter(
        (inverter) => Number(inverter.status) === 1
      ).length,
    [inverters]
  );

  const outOfStockOnPage = useMemo(
    () =>
      inverters.filter(
        (inverter) => Number(inverter.stock) === 0
      ).length,
    [inverters]
  );

  const openCreateModal = () => {
    setEditingInverter(null);
    setForm(createEmptyForm());
    setPhaseDraft("");
    setModalOpen(true);
  };

  const openEditModal = (inverter: Inverter) => {
    setEditingInverter(inverter);
    setForm({
      inverter_name: inverter.inverter_name || "",
      model_number: inverter.model_number || "",
      company: inverter.company || "",
      capacity_kw: String(inverter.capacity_kw ?? ""),
      phases: Array.isArray(inverter.phases)
        ? inverter.phases
        : [],
      price: String(inverter.price ?? ""),
      stock: String(inverter.stock ?? 0),
      status: Number(inverter.status) === 1 ? 1 : 0,
      description: inverter.description || "",
    });
    setPhaseDraft("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingInverter(null);
    setForm(createEmptyForm());
    setPhaseDraft("");
  };

  const addPhase = () => {
    const phase = phaseDraft
      .replace(/,$/, "")
      .trim();

    if (!phase) return;

    const alreadyExists = form.phases.some(
      (item) =>
        item.toLowerCase() === phase.toLowerCase()
    );

    if (alreadyExists) {
      setPhaseDraft("");
      return;
    }

    setForm((current) => ({
      ...current,
      phases: [...current.phases, phase],
    }));
    setPhaseDraft("");
  };

  const removePhase = (phaseToRemove: string) => {
    setForm((current) => ({
      ...current,
      phases: current.phases.filter(
        (phase) => phase !== phaseToRemove
      ),
    }));
  };

  const validateForm = () => {
    if (!form.inverter_name.trim()) {
      return "Inverter name is required";
    }

    if (!form.model_number.trim()) {
      return "Model number is required";
    }

    if (!form.company.trim()) {
      return "Company is required";
    }

    if (
      !form.capacity_kw ||
      Number(form.capacity_kw) <= 0
    ) {
      return "Enter a valid capacity";
    }

    if (form.phases.length === 0) {
      return "Add at least one phase";
    }

    if (
      form.price === "" ||
      Number(form.price) < 0
    ) {
      return "Enter a valid price";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      return "Stock must be a non-negative whole number";
    }

    return null;
  };

  const submitForm = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setToast({
        type: "error",
        message: validationError,
      });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        inverter_name: form.inverter_name.trim(),
        model_number: form.model_number.trim(),
        company: form.company.trim(),
        capacity_kw: Number(form.capacity_kw),
        phases: form.phases,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
        description: form.description.trim() || null,
      };

      const isEditing = Boolean(editingInverter);
      const path = isEditing
        ? `/api/inverter/${editingInverter?.id}`
        : "/api/inverter";

      await apiRequest(path, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setToast({
        type: "success",
        message: isEditing
          ? "Inverter updated successfully"
          : "Inverter created successfully",
      });

      setModalOpen(false);
      setEditingInverter(null);
      setForm(createEmptyForm());
      setPhaseDraft("");

      if (!isEditing && page !== 1) {
        setPage(1);
      } else {
        await fetchInverters();
      }
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to save inverter",
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteInverter = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await apiRequest(
        `/api/inverter/${deleteTarget.id}`,
        {
          method: "DELETE",
        }
      );

      setToast({
        type: "success",
        message: "Inverter deleted successfully",
      });
      setDeleteTarget(null);

      if (inverters.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchInverters();
      }
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete inverter",
      });
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setStockFilter("all");
    setPhaseFilter("");
    setPage(1);
  };

  return (
    <div className="min-h-screen     text-[#102437] ">
      <div className="mx-auto max-w-[1500px]">
        <section className="relative overflow-hidden rounded-3xl bg-[#0B2438] px-5 py-6 text-white shadow-[0_20px_60px_rgba(11,36,56,0.18)] sm:px-7 lg:px-9">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#F4B400]/20 blur-2xl" />
          <div className="absolute bottom-0 right-1/3 h-24 w-24 rounded-full bg-[#46A758]/10 blur-xl" />

          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD45C]">
                <Zap size={14} />
                Solar Inventory
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Inverter Management
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
                Manage inverter models, dynamic phases,
                pricing and live inventory from one place.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F4B400] px-5 py-3 text-sm font-bold text-[#102437] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#FFD04A] focus:outline-none focus:ring-4 focus:ring-[#F4B400]/25"
            >
              <Plus size={19} strokeWidth={2.5} />
              Add Inverter
            </button>
          </div>
        </section>

        

        <section className="mt-5 rounded-2xl border border-[#102437]/8 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(280px,1fr)_170px_170px_190px_auto]">
            <label className="relative block">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6D7B85]"
              />
              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search inverter, model or company..."
                className="h-11 w-full rounded-xl border border-[#DDE4E1] bg-[#F9FBFA] pl-11 pr-4 text-sm outline-none transition placeholder:text-[#93A09A] focus:border-[#F4B400] focus:bg-white focus:ring-4 focus:ring-[#F4B400]/10"
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-[#DDE4E1] bg-[#F9FBFA] px-3 text-sm outline-none focus:border-[#F4B400] focus:ring-4 focus:ring-[#F4B400]/10"
            >
              <option value="all">All statuses</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>

            <select
              value={stockFilter}
              onChange={(event) => {
                setStockFilter(event.target.value);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-[#DDE4E1] bg-[#F9FBFA] px-3 text-sm outline-none focus:border-[#F4B400] focus:ring-4 focus:ring-[#F4B400]/10"
            >
              <option value="all">All inventory</option>
              <option value="available">In stock</option>
              <option value="out">Out of stock</option>
            </select>

            <input
              value={phaseFilter}
              onChange={(event) => {
                setPhaseFilter(event.target.value);
                setPage(1);
              }}
              placeholder="Exact phase, e.g. 1 Phase"
              className="h-11 rounded-xl border border-[#DDE4E1] bg-[#F9FBFA] px-3 text-sm outline-none transition placeholder:text-[#93A09A] focus:border-[#F4B400] focus:bg-white focus:ring-4 focus:ring-[#F4B400]/10"
            />

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#DDE4E1] px-4 text-sm font-semibold text-[#52616B] transition hover:border-[#102437]/30 hover:bg-[#F7F9F8] hover:text-[#102437]"
            >
              <RefreshCw size={16} />
              Reset
            </button>
          </div>
        </section>

        <section className="mt-5 overflow-hidden rounded-2xl border border-[#102437]/8 bg-white shadow-sm">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1100px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E8EDEA] bg-[#F8FAF9] text-[11px] font-bold uppercase tracking-[0.12em] text-[#75827C]">
                  <th className="px-5 py-4">Inverter</th>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Capacity</th>
                  <th className="px-5 py-4">Phases</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Inventory</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Updated</th>
                  <th className="px-5 py-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDF1EF]">
                {!loading &&
                  inverters.map((inverter) => (
                    <tr
                      key={inverter.id}
                      className="transition hover:bg-[#FFFCF3]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3C4] text-[#8A6500]">
                            <Cpu size={19} />
                          </div>
                          <div>
                            <p className="font-bold text-[#102437]">
                              {inverter.inverter_name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#7A8781]">
                              {inverter.model_number}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-[#40515C]">
                        {inverter.company}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF4F8] px-2.5 py-1.5 text-sm font-bold text-[#173B55]">
                          <Zap size={14} />
                          {inverter.capacity_kw} kW
                        </span>
                      </td>

                      <td className="max-w-[260px] px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {inverter.phases?.map((phase) => (
                            <span
                              key={phase}
                              className="rounded-full border border-[#F4B400]/30 bg-[#FFF9E8] px-2.5 py-1 text-xs font-semibold text-[#765800]"
                            >
                              {phase}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-[#102437]">
                        {formatCurrency(inverter.price)}
                      </td>

                      <td className="px-5 py-4">
                        <StockBadge stock={inverter.stock} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          status={inverter.status}
                        />
                      </td>

                      <td className="px-5 py-4 text-xs text-[#6F7C76]">
                        {formatDate(inverter.updated_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(inverter)
                            }
                            aria-label={`Edit ${inverter.inverter_name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE4E0] text-[#31566E] transition hover:border-[#31566E]/30 hover:bg-[#EEF5F8]"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget(inverter)
                            }
                            aria-label={`Delete ${inverter.inverter_name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F1D8D4] text-[#C54232] transition hover:border-[#C54232]/30 hover:bg-[#FFF3F1]"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[#E8EDEA] lg:hidden">
            {!loading &&
              inverters.map((inverter) => (
                <article
                  key={inverter.id}
                  className="p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF3C4] text-[#8A6500]">
                        <Cpu size={20} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-[#102437]">
                          {inverter.inverter_name}
                        </h3>
                        <p className="truncate text-xs text-[#77847E]">
                          {inverter.company} ·{" "}
                          {inverter.model_number}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={inverter.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAF9] p-3">
                    <MobileDetail
                      label="Capacity"
                      value={`${inverter.capacity_kw} kW`}
                    />
                    <MobileDetail
                      label="Price"
                      value={formatCurrency(inverter.price)}
                    />
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#89958F]">
                        Inventory
                      </p>
                      <StockBadge stock={inverter.stock} />
                    </div>
                    <MobileDetail
                      label="Updated"
                      value={formatDate(
                        inverter.updated_at
                      )}
                    />
                  </div>

                  <div className="mt-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#89958F]">
                      Supported phases
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {inverter.phases?.map((phase) => (
                        <span
                          key={phase}
                          className="rounded-full border border-[#F4B400]/30 bg-[#FFF9E8] px-2.5 py-1 text-xs font-semibold text-[#765800]"
                        >
                          {phase}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openEditModal(inverter)
                      }
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#C9D8DF] text-sm font-semibold text-[#31566E]"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget(inverter)
                      }
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#F0CFC9] text-sm font-semibold text-[#C54232]"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
          </div>

          {loading && (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-[#75827C]">
              <LoaderCircle
                size={30}
                className="animate-spin text-[#F4B400]"
              />
              <p className="text-sm font-medium">
                Loading inverter inventory...
              </p>
            </div>
          )}

          {!loading && inverters.length === 0 && (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF4C7] text-[#8A6500]">
                <Package size={28} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#102437]">
                No inverters found
              </h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-[#74817B]">
                Add a new inverter or reset the active
                filters to see inventory.
              </p>
            </div>
          )}

          {!loading && pagination.total > 0 && (
            <div className="flex flex-col gap-3 border-t border-[#E8EDEA] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3 text-sm text-[#68766F]">
                <span>
                  Page{" "}
                  <strong className="text-[#102437]">
                    {pagination.page}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[#102437]">
                    {Math.max(
                      pagination.totalPages,
                      1
                    )}
                  </strong>
                </span>

                <select
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value));
                    setPage(1);
                  }}
                  className="h-9 rounded-lg border border-[#DCE4E0] bg-white px-2 text-sm outline-none focus:border-[#F4B400]"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() =>
                    setPage((current) =>
                      Math.max(current - 1, 1)
                    )
                  }
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DCE4E0] px-4 text-sm font-semibold text-[#40515C] transition hover:bg-[#F7F9F8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() =>
                    setPage((current) => current + 1)
                  }
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#102F46] px-4 text-sm font-semibold text-white transition hover:bg-[#17415F] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#071621]/70 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingInverter
              ? "Edit inverter"
              : "Add inverter"
          }
        >
          <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-3xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7ECE9] bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B78300]">
                  Solar inventory
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#102437]">
                  {editingInverter
                    ? "Update Inverter"
                    : "Add New Inverter"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F5F3] text-[#58665F] transition hover:bg-[#E8EEEB]"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={submitForm}
              className="p-5 sm:p-6"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  label="Inverter name"
                  required
                >
                  <input
                    value={form.inverter_name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        inverter_name:
                          event.target.value,
                      }))
                    }
                    placeholder="e.g. Adani Solar Inverter"
                    className={formInputClassName}
                  />
                </FormField>

                <FormField
                  label="Model number"
                  required
                >
                  <input
                    value={form.model_number}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        model_number:
                          event.target.value,
                      }))
                    }
                    placeholder="e.g. ASI-5KW"
                    className={formInputClassName}
                  />
                </FormField>

                <FormField label="Company" required>
                  <input
                    value={form.company}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        company: event.target.value,
                      }))
                    }
                    placeholder="e.g. Adani"
                    className={formInputClassName}
                  />
                </FormField>

                <FormField
                  label="Capacity (kW)"
                  required
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.capacity_kw}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          capacity_kw:
                            event.target.value,
                        }))
                      }
                      placeholder="e.g. 5"
                      className={`${formInputClassName} pr-12`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#75827C]">
                      kW
                    </span>
                  </div>
                </FormField>

                <div className="md:col-span-2">
                  <FormField
                    label="Supported phases"
                    required
                    hint="Type any phase and press Enter or comma"
                  >
                    <div className="rounded-xl border border-[#DCE4E0] bg-[#FAFCFB] p-2.5 transition focus-within:border-[#F4B400] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#F4B400]/10">
                      {form.phases.length > 0 && (
                        <div className="mb-2 flex flex-wrap gap-2">
                          {form.phases.map((phase) => (
                            <span
                              key={phase}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1B8] px-3 py-1.5 text-xs font-bold text-[#684E00]"
                            >
                              {phase}
                              <button
                                type="button"
                                onClick={() =>
                                  removePhase(phase)
                                }
                                className="rounded-full p-0.5 transition hover:bg-[#F4B400]/30"
                                aria-label={`Remove ${phase}`}
                              >
                                <X size={13} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          value={phaseDraft}
                          type="number"
                          onChange={(event) =>
                            setPhaseDraft(
                              event.target.value
                            )
                          }
                          onKeyDown={(event) => {
                            if (
                              event.key === "Enter" ||
                              event.key === ","
                            ) {
                              event.preventDefault();
                              addPhase();
                            }
                          }}
                          onBlur={() => {
                            if (phaseDraft.trim()) {
                              addPhase();
                            }
                          }}
                          placeholder="e.g. 1 Phase"
                          className="min-w-0 flex-1 bg-transparent px-1.5 py-1.5 text-sm outline-none placeholder:text-[#9AA59F]"
                        />
                        <button
                          type="button"
                          onMouseDown={(event) =>
                            event.preventDefault()
                          }
                          onClick={addPhase}
                          className="rounded-lg bg-[#102F46] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#17415F]"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </FormField>
                </div>

                <FormField label="Price" required>
                  <div className="relative">
                    <CircleDollarSign
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8781]"
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          price: event.target.value,
                        }))
                      }
                      placeholder="0.00"
                      className={`${formInputClassName} pl-10`}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Available stock"
                  required
                >
                  <div className="relative">
                    <Package
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8781]"
                    />
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          stock: event.target.value,
                        }))
                      }
                      placeholder="0"
                      className={`${formInputClassName} pl-10`}
                    />
                  </div>
                </FormField>

                <FormField label="Status">
                  <div className="grid h-12 grid-cols-2 rounded-xl bg-[#EFF3F1] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          status: 1,
                        }))
                      }
                      className={`rounded-lg text-sm font-bold transition ${
                        form.status === 1
                          ? "bg-white text-[#176536] shadow-sm"
                          : "text-[#718079]"
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          status: 0,
                        }))
                      }
                      className={`rounded-lg text-sm font-bold transition ${
                        form.status === 0
                          ? "bg-white text-[#B23D30] shadow-sm"
                          : "text-[#718079]"
                      }`}
                    >
                      Inactive
                    </button>
                  </div>
                </FormField>

                <div className="md:col-span-2">
                  <FormField
                    label="Description"
                    hint="Optional"
                  >
                    <textarea
                      value={form.description}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          description:
                            event.target.value,
                        }))
                      }
                      rows={4}
                      placeholder="Add inverter details, warranty or technical notes..."
                      className={`${formInputClassName} min-h-28 resize-y py-3`}
                    />
                  </FormField>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#E7ECE9] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="h-11 rounded-xl border border-[#D8E0DC] px-5 text-sm font-bold text-[#526159] transition hover:bg-[#F5F8F6] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#F4B400] px-6 text-sm font-bold text-[#102437] transition hover:bg-[#FFD04A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : editingInverter ? (
                    <Pencil size={17} />
                  ) : (
                    <Plus size={18} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingInverter
                      ? "Update Inverter"
                      : "Create Inverter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#071621]/70 p-4 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-label="Delete inverter confirmation"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0ED] text-[#C54232]">
              <Trash2 size={23} />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#102437]">
              Delete inverter?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#68766F]">
              You are deleting{" "}
              <strong className="text-[#102437]">
                {deleteTarget.inverter_name}
              </strong>{" "}
              ({deleteTarget.model_number}). This action
              cannot be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="h-11 rounded-xl border border-[#D8E0DC] text-sm font-bold text-[#526159] transition hover:bg-[#F5F8F6] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={deleteInverter}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#C54232] text-sm font-bold text-white transition hover:bg-[#AA372B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={16} />
                )}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-4 z-[70] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-xl sm:right-6 ${
            toast.type === "success"
              ? "border-[#BEE4CA] bg-[#F0FFF5] text-[#176536]"
              : "border-[#F1C9C3] bg-[#FFF4F2] text-[#B23D30]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertTriangle size={19} />
          )}
          {toast.message}
        </div>
      )}

    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: "navy" | "yellow" | "green" | "red";
}) {
  const styles = {
    navy: "bg-[#EAF1F5] text-[#1E526F]",
    yellow: "bg-[#FFF3C4] text-[#8A6500]",
    green: "bg-[#EAF8EF] text-[#18703A]",
    red: "bg-[#FFF0ED] text-[#C54232]",
  };

  return (
    <div className="rounded-2xl border border-[#102437]/8 bg-white p-4 shadow-sm sm:p-5">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles[accent]}`}
      >
        {icon}
      </div>
      <p className="mt-4 text-xl font-bold tracking-tight text-[#102437] sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold text-[#7A8781] sm:text-sm">
        {label}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: number }) {
  const active = Number(status) === 1;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
        active
          ? "bg-[#EAF8EF] text-[#18703A]"
          : "bg-[#F1F3F2] text-[#6F7B75]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-[#29A855]" : "bg-[#96A09B]"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function StockBadge({ stock }: { stock: number }) {
  const quantity = Number(stock || 0);

  if (quantity === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF0ED] px-2.5 py-1.5 text-xs font-bold text-[#C54232]">
        <AlertTriangle size={13} />
        Out of stock
      </span>
    );
  }

  if (quantity <= 5) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF7DA] px-2.5 py-1.5 text-xs font-bold text-[#8A6500]">
        <Package size={13} />
        {quantity} · Low
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF8EF] px-2.5 py-1.5 text-xs font-bold text-[#18703A]">
      <Package size={13} />
      {quantity} in stock
    </span>
  );
}

function MobileDetail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#89958F]">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold text-[#102437]">
        {value}
      </p>
    </div>
  );
}

function FormField({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between gap-3 text-sm font-bold text-[#273D4B]">
        <span>
          {label}
          {required && (
            <span className="ml-1 text-[#D54B3D]">
              *
            </span>
          )}
        </span>
        {hint && (
          <span className="text-[11px] font-medium text-[#8A9690]">
            {hint}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}