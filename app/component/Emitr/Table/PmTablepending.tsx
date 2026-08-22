"use client";

import React, { useEffect, useState } from "react";
import SolarQuotation from "@/app/component/SolarQuotation";
import {
    Building2,
    Clock3,
    ExternalLink,
    Eye,
    FileText,
    Home,
    Landmark,
    MapPin,
    ShieldCheck,
    Sun,
    User,
    X,
    Zap,
    Send,
    Trash2,
    Cross,
    Pencil,
} from "lucide-react";

export type PmItem = {
    id: string | number;
    user_id?: string | number;

    // E-Mitra user who created/submitted this application
    user_name?: string;
    user_email?: string;
    user_phone?: string;
    user_emitra_owner_name?: string;
    user_emitra_kiosk_code?: string;
    user_emitra_kiosk_name?: string;
    user_emitra_district?: string;
    user_emitra_tehsil?: string;
    user_emitra_city?: string;
    user_verified?: "not_verified" | "verified" | "rejected" | string;
    user_status?: "pending" | "active" | "disabled" | string;
    user_role?: string;

    emitra_user?: {
        id: string | number;
        name?: string;
        email?: string;
        phone?: string;
        owner_name?: string;
        kiosk_code?: string;
        kiosk_name?: string;
        district?: string;
        tehsil?: string;
        city?: string;
        verified?: string;
        status?: string;
    } | null;

    status: string;

    // Applicant Details
    applicant_name?: string;
    father_name?: string;
    mobile?: string;
    email?: string;
    property_type?: string;

    // Address Details
    state?: string;
    district?: string;
    tehsil?: string;
    village?: string;
    pincode?: string;

    // Electricity Details
    consumer_number?: string | number;
    electricity_board?: string;
    sanctioned_load?: string | number;
    monthly_consumption?: string | number;

    // Aadhaar Details
    aadhaar_number?: string;

    // Solar Details
    rooftop_area?: string | number;
    solar_capacity_kw?: string | number;
    solar_plan_id?: string | number;
    solar_plan_capacity_watt?: string | number;
    solar_plan_panel_type?: string;
    solar_plan_company?: string;
    solar_plan_price?: string | number;
    solar_plan_emitr_commission?: string | number;
    solar_plan_status?: boolean | number | string;
    solar_plan_description?: string | null;
    solar_plan_created_at?: string;
    solar_plan_updated_at?: string;

    // Selected Inverter
    inverter_id?: string | number;
    inverter_phase?: string;
    inverter_name?: string;
    inverter_model_number?: string;
    inverter_company?: string;
    inverter_capacity_kw?: string | number;
    inverter_available_phases?: string[] | string;
    inverter_status?: boolean | number | string;

    // Stored quotation snapshot
    panel_capacity_watt?: string | number;
    required_panels?: string | number;
    per_panel_price?: string | number;
    solar_panels_total?: string | number;
    inverter_price?: string | number;
    total_plan_price?: string | number;
    quotation_number?: string;
    quotation_date?: string;

    // Bank Details
    bank_name?: string;
    account_number?: string;
    ifsc_code?: string;

    // Vendor and Installation
    vendor_id?: string | number;
    net_meter_number?: string;

    // Loan
    loan_required?: boolean | number | string;

    // Documents
    applicant_photo_file?: string;
    applicant_pan_file?: string;
    applicant_income_file?: string;
    aadhaar_file?: string;
    electricity_bill_file?: string;
    property_proof_file?: string;
    cancelled_cheque_file?: string;
    commissioning_certificate_file?: string;
    site_photo_post_installation_file?: string;
    aggrement_file?: string


    // Other
    remarks?: string;
    otp_verified?: boolean | number | string;
    created_at?: string;
    updated_at?: string;
};

interface PmTablePendingProps {
    data: PmItem[];
    onDelete?: (item: PmItem) => void;
    onSubmit?: (item: PmItem) => void;
    onReject?: (item: PmItem) => void;
    onEdit?: (item: PmItem) => void;

}

const getDisplayValue = (
    value: string | number | boolean | null | undefined,
) => {
    if (value === null || value === undefined || value === "") {
        return "Not provided";
    }

    return String(value);
};

const getBooleanValue = (
    value: boolean | number | string | null | undefined,
) => {
    return (
        value === true ||
        value === 1 ||
        value === "1" ||
        String(value).toLowerCase() === "true" ||
        String(value).toLowerCase() === "yes"
    );
};
const canEditApplication = (item: PmItem) => {
    const status = item.status?.trim().toLowerCase() || "pending";
    return status === "pending" || status === "under review";
};
const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const formatCurrency = (value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === "") {
        return "Not provided";
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return String(value);
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount);
};

const getStatusClasses = (status?: string) => {
    switch (status) {
        case "Submitted":
            return "border-blue-200 bg-blue-50 text-blue-700";

        case "Feasibility Approved":
            return "border-cyan-200 bg-cyan-50 text-cyan-700";

        case "Vendor Assigned":
            return "border-violet-200 bg-violet-50 text-violet-700";

        case "Installed":
            return "border-indigo-200 bg-indigo-50 text-indigo-700";

        case "Net Metered":
            return "border-teal-200 bg-teal-50 text-teal-700";

        case "Commissioned":
            return "border-emerald-200 bg-emerald-50 text-emerald-700";

        case "Subsidy Released":
            return "border-green-200 bg-green-50 text-green-700";

        case "Rejected":
            return "border-red-200 bg-red-50 text-red-700";

        case "Pending":
        default:
            return "border-orange-200 bg-orange-50 text-orange-700";
    }
};

function StatusBadge({ status }: { status?: string }) {
    const displayStatus = status?.trim() || "Pending";

    return (
        <span
            className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                status,
            )}`}
            title={displayStatus}
        >
            <Clock3 size={14} className="shrink-0" />
            <span className="truncate">{displayStatus}</span>
        </span>
    );
}

function BooleanBadge({
    value,
    trueText = "Yes",
    falseText = "No",
}: {
    value: boolean | number | string | null | undefined;
    trueText?: string;
    falseText?: string;
}) {
    const isTrue = getBooleanValue(value);

    return (
        <span
            className={`inline-flex max-w-full whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${isTrue
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-600"
                }`}
        >
            {isTrue ? trueText : falseText}
        </span>
    );
}

function SingleLineText({
    value,
    className = "",
    fallback = "Not provided",
}: {
    value: string | number | null | undefined;
    className?: string;
    fallback?: string;
}) {
    const rawValue = value === null || value === undefined ? "" : String(value);
    const text = rawValue.trim() || fallback;

    return (
        <span
            className={`block max-w-full truncate ${className}`}
            title={text}
            aria-label={text}
        >
            {text}
        </span>
    );
}

function CompactField({
    label,
    value,
    className = "",
}: {
    label: string;
    value: string | number | null | undefined;
    className?: string;
}) {
    return (
        <div className={`min-w-0 ${className}`}>
            <p className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {label}
            </p>
            <SingleLineText
                value={value}
                className="mt-0.5 text-sm font-medium text-slate-700"
            />
        </div>
    );
}

function DetailItem({
    label,
    value,
    fullWidth = false,
}: {
    label: string;
    value: React.ReactNode;
    fullWidth?: boolean;
}) {
    const primitiveValue =
        typeof value === "string" || typeof value === "number"
            ? String(value)
            : null;

    return (
        <div
            className={`min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 p-3 ${fullWidth ? "md:col-span-2 xl:col-span-3" : ""
                }`}
        >
            <p className="mb-1 truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
                {label}
            </p>

            {primitiveValue !== null ? (
                <SingleLineText
                    value={primitiveValue}
                    className="text-sm font-medium text-slate-800"
                />
            ) : (
                <div className="min-w-0 max-w-full overflow-hidden text-sm font-medium text-slate-800">
                    {value || "Not provided"}
                </div>
            )}
        </div>
    );
}

function DetailSection({
    title,
    description,
    icon,
    children,
}: {
    title: string;
    description?: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-start gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-white">
                    {icon}
                </div>

                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900" title={title}>
                        {title}
                    </h3>

                    {description && (
                        <p
                            className="mt-0.5 truncate text-xs text-slate-500"
                            title={description}
                        >
                            {description}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-3 sm:p-5">
                {children}
            </div>
        </section>
    );
}

function DocumentCard({ title, fileUrl }: { title: string; fileUrl?: string }) {
    const hasFile = Boolean(fileUrl?.trim());

    return (
        <div className="flex min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex min-w-0 items-start gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${hasFile
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-200 text-slate-500"
                        }`}
                >
                    <FileText size={19} />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="truncate text-sm font-semibold text-slate-800"
                        title={title}
                    >
                        {title}
                    </p>

                    <p
                        className={`mt-1 text-xs font-medium ${hasFile ? "text-emerald-600" : "text-slate-500"
                            }`}
                    >
                        {hasFile ? "Document uploaded" : "Not uploaded"}
                    </p>
                </div>
            </div>

            {hasFile ? (
                <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                    <Eye size={12} />
                    View Document
                    <ExternalLink size={14} />
                </a>
            ) : (
                <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-lg bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-500"
                >
                    Not Available
                </button>
            )}
        </div>
    );
}

function ApplicationDetailsModal({
    item,
    onClose,
}: {
    item: PmItem;
    onClose: () => void;
}) {
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    const quotationApplicant = {
        applicant_name: item.applicant_name || "",
        father_name: item.father_name || "",
        mobile: item.mobile || "",
        email: item.email || "",
        property_type: item.property_type || "",
        state: item.state || "",
        district: item.district || "",
        tehsil: item.tehsil || "",
        village: item.village || "",
        pincode: item.pincode || "",
        consumer_number: String(item.consumer_number || ""),
        electricity_board: item.electricity_board || "",
        sanctioned_load: String(item.sanctioned_load || ""),
        rooftop_area: String(item.rooftop_area || ""),
        startdate: String(item.created_at || ""),
    };

    const quotationPlan = item.solar_plan_id
        ? {
            id: Number(item.solar_plan_id),
            panel_type: item.solar_plan_panel_type || "Solar Panel",
            capacity_watt: Number(
                item.panel_capacity_watt ??
                item.solar_plan_capacity_watt ??
                0,
            ),
            company: item.solar_plan_company || "Approved Make",
            // New quotation component uses snapshot fields below.
            // price remains the final amount for backward compatibility.
            price: Number(
                item.total_plan_price ??
                item.solar_plan_price ??
                0,
            ),
            description: item.solar_plan_description || null,
            per_panel_price: Number(
                item.per_panel_price ??
                item.solar_plan_price ??
                0,
            ),
            required_panels: Number(item.required_panels || 0),
            solar_panels_price: Number(item.solar_panels_total || 0),
            inverter_price: Number(item.inverter_price || 0),
            total_plan_price: Number(
                item.total_plan_price || 0,
            ),
            inverter: item.inverter_id
                ? {
                    id: Number(item.inverter_id),
                    inverter_name:
                        item.inverter_name || "Solar Inverter",
                    model_number:
                        item.inverter_model_number || "—",
                    company:
                        item.inverter_company || "Approved Make",
                    capacity_kw: Number(
                        item.inverter_capacity_kw ??
                        item.solar_capacity_kw ??
                        0,
                    ),
                    phases: item.inverter_available_phases || [
                        item.inverter_phase || "",
                    ],
                    price: Number(item.inverter_price || 0),
                }
                : null,
        }
        : null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pm-application-modal-title"
                className="flex max-h-[96dvh] min-h-0 w-full min-w-0 max-w-7xl flex-col overflow-hidden rounded-2xl bg-slate-100 shadow-2xl"
            >
                {/* Modal header */}
                <div className="shrink-0 bg-blue-950 px-4 py-4 text-white sm:px-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 sm:flex">
                                <Sun size={25} />
                            </div>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="pm-application-modal-title"
                                        className="truncate text-lg font-bold sm:text-xl"
                                    >
                                        PM Surya Ghar Application
                                    </h2>

                                    <span
                                        className="max-w-full truncate rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-blue-100"
                                        title={`Application ID: #${item.id}`}
                                    >
                                        Application ID: #{item.id}
                                    </span>
                                </div>

                                <p className="mt-1 truncate text-sm text-blue-200">
                                    Complete applicant and solar installation information
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                            aria-label="Close application details"
                        >
                            <X size={21} />
                        </button>
                    </div>
                </div>

                {/* Applicant summary */}
                <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
                    <div className="flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-800">
                                {item.applicant_name?.charAt(0)?.toUpperCase() || "A"}
                            </div>

                            <div className="min-w-0">
                                <SingleLineText
                                    value={getDisplayValue(item.applicant_name)}
                                    className="font-bold text-slate-900"
                                />

                                <SingleLineText
                                    value={`${getDisplayValue(item.mobile)}${item.email ? ` • ${item.email}` : ""
                                        }`}
                                    className="text-sm text-slate-500"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={item.status} />

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                                <Zap size={14} />
                                {getCapacity(item)}
                            </span>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                                <Home size={14} />
                                {getDisplayValue(item.property_type)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Scrollable modal body */}
                <div className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-3 sm:p-5">
                    <DetailSection
                        title="Application Entered By"
                        description="E-Mitra account that created this PM Surya Ghar entry"
                        icon={<Building2 size={20} />}
                    >
                        <DetailItem
                            label="E-Mitra Owner"
                            value={getDisplayValue(
                                item.user_emitra_owner_name || item.user_name,
                            )}
                        />

                        <DetailItem
                            label="Account Name"
                            value={getDisplayValue(item.user_name)}
                        />

                        <DetailItem
                            label="Registered Phone"
                            value={getDisplayValue(item.user_phone)}
                        />

                        <DetailItem
                            label="Email Address"
                            value={getDisplayValue(item.user_email)}
                        />

                        <DetailItem
                            label="Kiosk Code"
                            value={getDisplayValue(item.user_emitra_kiosk_code)}
                        />

                        <DetailItem
                            label="Kiosk Name"
                            value={getDisplayValue(item.user_emitra_kiosk_name)}
                        />

                        <DetailItem
                            label="E-Mitra Location"
                            value={
                                [
                                    item.user_emitra_city,
                                    item.user_emitra_tehsil,
                                    item.user_emitra_district,
                                ]
                                    .filter(Boolean)
                                    .join(", ") || "Not provided"
                            }
                        />

                        <DetailItem
                            label="Account Verification"
                            value={
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.user_verified === "verified"
                                        ? "bg-emerald-100 text-emerald-700"
                                        : item.user_verified === "rejected"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-amber-100 text-amber-700"
                                        }`}
                                >
                                    {item.user_verified || "not_verified"}
                                </span>
                            }
                        />

                        <DetailItem
                            label="E-Mitra User ID"
                            value={`#${getDisplayValue(item.user_id)}`}
                        />
                    </DetailSection>

                    <DetailSection
                        title="Applicant Information"
                        description="Personal and ownership details"
                        icon={<User size={20} />}
                    >
                        <DetailItem
                            label="Applicant Name"
                            value={getDisplayValue(item.applicant_name)}
                        />

                        <DetailItem
                            label="Father Name"
                            value={getDisplayValue(item.father_name)}
                        />

                        <DetailItem
                            label="Mobile Number"
                            value={getDisplayValue(item.mobile)}
                        />

                        <DetailItem
                            label="Email Address"
                            value={getDisplayValue(item.email)}
                        />

                        <DetailItem
                            label="Property Type"
                            value={getDisplayValue(item.property_type)}
                        />

                        <DetailItem
                            label="Aadhaar Number"
                            value={getDisplayValue(item.aadhaar_number)}
                        />

                        <DetailItem
                            label="OTP Verification"
                            value={
                                <BooleanBadge
                                    value={item.otp_verified}
                                    trueText="Verified"
                                    falseText="Not Verified"
                                />
                            }
                        />
                    </DetailSection>

                    <DetailSection
                        title="Address Information"
                        description="Installation site location"
                        icon={<MapPin size={20} />}
                    >
                        <DetailItem label="State" value={getDisplayValue(item.state)} />

                        <DetailItem
                            label="District"
                            value={getDisplayValue(item.district)}
                        />

                        <DetailItem label="Tehsil" value={getDisplayValue(item.tehsil)} />

                        <DetailItem
                            label="Village / City"
                            value={getDisplayValue(item.village)}
                        />

                        <DetailItem
                            label="PIN Code"
                            value={getDisplayValue(item.pincode)}
                        />
                    </DetailSection>

                    <DetailSection
                        title="Electricity Connection"
                        description="Consumer and sanctioned load information"
                        icon={<Zap size={20} />}
                    >
                        <DetailItem
                            label="Consumer Number"
                            value={getDisplayValue(item.consumer_number)}
                        />

                        <DetailItem
                            label="Electricity Board / DISCOM"
                            value={getDisplayValue(item.electricity_board)}
                        />

                        <DetailItem
                            label="Sanctioned Load"
                            value={
                                item.sanctioned_load !== null &&
                                    item.sanctioned_load !== undefined &&
                                    item.sanctioned_load !== ""
                                    ? `${item.sanctioned_load} KW`
                                    : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Monthly Consumption"
                            value={
                                item.monthly_consumption !== null &&
                                    item.monthly_consumption !== undefined &&
                                    item.monthly_consumption !== ""
                                    ? `${item.monthly_consumption} Units`
                                    : "Not provided"
                            }
                        />
                    </DetailSection>

                    <DetailSection
                        title="Solar Installation"
                        description="Requested system capacity and installation details"
                        icon={<Sun size={20} />}
                    >
                        <DetailItem label="Solar Capacity" value={getCapacity(item)} />

                        <DetailItem
                            label="Available Rooftop Area"
                            value={
                                item.rooftop_area !== null &&
                                    item.rooftop_area !== undefined &&
                                    item.rooftop_area !== ""
                                    ? `${item.rooftop_area} Sq. Ft.`
                                    : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Vendor ID"
                            value={getDisplayValue(item.vendor_id)}
                        />

                        <DetailItem
                            label="Net Meter Number"
                            value={getDisplayValue(item.net_meter_number)}
                        />

                        <DetailItem
                            label="Loan Required"
                            value={
                                <BooleanBadge
                                    value={item.loan_required}
                                    trueText="Yes, loan required"
                                    falseText="No loan required"
                                />
                            }
                        />

                        <DetailItem
                            label="Application Status"
                            value={<StatusBadge status={item.status} />}
                        />
                    </DetailSection>

                    <DetailSection
                        title="Selected Solar Plan"
                        description="Complete panel, company, capacity, pricing and commission details"
                        icon={<Sun size={20} />}
                    >
                        <DetailItem
                            label="Solar Plan ID"
                            value={
                                item.solar_plan_id ? `#${item.solar_plan_id}` : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Panel Type"
                            value={getDisplayValue(item.solar_plan_panel_type)}
                        />

                        <DetailItem
                            label="Panel Company"
                            value={getDisplayValue(item.solar_plan_company)}
                        />

                        <DetailItem
                            label="Panel Capacity"
                            value={getPanelCapacity(item)}
                        />

                        <DetailItem
                            label="Per Panel Price"
                            value={formatCurrency(
                                item.per_panel_price ?? item.solar_plan_price,
                            )}
                        />

                        <DetailItem
                            label="E-Mitra Commission"
                            value={formatCurrency(item.solar_plan_emitr_commission)}
                        />

                        <DetailItem
                            label="Plan Status"
                            value={
                                item.solar_plan_status === null ||
                                    item.solar_plan_status === undefined ||
                                    item.solar_plan_status === "" ? (
                                    "Not provided"
                                ) : (
                                    <BooleanBadge
                                        value={item.solar_plan_status}
                                        trueText="Active"
                                        falseText="Inactive"
                                    />
                                )
                            }
                        />

                        <DetailItem
                            label="Plan Description"
                            value={getDisplayValue(item.solar_plan_description)}
                            fullWidth
                        />


                    </DetailSection>

                    <DetailSection
                        title="Selected Inverter"
                        description="Verified inverter configuration stored with this application"
                        icon={<Zap size={20} />}
                    >
                        <DetailItem
                            label="Inverter ID"
                            value={
                                item.inverter_id
                                    ? `#${item.inverter_id}`
                                    : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Company"
                            value={getDisplayValue(item.inverter_company)}
                        />

                        <DetailItem
                            label="Inverter Name"
                            value={getDisplayValue(item.inverter_name)}
                        />

                        <DetailItem
                            label="Model Number"
                            value={getDisplayValue(
                                item.inverter_model_number,
                            )}
                        />

                        <DetailItem
                            label="Capacity"
                            value={
                                item.inverter_capacity_kw !== undefined &&
                                    item.inverter_capacity_kw !== null &&
                                    item.inverter_capacity_kw !== ""
                                    ? `${item.inverter_capacity_kw} kW`
                                    : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Selected Phase"
                            value={getDisplayValue(item.inverter_phase)}
                        />

                        <DetailItem
                            label="Stored Inverter Price"
                            value={formatCurrency(item.inverter_price)}
                        />
                    </DetailSection>

                    <DetailSection
                        title="Quotation & Price Breakdown"
                        description="Prices captured when this application was submitted"
                        icon={<FileText size={20} />}
                    >


                        <DetailItem
                            label="Panel Capacity"
                            value={
                                item.panel_capacity_watt !== undefined &&
                                    item.panel_capacity_watt !== null &&
                                    item.panel_capacity_watt !== ""
                                    ? `${item.panel_capacity_watt} W`
                                    : "Not provided"
                            }
                        />

                        <DetailItem
                            label="Required Solar Panels"
                            value={getDisplayValue(item.required_panels)}
                        />

                        <DetailItem
                            label="Per Panel Price"
                            value={formatCurrency(item.per_panel_price)}
                        />

                        <DetailItem
                            label="Solar Panels Total"
                            value={formatCurrency(item.solar_panels_total)}
                        />

                        <DetailItem
                            label="Inverter Price"
                            value={formatCurrency(item.inverter_price)}
                        />

                        <DetailItem
                            label="Total Plan Price"
                            value={
                                <strong className="text-base text-emerald-700">
                                    {formatCurrency(item.total_plan_price)}
                                </strong>
                            }
                        />

                        {quotationPlan && (
                            <div className="md:col-span-2 xl:col-span-3">
                                <SolarQuotation
                                    applicant={quotationApplicant}
                                    plan={quotationPlan}
                                    provider={{
                                        name: "EMIT POWER",
                                        tagline:
                                            "बिजली रो टेंशन खत्म, सोलर हैं आपनो दोस्त परम",
                                        address:
                                            "P.No. 17, Sumer Nagar Extension, Near Partrakar Colony Road, Mansarovar, Jaipur-302020",
                                        gstNumber: "08AANCM0692A1ZJ",
                                        phone: "18001231405",
                                        email: "ms@mssolar,in",
                                    }}
                                />
                            </div>
                        )}
                    </DetailSection>

                    <DetailSection
                        title="Bank Information"
                        description="Account details for subsidy transfer"
                        icon={<Landmark size={20} />}
                    >
                        <DetailItem
                            label="Bank Name"
                            value={getDisplayValue(item.bank_name)}
                        />

                        <DetailItem
                            label="Account Number"
                            value={getDisplayValue(item.account_number)}
                        />

                        <DetailItem
                            label="IFSC Code"
                            value={getDisplayValue(item.ifsc_code)}
                        />

                        <DetailItem
                            label="Financing Status"
                            value={
                                <BooleanBadge
                                    value={item.loan_required}
                                    trueText="Loan requested"
                                    falseText="Self financed"
                                />
                            }
                        />
                    </DetailSection>

                    {/* Documents */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="flex items-start gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-white">
                                <FileText size={20} />
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    Uploaded Documents
                                </h3>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    Applicant, property, bank and installation documents
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
                            <DocumentCard
                                title="Applicant Photograph"
                                fileUrl={item.applicant_photo_file}
                            />

                            <DocumentCard title="Aadhaar Card" fileUrl={item.aadhaar_file} />
                            <DocumentCard title="Pan Card" fileUrl={item.applicant_pan_file} />
                            <DocumentCard title="Income Proof" fileUrl={item.applicant_income_file} />

                            <DocumentCard
                                title="Electricity Bill"
                                fileUrl={item.electricity_bill_file}
                            />

                            <DocumentCard
                                title="Property Proof"
                                fileUrl={item.property_proof_file}
                            />

                            <DocumentCard
                                title="Cancelled Cheque"
                                fileUrl={item.cancelled_cheque_file}
                            />

                            <DocumentCard
                                title="Commissioning Certificate"
                                fileUrl={item.commissioning_certificate_file}
                            />

                            <DocumentCard
                                title="Post Installation Site Photo"
                                fileUrl={item.site_photo_post_installation_file}
                            />
                            <DocumentCard
                                title="Aggrement File"
                                fileUrl={item.aggrement_file}
                            />
                        </div>
                    </section>

                    <DetailSection
                        title="Verification and Remarks"
                        description="Administrative notes and application history"
                        icon={<ShieldCheck size={20} />}
                    >
                        <DetailItem
                            label="OTP Verification"
                            value={
                                <BooleanBadge
                                    value={item.otp_verified}
                                    trueText="Verified"
                                    falseText="Pending"
                                />
                            }
                        />

                        <DetailItem
                            label="Current Status"
                            value={<StatusBadge status={item.status} />}
                        />

                        <DetailItem
                            label="Created At"
                            value={formatDate(item.created_at)}
                        />

                        <DetailItem
                            label="Last Updated"
                            value={formatDate(item.updated_at)}
                        />

                        <DetailItem
                            label="Remarks"
                            value={
                                <p className="whitespace-pre-wrap leading-6">
                                    {getDisplayValue(item.remarks)}
                                </p>
                            }
                            fullWidth
                        />
                    </DetailSection>
                </div>

                {/* Modal footer */}
                <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
                    <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const getEmitraName = (item: PmItem) =>
    item.user_emitra_owner_name ||
    item.emitra_user?.owner_name ||
    item.user_name ||
    item.emitra_user?.name ||
    "Not provided";

const getEmitraPhone = (item: PmItem) =>
    item.user_phone || item.emitra_user?.phone;

const getLocation = (item: PmItem) =>
    [item.village, item.tehsil, item.district, item.state]
        .filter(Boolean)
        .join(", ") || "Not provided";

const getCapacity = (item: PmItem) =>
    (item.inverter_capacity_kw ?? item.solar_capacity_kw) !== null &&
        (item.inverter_capacity_kw ?? item.solar_capacity_kw) !== undefined &&
        (item.inverter_capacity_kw ?? item.solar_capacity_kw) !== ""
        ? `${item.inverter_capacity_kw ?? item.solar_capacity_kw} kW`
        : "Not provided";

const getPanelCapacity = (item: PmItem) =>
    (item.panel_capacity_watt ??
        item.solar_plan_capacity_watt) !== null &&
        (item.panel_capacity_watt ??
            item.solar_plan_capacity_watt) !== undefined &&
        (item.panel_capacity_watt ??
            item.solar_plan_capacity_watt) !== ""
        ? `${item.panel_capacity_watt ??
        item.solar_plan_capacity_watt
        } W`
        : "Not provided";

const getSolarPlanSummary = (item: PmItem) => {
    const details = [
        item.solar_plan_id ? `Plan #${item.solar_plan_id}` : null,
        item.solar_plan_panel_type,
        item.solar_plan_company,
        getPanelCapacity(item) !== "Not provided"
            ? getPanelCapacity(item)
            : null,
        (item.per_panel_price ?? item.solar_plan_price) !== null &&
            (item.per_panel_price ?? item.solar_plan_price) !== undefined &&
            (item.per_panel_price ?? item.solar_plan_price) !== ""
            ? formatCurrency(
                item.per_panel_price ?? item.solar_plan_price,
            )
            : null,
    ].filter(Boolean);

    return details.length > 0 ? details.join(" • ") : "Not provided";
};

const getSolarPlanStatus = (item: PmItem) => {
    if (
        item.solar_plan_status === null ||
        item.solar_plan_status === undefined ||
        item.solar_plan_status === ""
    ) {
        return "Not provided";
    }

    return getBooleanValue(item.solar_plan_status) ? "Active" : "Inactive";
};

const getLoad = (item: PmItem) =>
    item.sanctioned_load !== null &&
        item.sanctioned_load !== undefined &&
        item.sanctioned_load !== ""
        ? `${item.sanctioned_load} KW`
        : "Not provided";

const canSubmitApplication = (item: PmItem) =>
    item.status?.trim().toLowerCase() !== "subsidy released";

function ApplicationCard({
    item,
    onView,
    onDelete,
    onSubmit,
    onReject,
    onEdit,

}: {
    item: PmItem;
    onView: () => void;
    onDelete?: (item: PmItem) => void;
    onSubmit?: (item: PmItem) => void;
    onReject?: (item: PmItem) => void;
    onEdit?: (item: PmItem) => void;

}) {
    const emitraSummary = [getEmitraName(item), getEmitraPhone(item)]
        .filter(Boolean)
        .join(" • ");

    return (
        <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex min-w-0 items-start justify-between gap-3 border-b border-slate-100 p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                        {item.applicant_name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div className="min-w-0 flex-1">
                        <SingleLineText
                            value={item.applicant_name}
                            className="font-bold text-slate-900"
                        />
                        <SingleLineText
                            value={`Application #${item.id}`}
                            className="text-xs text-slate-500"
                        />
                    </div>
                </div>

                <div className="min-w-0 max-w-[46%] shrink">
                    <StatusBadge status={item.status} />
                </div>
            </div>

            <div className="min-w-0 border-b border-violet-100 bg-violet-50/70 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                    <Building2 size={12} className="shrink-0 text-violet-700" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-violet-500">
                            E-Mitra User
                        </p>
                        <SingleLineText
                            value={emitraSummary}
                            className="text-sm font-semibold text-violet-900"
                        />
                    </div>
                </div>
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 p-4">
                <CompactField label="Mobile" value={item.mobile} />
                <CompactField label="Consumer No." value={item.consumer_number} />
                <CompactField
                    label="Location"
                    value={getLocation(item)}
                    className="col-span-2"
                />
                <div className="col-span-2 overflow-hidden rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                    <div className="mb-2 flex items-center gap-2 border-b border-amber-200 pb-2">
                        <Sun size={14} className="shrink-0 text-amber-700" />
                        <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">
                            Selected Solar Plan
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        <CompactField
                            label="Panel Type"
                            value={item.solar_plan_panel_type}
                        />
                        <CompactField label="Company" value={item.solar_plan_company} />
                        <CompactField
                            label="Panel Capacity"
                            value={getPanelCapacity(item)}
                        />
                        <CompactField
                            label="Per Panel Price"
                            value={formatCurrency(
                                item.per_panel_price ?? item.solar_plan_price,
                            )}
                        />
                        <CompactField
                            label="Required Panels"
                            value={item.required_panels}
                        />
                        <CompactField
                            label="Total Plan Price"
                            value={formatCurrency(item.total_plan_price)}
                        />
                        <CompactField
                            label="E-Mitra Commission"
                            value={formatCurrency(item.solar_plan_emitr_commission)}
                        />
                        <CompactField
                            label="Plan Status"
                            value={getSolarPlanStatus(item)}
                        />
                        <CompactField
                            label="Description"
                            value={item.solar_plan_description}
                            className="col-span-2"
                        />
                    </div>
                </div>
                <CompactField label="Sanctioned Load" value={getLoad(item)} />
                <CompactField
                    label="Loan Required"
                    value={getBooleanValue(item.loan_required) ? "Yes" : "No"}
                />
                <CompactField
                    label="OTP Status"
                    value={getBooleanValue(item.otp_verified) ? "Verified" : "Pending"}
                />
            </div>

            <div className="flex min-w-0 gap-2 border-t border-slate-100 bg-slate-50 p-3">
                <button
                    type="button"
                    onClick={onView}
                    className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                    <Eye size={12} className="shrink-0" />
                    <span className="truncate">View details</span>
                </button>

                {onDelete && (
                    <button
                        type="button"
                        onClick={() => onDelete(item)}
                        title="Delete application"
                        aria-label={`Delete application ${item.id}`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                    >
                        <Trash2 size={12} />
                    </button>
                )}
                {onEdit && canEditApplication(item) && (
                    <button
                        type="button"
                        onClick={() => onEdit(item)}
                        title="Edit application"
                        aria-label={`Edit application ${item.id}`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 transition hover:bg-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-300"
                    >
                        <Pencil size={12} /> {/* Import Pencil from lucide-react */}
                    </button>
                )}
                {onReject && (
                    <button
                        type="button"
                        onClick={() => onReject(item)}
                        title="Reject application"
                        aria-label={`Reject application ${item.id}`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                    >
                        <Cross size={12} />
                    </button>
                )}

                {onSubmit && canSubmitApplication(item) && (
                    <button
                        type="button"
                        onClick={() => onSubmit(item)}
                        title="Submit application"
                        aria-label={`Submit application ${item.id}`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                    >
                        <Send size={12} />
                    </button>
                )}
            </div>
        </article>
    );
}

export default function PmTablePending({
    data,
    onDelete,
    onSubmit,
    onReject,
    onEdit,

}: PmTablePendingProps) {
    const [selectedItem, setSelectedItem] = useState<PmItem | null>(null);

    return (
        <>
            {data.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Sun size={25} />
                    </div>
                    <h3 className="mt-3 font-semibold text-slate-800">
                        No applications found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        There are currently no PM Surya Ghar applications.
                    </p>
                </div>
            ) : (
                <>
                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:hidden">
                        {data.map((item) => (
                            <ApplicationCard
                                key={item.id}
                                item={item}
                                onView={() => setSelectedItem(item)}
                                onDelete={onDelete}
                                onSubmit={onSubmit}
                                onReject={onReject}
                            />
                        ))}
                    </div>

                    <div className="hidden min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:block">
                        <table className="w-full table-fixed">
                            <colgroup>
                                <col style={{ width: "12%" }} />
                                <col style={{ width: "9%" }} />
                                <col style={{ width: "12%" }} />
                                <col style={{ width: "9%" }} />
                                <col style={{ width: "12%" }} />
                                <col style={{ width: "7%" }} />
                                <col style={{ width: "6%" }} />
                                <col style={{ width: "8%" }} />
                                <col style={{ width: "12%" }} />
                            </colgroup>

                            <thead>
                                <tr className="bg-blue-950 text-white">
                                    {[
                                        "Applicant",
                                        "Mobile",
                                        "Location",
                                        "Consumer No.",
                                        "Solar Plan",
                                        "Load",
                                        "Loan",
                                        "Status",
                                        "Action",
                                    ].map((heading, index) => (
                                        <th
                                            key={heading}
                                            className={`truncate px-3 py-3 text-xs font-semibold uppercase tracking-wide ${index >= 5 ? "text-center" : "text-left"
                                                }`}
                                            title={heading}
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {data.map((item) => {
                                    const emitraSummary = [
                                        getEmitraName(item),
                                        getEmitraPhone(item),
                                    ]
                                        .filter(Boolean)
                                        .join(" • ");

                                    return (
                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-100 transition last:border-b-0 hover:bg-blue-50/40"
                                        >


                                            <td className="min-w-0 overflow-hidden px-3 py-3">
                                                <SingleLineText
                                                    value={`${getDisplayValue(
                                                        item.applicant_name,
                                                    )} • #${item.id}`}
                                                    className="text-sm font-semibold text-slate-800"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3">
                                                <SingleLineText
                                                    value={item.mobile}
                                                    className="text-sm text-slate-700"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3">
                                                <SingleLineText
                                                    value={getLocation(item)}
                                                    className="text-sm text-slate-700"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3">
                                                <SingleLineText
                                                    value={item.consumer_number}
                                                    className="text-sm font-semibold text-slate-700"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3 text-center">
                                                <span
                                                    className="inline-block max-w-full truncate rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700"
                                                    title={getSolarPlanSummary(item)}
                                                >
                                                    {getSolarPlanSummary(item)}
                                                </span>
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3 text-center">
                                                <SingleLineText
                                                    value={getLoad(item)}
                                                    className="text-sm font-medium text-slate-700"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3 text-center">
                                                <BooleanBadge
                                                    value={item.loan_required}
                                                    trueText="YES"
                                                    falseText="NO"
                                                />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3 text-center">
                                                <StatusBadge status={item.status} />
                                            </td>

                                            <td className="min-w-0 overflow-hidden px-3 py-3">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedItem(item)}
                                                        title="View complete details"
                                                        aria-label={`View application ${item.id}`}
                                                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-300"
                                                    >
                                                        <Eye size={12} />
                                                    </button>

                                                    {onDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onDelete(item)}
                                                            title="Delete application"
                                                            aria-label={`Delete application ${item.id}`}
                                                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                    {onEdit && canEditApplication(item) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onEdit(item)}
                                                            title="Edit application"
                                                            aria-label={`Edit application ${item.id}`}
                                                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 transition hover:bg-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-300"
                                                        >
                                                            <Pencil size={12} /> {/* Import Pencil from lucide-react */}
                                                        </button>
                                                    )}
                                                    {onReject && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onReject(item)}
                                                            title="Reject application"
                                                            aria-label={`Reject application ${item.id}`}
                                                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                                                        >
                                                            <Cross size={12} />
                                                        </button>
                                                    )}

                                                    {onSubmit && canSubmitApplication(item) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onSubmit(item)}
                                                            title="Submit application"
                                                            aria-label={`Submit application ${item.id}`}
                                                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                                                        >
                                                            <Send size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {selectedItem && (
                <ApplicationDetailsModal
                    item={selectedItem}
                    onClose={() => setSelectedItem(null)}
                />
            )}
        </>
    );
}