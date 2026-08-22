"use client";

import { useEffect, useState } from "react";
import { BASE_URL } from "@/app/constants/api";
type Discount = {
    id: number;
    name: string;
    code: string | null;
    discount_type: "flat" | "percentage";
    discount_value: number;
    min_order_amount: number;
    max_discount_amount: number | null;
    description: string | null;
    status: number;
    created_at: string;
    updated_at: string;
};

type DiscountForm = {
    name: string;
    code: string;
    discount_type: "flat" | "percentage";
    discount_value: string;
    min_order_amount: string;
    max_discount_amount: string;
    description: string;
    status: number;
};

const initialForm: DiscountForm = {
    name: "",
    code: "",
    discount_type: "flat",
    discount_value: "",
    min_order_amount: "0",
    max_discount_amount: "",
    description: "",
    status: 1,
};

export default function DiscountPage() {
    const [discounts, setDiscounts] = useState<Discount[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const [selectedDiscount, setSelectedDiscount] =
        useState<Discount | null>(null);

    const [form, setForm] = useState<DiscountForm>(initialForm);

    const [error, setError] = useState("");

    // --------------------------------------------------
    // FETCH DISCOUNTS
    // --------------------------------------------------

    const fetchDiscounts = async () => {
        try {
            setLoading(true);

            const params = new URLSearchParams({
                page: String(page),
                limit: String(limit),
            });

            if (search.trim()) {
                params.append("search", search.trim());
            }

            if (statusFilter !== "") {
                params.append("status", statusFilter);
            }

            const response = await fetch(
                `${BASE_URL}/api/discounts?${params.toString()}`,
                {
                    cache: "no-store",
                },
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to fetch discounts",
                );
            }

            setDiscounts(result.data || []);

            setTotal(result.pagination?.total || 0);

            setTotalPages(
                result.pagination?.totalPages || 1,
            );
        } catch (error: any) {
            console.error("Fetch discounts error:", error);
            setError(
                error.message || "Unable to fetch discounts",
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiscounts();
    }, [page, statusFilter]);

    // --------------------------------------------------
    // SEARCH
    // --------------------------------------------------

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchDiscounts();
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // --------------------------------------------------
    // OPEN CREATE MODAL
    // --------------------------------------------------

    const openCreateModal = () => {
        setSelectedDiscount(null);
        setForm(initialForm);
        setError("");
        setModalOpen(true);
    };

    // --------------------------------------------------
    // OPEN EDIT MODAL
    // --------------------------------------------------

    const openEditModal = (discount: Discount) => {
        setSelectedDiscount(discount);

        setForm({
            name: discount.name || "",
            code: discount.code || "",
            discount_type: discount.discount_type,
            discount_value: String(
                discount.discount_value ?? "",
            ),
            min_order_amount: String(
                discount.min_order_amount ?? 0,
            ),
            max_discount_amount:
                discount.max_discount_amount === null
                    ? ""
                    : String(discount.max_discount_amount),
            description: discount.description || "",
            status: discount.status ? 1 : 0,
        });

        setError("");
        setModalOpen(true);
    };

    // --------------------------------------------------
    // FORM CHANGE
    // --------------------------------------------------

    const updateForm = (
        field: keyof DiscountForm,
        value: string | number,
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // --------------------------------------------------
    // CREATE / UPDATE
    // --------------------------------------------------

    const handleSubmit = async () => {
        try {
            setError("");

            if (!form.name.trim()) {
                setError("Discount name is required");
                return;
            }

            if (
                !form.discount_value ||
                Number(form.discount_value) <= 0
            ) {
                setError(
                    "Discount value must be greater than 0",
                );
                return;
            }

            if (
                form.discount_type === "percentage" &&
                Number(form.discount_value) > 100
            ) {
                setError(
                    "Percentage discount cannot exceed 100%",
                );
                return;
            }

            setSaving(true);

            const payload = {
                name: form.name.trim(),
                code: form.code.trim().toUpperCase() || null,
                discount_type: form.discount_type,
                discount_value: Number(form.discount_value),
                min_order_amount:
                    Number(form.min_order_amount) || 0,
                max_discount_amount:
                    form.max_discount_amount === ""
                        ? null
                        : Number(form.max_discount_amount),
                description:
                    form.description.trim() || null,
                status: Number(form.status),
            };

            const isEdit = Boolean(selectedDiscount);

            const url = isEdit
                ? `${BASE_URL}/api/discounts/${selectedDiscount!.id}`
                : `${BASE_URL}/api/discounts`;

            const response = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                    `Unable to ${isEdit ? "update" : "create"
                    } discount`,
                );
            }

            setModalOpen(false);
            setSelectedDiscount(null);
            setForm(initialForm);

            await fetchDiscounts();
        } catch (error: any) {
            console.error("Save discount error:", error);

            setError(
                error.message || "Unable to save discount",
            );
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // DELETE
    // --------------------------------------------------

    const handleDelete = async () => {
        if (!selectedDiscount) return;

        try {
            setDeleting(selectedDiscount.id);

            const response = await fetch(
                `${BASE_URL}/api/discounts/${selectedDiscount.id}`,
                {
                    method: "DELETE",
                },
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to delete discount",
                );
            }

            setDeleteModalOpen(false);
            setSelectedDiscount(null);

            await fetchDiscounts();
        } catch (error: any) {
            console.error("Delete discount error:", error);

            setError(
                error.message || "Unable to delete discount",
            );
        } finally {
            setDeleting(null);
        }
    };

    // --------------------------------------------------
    // TOGGLE STATUS
    // --------------------------------------------------

    const toggleStatus = async (discount: Discount) => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/discounts/${discount.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: discount.status ? 0 : 1,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                    "Unable to update discount status",
                );
            }

            await fetchDiscounts();
        } catch (error: any) {
            console.error(
                "Toggle discount status error:",
                error,
            );

            setError(
                error.message ||
                "Unable to update discount status",
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50  ">
            {/* PAGE HEADER */}
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Discounts
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage discount offers and promotional codes
                    </p>
                </div>

                <button
                    onClick={openCreateModal}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                    + Add Discount
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    <span>{error}</span>

                    <button
                        onClick={() => setError("")}
                        className="text-lg"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* FILTER CARD */}
            <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_200px]">
                    {/* SEARCH */}
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            🔍
                        </span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search discount name, code..."
                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* STATUS */}
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="">All Status</option>
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                    </select>
                </div>
            </div>

            {/* TABLE */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] text-left">
                        <thead className="border-b bg-gray-50">
                            <tr>
                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Discount
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Code
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Type
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Value
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Min Order
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                                    Status
                                </th>

                                <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-gray-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-12 text-center text-sm text-gray-500"
                                    >
                                        Loading discounts...
                                    </td>
                                </tr>
                            ) : discounts.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-12 text-center"
                                    >
                                        <div className="text-3xl">
                                            %
                                        </div>

                                        <p className="mt-2 text-sm font-medium text-gray-700">
                                            No discounts found
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Create your first discount offer.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                discounts.map((discount) => (
                                    <tr
                                        key={discount.id}
                                        className="hover:bg-gray-50"
                                    >
                                        {/* DISCOUNT */}
                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {discount.name}
                                                </p>

                                                {discount.description && (
                                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                                        {discount.description}
                                                    </p>
                                                )}
                                            </div>
                                        </td>

                                        {/* CODE */}
                                        <td className="px-5 py-4">
                                            {discount.code ? (
                                                <span className="rounded-md bg-gray-100 px-2.5 py-1 font-mono text-xs font-medium text-gray-700">
                                                    {discount.code}
                                                </span>
                                            ) : (
                                                <span className="text-sm text-gray-400">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                        {/* TYPE */}
                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium capitalize text-blue-600">
                                                {discount.discount_type}
                                            </span>
                                        </td>

                                        {/* VALUE */}
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-gray-900">
                                                {discount.discount_type ===
                                                    "percentage"
                                                    ? `${discount.discount_value}%`
                                                    : `₹${Number(
                                                        discount.discount_value,
                                                    ).toLocaleString("en-IN")}`}
                                            </span>
                                        </td>

                                        {/* MIN ORDER */}
                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            ₹
                                            {Number(
                                                discount.min_order_amount || 0,
                                            ).toLocaleString("en-IN")}
                                        </td>

                                        {/* STATUS */}
                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() =>
                                                    toggleStatus(discount)
                                                }
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${discount.status
                                                        ? "bg-green-50 text-green-600"
                                                        : "bg-gray-100 text-gray-500"
                                                    }`}
                                            >
                                                {discount.status
                                                    ? "Active"
                                                    : "Inactive"}
                                            </button>
                                        </td>

                                        {/* ACTIONS */}
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() =>
                                                        openEditModal(discount)
                                                    }
                                                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        setSelectedDiscount(
                                                            discount,
                                                        );
                                                        setDeleteModalOpen(true);
                                                    }}
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                                >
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

                {/* PAGINATION */}
                {!loading && discounts.length > 0 && (
                    <div className="flex items-center justify-between border-t px-5 py-4">
                        <p className="text-sm text-gray-500">
                            Total:{" "}
                            <span className="font-medium text-gray-700">
                                {total}
                            </span>
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((prev) => prev - 1)
                                }
                                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="px-3 text-sm text-gray-600">
                                {page} / {totalPages}
                            </span>

                            <button
                                disabled={page >= totalPages}
                                onClick={() =>
                                    setPage((prev) => prev + 1)
                                }
                                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* CREATE / UPDATE MODAL */}
            {modalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setModalOpen(false)}
                >
                    <div
                        className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
                        onClick={(e) =>
                            e.stopPropagation()
                        }
                    >
                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between border-b px-6 py-5">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {selectedDiscount
                                        ? "Update Discount"
                                        : "Create Discount"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Manage discount configuration
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setModalOpen(false)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 hover:bg-gray-100"
                            >
                                ×
                            </button>
                        </div>

                        {/* MODAL BODY */}
                        <div className="max-h-[70vh] overflow-y-auto px-6 py-6">
                            <div className="space-y-5">
                                {/* NAME + CODE */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Discount Name *
                                        </label>

                                        <input
                                            value={form.name}
                                            onChange={(e) =>
                                                updateForm(
                                                    "name",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Solar Festival"
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-3 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Discount Code
                                        </label>

                                        <input
                                            value={form.code}
                                            onChange={(e) =>
                                                updateForm(
                                                    "code",
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            placeholder="SOLAR500"
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-3 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                                    </div>
                                </div>

                                {/* TYPE + VALUE */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Discount Type
                                        </label>

                                        <select
                                            value={form.discount_type}
                                            onChange={(e) =>
                                                updateForm(
                                                    "discount_type",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-3 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        >
                                            <option value="flat">
                                                Flat Amount
                                            </option>

                                            <option value="percentage">
                                                Percentage
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Discount Value *
                                        </label>

                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                value={form.discount_value}
                                                onChange={(e) =>
                                                    updateForm(
                                                        "discount_value",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={
                                                    form.discount_type ===
                                                        "percentage"
                                                        ? "10"
                                                        : "500"
                                                }
                                                className="w-full rounded-lg border border-gray-300 py-2.5 pl-3 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />

                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                                                {form.discount_type ===
                                                    "percentage"
                                                    ? "%"
                                                    : "₹"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* MIN + MAX */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Minimum Order Amount
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            value={
                                                form.min_order_amount
                                            }
                                            onChange={(e) =>
                                                updateForm(
                                                    "min_order_amount",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="0"
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Maximum Discount
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            value={
                                                form.max_discount_amount
                                            }
                                            onChange={(e) =>
                                                updateForm(
                                                    "max_discount_amount",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Optional"
                                            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>
                                </div>

                                {/* DESCRIPTION */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Description
                                    </label>

                                    <textarea
                                        rows={3}
                                        value={form.description}
                                        onChange={(e) =>
                                            updateForm(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Discount description..."
                                        className="w-full rounded-lg border border-gray-300 py-2.5 pl-3 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* STATUS */}
                                <div className="flex items-center justify-between rounded-xl border bg-gray-50 px-4 py-3">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">
                                            Status
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            Enable or disable this discount
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateForm(
                                                "status",
                                                form.status ? 0 : 1,
                                            )
                                        }
                                        className={`relative h-6 w-11 rounded-full ${form.status
                                                ? "bg-green-500"
                                                : "bg-gray-300"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${form.status
                                                    ? "left-6"
                                                    : "left-1"
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* FOOTER */}
                        <div className="flex justify-end gap-3 border-t bg-gray-50 px-6 py-4">
                            <button
                                onClick={() =>
                                    setModalOpen(false)
                                }
                                disabled={saving}
                                className="rounded-lg border px-5 py-2.5 text-sm font-medium hover:bg-white"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving..."
                                    : selectedDiscount
                                        ? "Update Discount"
                                        : "Create Discount"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE MODAL */}
            {deleteModalOpen &&
                selectedDiscount && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
                        onClick={() =>
                            setDeleteModalOpen(false)
                        }
                    >
                        <div
                            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                            onClick={(e) =>
                                e.stopPropagation()
                            }
                        >
                            <h2 className="text-lg font-semibold text-gray-900">
                                Delete Discount?
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Are you sure you want to delete{" "}
                                <span className="font-medium text-gray-700">
                                    {selectedDiscount.name}
                                </span>
                                ? This action cannot be undone.
                            </p>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    onClick={() =>
                                        setDeleteModalOpen(false)
                                    }
                                    className="rounded-lg border px-4 py-2.5 text-sm font-medium"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleDelete}
                                    disabled={
                                        deleting === selectedDiscount.id
                                    }
                                    className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {deleting ===
                                        selectedDiscount.id
                                        ? "Deleting..."
                                        : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );
}