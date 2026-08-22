"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";
import Userlist from "@/app/component/Admin/User/Userlist";
import UserModal, {
  UserData,
} from "@/app/component/Admin/User/UserModal";

type Filters = {
  search: string;
  role: string;
  status: string;
  verified: string;
  limit: number;
};

const initialFilters: Filters = {
  search: "",
  role: "",
  status: "",
  verified: "",
  limit: 10,
};

export default function UserPage() {
  const [users, setUsers] = useState<UserData[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(
    null
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [selectedUser, setSelectedUser] =
    useState<UserData | null>(null);

  const [filters, setFilters] =
    useState<Filters>(initialFilters);

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchUsers = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);

        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("limit", String(filters.limit));

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (filters.role) {
          params.set("role", filters.role);
        }

        if (filters.status) {
          params.set("status", filters.status);
        }

        if (filters.verified) {
          params.set("verified", filters.verified);
        }

        const response = await baseapi(
          `/api/user?${params.toString()}`,
          {
            method: "GET",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to fetch users"
          );
        }

        const pagination = data.pagination || {};

        setUsers(
          Array.isArray(data.data) ? data.data : []
        );

        setCurrentPage(
          Number(
            pagination.currentPage ||
              pagination.page ||
              page
          )
        );

        setTotalPages(
          Math.max(
            Number(pagination.totalPages || 1),
            1
          )
        );

        setTotalRecords(
          Number(pagination.totalRecords || 0)
        );
      } catch (error) {
        console.error("Fetch users error:", error);

        setUsers([]);
        setTotalPages(1);
        setTotalRecords(0);
      } finally {
        setLoading(false);
      }
    },
    [
      debouncedSearch,
      filters.limit,
      filters.role,
      filters.status,
      filters.verified,
    ]
  );

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage, fetchUsers]);

  const updateFilter = <K extends keyof Filters>(
    key: K,
    value: Filters[K]
  ) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    if (key !== "search") {
      setCurrentPage(1);
    }
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setDebouncedSearch("");
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setModalOpen(true);
  };

  const handleEdit = (user: UserData) => {
    if (user.role === "admin") {
      alert(
        "Admin users cannot be edited from this panel."
      );
      return;
    }

    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  const handleSuccess = async () => {
    handleModalClose();
    await fetchUsers(currentPage);
  };

  const handleDelete = async (id: number) => {
    const userToDelete = users.find(
      (user) => user.id === id
    );

    if (!userToDelete) {
      alert("User not found");
      return;
    }

    if (userToDelete.role === "admin") {
      alert(
        "Admin users cannot be deleted from this panel."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${userToDelete.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await baseapi(
        `/api/user/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to delete user"
        );
      }

      alert(
        data.message || "User deleted successfully"
      );

      const nextPage =
        users.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage;

      if (nextPage !== currentPage) {
        setCurrentPage(nextPage);
      } else {
        await fetchUsers(nextPage);
      }
    } catch (error) {
      console.error("Delete user error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const startRecord =
    totalRecords === 0
      ? 0
      : (currentPage - 1) * filters.limit + 1;

  const endRecord = Math.min(
    currentPage * filters.limit,
    totalRecords
  );

  const hasFilters =
    filters.search !== "" ||
    filters.role !== "" ||
    filters.status !== "" ||
    filters.verified !== "";

  return (
    <div className="space-y-5">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            User Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage, filter and update all users.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.98]"
        >
          <Plus size={18} />
          Create New User
        </button>
      </div>

      <UserModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        initialData={selectedUser}
      />

      {/* Main container */}
      <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm">
        {/* Top filter bar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-[560px]">
            <Search
              size={20}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={filters.search}
              onChange={(event) =>
                updateFilter(
                  "search",
                  event.target.value
                )
              }
              placeholder="Search user by name, email or phone..."
              className="h-13 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />

            {filters.search && (
              <button
                type="button"
                onClick={() =>
                  updateFilter("search", "")
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Right side filters */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filters.status}
              onChange={(event) =>
                updateFilter(
                  "status",
                  event.target.value
                )
              }
              className="h-13 min-w-32 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setAdvancedOpen(
                  (previous) => !previous
                )
              }
              className={`inline-flex h-13 items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-semibold transition ${
                advancedOpen
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <SlidersHorizontal size={18} />
              Advanced Filters
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={!hasFilters}
              className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCcw size={18} />
              Reset
            </button>
          </div>
        </div>

        {/* Advanced filters */}
        {advancedOpen && (
          <div className="border-b border-slate-100 bg-slate-50/60 p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                  Role
                </label>

                <select
                  value={filters.role}
                  onChange={(event) =>
                    updateFilter(
                      "role",
                      event.target.value
                    )
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                >
                  <option value="">All Roles</option>
                  <option value="emitr">Emitra</option>
                  <option value="vendor">Vendor</option>
                  <option value="guest">Guest</option>
                  <option value="user">User</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                  Verification
                </label>

                <select
                  value={filters.verified}
                  onChange={(event) =>
                    updateFilter(
                      "verified",
                      event.target.value
                    )
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                >
                  <option value="">
                    All Verification
                  </option>
                  <option value="verified">
                    Verified
                  </option>
                  <option value="not_verified">
                    Not Verified
                  </option>
                  <option value="pending">
                    Pending
                  </option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <RefreshCcw size={17} />
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* User table */}
        <div className="min-h-80">
          {loading ? (
            <div className="flex min-h-80 items-center justify-center">
              <div className="flex items-center gap-3 text-slate-500">
                <Loader2
                  size={23}
                  className="animate-spin"
                />
                Loading users...
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">
              <div className="mb-3 rounded-full bg-slate-100 p-4">
                <Search
                  size={28}
                  className="text-slate-400"
                />
              </div>

              <h3 className="font-semibold text-slate-800">
                No users found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing or resetting your filters.
              </p>
            </div>
          ) : (
            <Userlist
              data={users}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </div>

        {/* Bottom pagination bar */}
        <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm text-slate-700">
              Showing{" "}
              <span className="font-semibold">
                {startRecord}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {endRecord}
              </span>{" "}
              of{" "}
              <span className="font-semibold">
                {totalRecords}
              </span>
            </p>

            <select
              value={filters.limit}
              onChange={(event) =>
                updateFilter(
                  "limit",
                  Number(event.target.value)
                )
              }
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400"
            >
              <option value={10}>Show 10</option>
              <option value={20}>Show 20</option>
              <option value={50}>Show 50</option>
              <option value={100}>Show 100</option>
            </select>
          </div>

          <div className="inline-flex w-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.max(previous - 1, 1)
                )
              }
              disabled={
                currentPage <= 1 || loading
              }
              className="flex h-11 w-11 items-center justify-center border-r border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="flex min-w-32 items-center justify-center px-5 text-sm font-semibold text-slate-800">
              Page {currentPage} of {totalPages}
            </div>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((previous) =>
                  Math.min(
                    previous + 1,
                    totalPages
                  )
                )
              }
              disabled={
                currentPage >= totalPages || loading
              }
              className="flex h-11 w-11 items-center justify-center border-l border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}