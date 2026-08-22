"use client";

import React, { useEffect, useState } from "react";
import { BASE_URL } from "@/app/constants/api";
import { Delete, Eye, Trash } from "lucide-react";
interface SolarQuery {
    id: number;
    name: string;
    mobile: string;
    email: string | null;
    city: string | null;
    description: string | null;
    status: number;
    created_at: string;
    updated_at: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}


export default function Page() {
    const [queries, setQueries] = useState<SolarQuery[]>([]);
    const [selectedQuery, setSelectedQuery] =
        useState<SolarQuery | null>(null);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
    });

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchQueries = async (
        page = pagination.page,
        searchValue = search
    ) => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(page),
                limit: String(pagination.limit),
                search: searchValue,
            });

            const response = await fetch(
                `${BASE_URL}/api/solarQuery?${params.toString()}`
            );

            const contentType =
                response.headers.get("content-type") || "";

            let result: any;

            if (contentType.includes("application/json")) {
                result = await response.json();
            } else {
                throw new Error(
                    `Invalid server response (${response.status})`
                );
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to fetch queries"
                );
            }

            setQueries(result.data || []);
            setPagination(result.pagination);
        } catch (err) {
            console.error("Fetch Queries Error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load queries"
            );

            setQueries([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQueries(1, "");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Search with debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchQueries(1, search);
        }, 500);

        return () => clearTimeout(timer);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const handlePageChange = (page: number) => {
        if (page < 1 || page > pagination.totalPages) return;

        fetchQueries(page, search);
    };

    const handleLimitChange = (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
        const newLimit = Number(e.target.value);

        setPagination((prev) => ({
            ...prev,
            limit: newLimit,
            page: 1,
        }));

        setTimeout(() => {
            fetchQueries(1, search);
        }, 0);
    };
    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this query?"
        );

        if (!confirmed) return;

        try {
            setError("");

            const response = await fetch(
                `${BASE_URL}/api/solarQuery/${id}`,
                {
                    method: "DELETE",
                }
            );

            const contentType =
                response.headers.get("content-type") || "";

            let result: any;

            if (contentType.includes("application/json")) {
                result = await response.json();
            } else {
                throw new Error(
                    `Invalid server response (${response.status})`
                );
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to delete query"
                );
            }

            // Close view modal if deleted query was open
            if (selectedQuery?.id === id) {
                setSelectedQuery(null);
            }

            // Reload current page
            fetchQueries(pagination.page, search);

        } catch (err) {
            console.error("Delete Query Error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to delete query"
            );
        }
    };
    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                    Solar Queries
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage customer solar queries and requirements
                </p>
            </div>

            {/* Main Card */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                {/* Toolbar */}
                <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
                    {/* Search */}
                    <div className="relative w-full md:max-w-md">
                        <svg
                            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                            />
                        </svg>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search name, mobile, email, city, description..."
                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Total */}
                    <div className="text-sm text-gray-500">
                        Total Queries:{" "}
                        <span className="font-semibold text-gray-900">
                            {pagination.total}
                        </span>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="mx-5 mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-5 py-4">
                                    #
                                </th>

                                <th className="px-5 py-4">
                                    Customer
                                </th>

                                <th className="px-5 py-4">
                                    Mobile
                                </th>

                                <th className="px-5 py-4">
                                    Email
                                </th>

                                <th className="px-5 py-4">
                                    City
                                </th>

                                <th className="px-5 py-4">
                                    Description
                                </th>

                                <th className="px-5 py-4">
                                    Date
                                </th>
                                <th className="px-5 py-4">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="px-5 py-12 text-center text-gray-500"
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-[#0b3c68]" />
                                            Loading queries...
                                        </div>
                                    </td>
                                </tr>
                            ) : queries.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="px-5 py-12 text-center text-gray-500"
                                    >
                                        {search
                                            ? "No queries found for your search."
                                            : "No solar queries found."}
                                    </td>
                                </tr>
                            ) : (
                                queries.map((query, index) => (
                                    <tr
                                        key={query.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4 font-medium text-gray-600">
                                            {(pagination.page - 1) *
                                                pagination.limit +
                                                index +
                                                1}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="font-semibold text-gray-900">
                                                {query.name}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {query.mobile}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {query.email || "-"}
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {query.city || "-"}
                                        </td>

                                        <td className="max-w-[300px] px-5 py-4">
                                            <p
                                                className="truncate text-gray-600"
                                                title={
                                                    query.description ||
                                                    ""
                                                }
                                            >
                                                {query.description ||
                                                    "-"}
                                            </p>
                                        </td>


                                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                                            {new Date(
                                                query.created_at
                                            ).toLocaleDateString(
                                                "en-IN"
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                {/* View */}
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedQuery(query)}
                                                    title="View Query"
                                                    aria-label="View Query"
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0b3c68]/20 bg-[#0b3c68]/5 text-[#0b3c68] transition-all duration-200 hover:bg-[#0b3c68] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#0b3c68]/30"
                                                >
                                                    <Eye size={16} strokeWidth={2} />
                                                </button>

                                                {/* Delete */}
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(query.id)}
                                                    title="Delete Query"
                                                    aria-label="Delete Query"
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-all duration-200 hover:border-red-600 hover:bg-red-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-red-200"
                                                >
                                                    <Trash size={16} strokeWidth={2} />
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
                {!loading &&
                    pagination.totalPages > 0 && (
                        <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            {/* Showing */}
                            <div className="text-sm text-gray-500">
                                Showing{" "}
                                <span className="font-medium text-gray-900">
                                    {pagination.total === 0
                                        ? 0
                                        : (pagination.page - 1) *
                                        pagination.limit +
                                        1}
                                </span>{" "}
                                to{" "}
                                <span className="font-medium text-gray-900">
                                    {Math.min(
                                        pagination.page *
                                        pagination.limit,
                                        pagination.total
                                    )}
                                </span>{" "}
                                of{" "}
                                <span className="font-medium text-gray-900">
                                    {pagination.total}
                                </span>
                            </div>

                            {/* Controls */}
                            <div className="flex items-center gap-2">
                                <select
                                    value={pagination.limit}
                                    onChange={handleLimitChange}
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#0b3c68]"
                                >
                                    <option value={10}>
                                        10
                                    </option>
                                    <option value={20}>
                                        20
                                    </option>
                                    <option value={50}>
                                        50
                                    </option>
                                    <option value={100}>
                                        100
                                    </option>
                                </select>

                                <button
                                    type="button"
                                    disabled={
                                        !pagination.hasPreviousPage
                                    }
                                    onClick={() =>
                                        handlePageChange(
                                            pagination.page - 1
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <span className="px-2 text-sm text-gray-600">
                                    Page{" "}
                                    <span className="font-semibold text-gray-900">
                                        {pagination.page}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-semibold text-gray-900">
                                        {pagination.totalPages}
                                    </span>
                                </span>

                                <button
                                    type="button"
                                    disabled={
                                        !pagination.hasNextPage
                                    }
                                    onClick={() =>
                                        handlePageChange(
                                            pagination.page + 1
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                {selectedQuery && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) {
                                setSelectedQuery(null);
                            }
                        }}
                    >
                        <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Solar Query Details
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Query #{selectedQuery.id}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedQuery(null)}
                                    className="flex h-9 w-9 items-center justify-center rounded-full text-2xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                                >
                                    ×
                                </button>
                            </div>

                            {/* Content */}
                            <div className="max-h-[70vh] overflow-y-auto p-6">

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                    {/* Name */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Name
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {selectedQuery.name || "-"}
                                        </p>
                                    </div>

                                    {/* Mobile */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Mobile
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {selectedQuery.mobile || "-"}
                                        </p>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Email
                                        </p>

                                        <p className="mt-1 text-sm text-gray-700">
                                            {selectedQuery.email || "-"}
                                        </p>
                                    </div>

                                    {/* City */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            City / Location
                                        </p>

                                        <p className="mt-1 text-sm text-gray-700">
                                            {selectedQuery.city || "-"}
                                        </p>
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Status
                                        </p>

                                        <div className="mt-1">
                                            {selectedQuery.status === 1 ? (
                                                <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Date */}
                                    <div>
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Submitted On
                                        </p>

                                        <p className="mt-1 text-sm text-gray-700">
                                            {new Date(
                                                selectedQuery.created_at
                                            ).toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                    {/* Description */}
                                    <div className="sm:col-span-2">
                                        <p className="text-xs font-medium uppercase text-gray-400">
                                            Query Description
                                        </p>

                                        <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
                                            <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                                                {selectedQuery.description || "-"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-end border-t border-gray-200 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedQuery(null)}
                                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}