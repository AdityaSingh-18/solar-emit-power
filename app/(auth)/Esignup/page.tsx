"use client";
import TNC from "@/app/component/TNC/TNC";
import React, {
    useEffect,
    useRef,
    useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Building2,
    CheckCircle2,
    ChevronRight,
    FileText,
    Loader2,
    MapPin,
    ShieldCheck,
    User,
    UserPlus,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

/* =========================================================
   TYPES
========================================================= */

interface SignupFormData {
    name: string;
    email: string;
    phone: string;
    dob: string;

    emitra_kiosk_code: string;
    emitra_sso_id: string;
    emitra_kiosk_name: string;
    emitra_owner_name: string;
    emitra_registered_mobile: string;
    emitra_district: string;
    emitra_tehsil: string;
    emitra_city: string;
    emitra_address: string;
    emitra_document: string;
}

interface ApiResponse {
    success?: boolean;
    message?: string;
    user_id?: number;
    role?: string;
    status?: string;
    verified?: string;
    missing_fields?: string[];
}

type FieldName = keyof SignupFormData;

type FieldErrors = Partial<
    Record<FieldName, string>
>;

/* =========================================================
   DEFAULT STATE
========================================================= */

const DEFAULT_FORM: SignupFormData = {
    name: "",
    email: "",
    phone: "",
    dob: "",

    emitra_kiosk_code: "",
    emitra_sso_id: "",
    emitra_kiosk_name: "",
    emitra_owner_name: "",
    emitra_registered_mobile: "",
    emitra_district: "",
    emitra_tehsil: "",
    emitra_city: "",
    emitra_address: "",
    emitra_document: "",
};

/* =========================================================
   FIELD LABELS
========================================================= */

const FIELD_LABELS: Record<
    FieldName,
    string
> = {
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    dob: "Date of Birth",

    emitra_kiosk_code: "Kiosk Code",
    emitra_sso_id: "SSO ID",
    emitra_kiosk_name: "Kiosk Name",
    emitra_owner_name: "Owner Name",
    emitra_registered_mobile:
        "Registered Mobile Number",
    emitra_district: "District",
    emitra_tehsil: "Tehsil / Block",
    emitra_city: "City / Village",
    emitra_address: "Registered Address",
    emitra_document: "Document URL",
};

/* =========================================================
   API FIELD -> FRONTEND FIELD
========================================================= */

const normalizeApiField = (
    field: string
): FieldName | null => {
    if (
        Object.prototype.hasOwnProperty.call(
            FIELD_LABELS,
            field
        )
    ) {
        return field as FieldName;
    }

    return null;
};

/* =========================================================
   HELPERS
========================================================= */

const normalizePhone = (
    value: string
) => {
    const digits = value.replace(/\D/g, "");

    if (
        digits.length === 12 &&
        digits.startsWith("91")
    ) {
        return digits.slice(2);
    }

    return digits.slice(-10);
};

const getToday = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const prettyFieldName = (
    field: string
) => {
    if (
        Object.prototype.hasOwnProperty.call(
            FIELD_LABELS,
            field
        )
    ) {
        return FIELD_LABELS[
            field as FieldName
        ];
    }

    return field
        .replace(/^emitra_/, "")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
};

const getErrorMessageFromUnknown = (
    error: unknown
) => {
    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
};

/* =========================================================
   PAGE
========================================================= */

export default function SignupPage() {
    const router = useRouter();

    const formRef =
        useRef<HTMLFormElement>(null);

    const errorRef =
        useRef<HTMLDivElement>(null);

    const [formData, setFormData] =
        useState<SignupFormData>(
            DEFAULT_FORM
        );

    const [fieldErrors, setFieldErrors] =
        useState<FieldErrors>({});

    const [apiError, setApiError] =
        useState("");

    const [apiMissingFields, setApiMissingFields] =
        useState<string[]>([]);

    const [successMessage, setSuccessMessage] =
        useState("");

    const [isLoading, setIsLoading] =
        useState(false);

    /* =======================================================
       SCROLL TO ERROR
    ======================================================= */

    useEffect(() => {
        if (
            apiError ||
            Object.keys(fieldErrors).length > 0
        ) {
            setTimeout(() => {
                errorRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                });
            }, 50);
        }
    }, [apiError, fieldErrors]);

    /* =======================================================
       FIELD CHANGE
    ======================================================= */

    const handleChange = (
        event:
            | React.ChangeEvent<HTMLInputElement>
            | React.ChangeEvent<HTMLTextAreaElement>
    ) => {
        const {
            id,
            value,
        } = event.target;

        const field = id as FieldName;

        let nextValue = value;

        /* Phone fields */
        if (
            field === "phone" ||
            field ===
            "emitra_registered_mobile"
        ) {
            nextValue = normalizePhone(value);
        }

        /* Kiosk code */
        if (
            field === "emitra_kiosk_code"
        ) {
            nextValue = value
                .replace(/\s/g, "")
                .toUpperCase();
        }

        setFormData((previous) => ({
            ...previous,
            [field]: nextValue,
        }));

        /* Remove field error when user fixes it */
        setFieldErrors((previous) => {
            if (!previous[field]) {
                return previous;
            }

            const updated = {
                ...previous,
            };

            delete updated[field];

            return updated;
        });

        setApiError("");
        setApiMissingFields([]);
        setSuccessMessage("");
    };

    /* =======================================================
       VALIDATION
    ======================================================= */

    const validateForm = () => {
        const errors: FieldErrors = {};

        /* Name */
        if (!formData.name.trim()) {
            errors.name =
                "Full name is required.";
        } else if (
            formData.name.trim().length < 2
        ) {
            errors.name =
                "Please enter a valid full name.";
        }

        /* Email */
        if (!formData.email.trim()) {
            errors.email =
                "Email address is required.";
        } else {
            const emailRegex =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (
                !emailRegex.test(
                    formData.email.trim()
                )
            ) {
                errors.email =
                    "Please enter a valid email address.";
            }
        }

        /* Phone */
        if (!formData.phone) {
            errors.phone =
                "Phone number is required.";
        } else if (
            !/^[6-9]\d{9}$/.test(
                formData.phone
            )
        ) {
            errors.phone =
                "Enter a valid 10-digit Indian mobile number.";
        }

        /* DOB */
        if (!formData.dob) {
            errors.dob =
                "Date of birth is required.";
        } else if (
            formData.dob > getToday()
        ) {
            errors.dob =
                "Date of birth cannot be in the future.";
        }

        /* eMitra fields */
        const emitraFields: FieldName[] = [
            "emitra_kiosk_code",
            "emitra_sso_id",
            "emitra_kiosk_name",
            "emitra_owner_name",
            "emitra_registered_mobile",
            "emitra_district",
            "emitra_tehsil",
            "emitra_city",
            "emitra_address", 
        ];

        emitraFields.forEach((field) => {
            if (!formData[field].trim()) {
                errors[field] =
                    `${FIELD_LABELS[field]} is required.`;
            }
        });

        /* Registered mobile */
        if (
            formData.emitra_registered_mobile &&
            !/^[6-9]\d{9}$/.test(
                formData.emitra_registered_mobile
            )
        ) {
            errors.emitra_registered_mobile =
                "Enter a valid 10-digit Indian mobile number.";
        }

        /* Document */
        

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    /* =======================================================
       BUILD API ERROR
    ======================================================= */

    const handleApiError = (
        data: ApiResponse | null,
        response: Response
    ) => {
        const message =
            data?.message?.trim() ||
            `Unable to create account. Server returned ${response.status}.`;

        setApiError(message);

        const missing =
            Array.isArray(
                data?.missing_fields
            )
                ? data!.missing_fields!
                : [];

        setApiMissingFields(missing);

        /* Highlight fields returned by API */
        if (missing.length > 0) {
            const errors: FieldErrors = {};

            missing.forEach((field) => {
                const normalized =
                    normalizeApiField(field);

                if (normalized) {
                    errors[normalized] =
                        `${FIELD_LABELS[normalized]} is required.`;
                }
            });

            setFieldErrors(errors);
        }
    };

    /* =======================================================
       SUBMIT
    ======================================================= */

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isLoading) {
            return;
        }

        setApiError("");
        setApiMissingFields([]);
        setSuccessMessage("");
        setFieldErrors({});

        /* Frontend validation */
        const isValid = validateForm();

        if (!isValid) {
            return;
        }

        setIsLoading(true);

        try {
            /*
             * IMPORTANT:
             * Role is ALWAYS emitr.
             *
             * Do not send status/verified from signup.
             * Backend should use:
             * status = pending
             * verified = not_verified
             */

            const payload = {
                name: formData.name.trim(),

                email:
                    formData.email
                        .trim()
                        .toLowerCase(),

                phone: formData.phone,

                dob: formData.dob,

                role: "emitr",

                emitra_kiosk_code:
                    formData.emitra_kiosk_code
                        .trim()
                        .toUpperCase(),

                emitra_sso_id:
                    formData.emitra_sso_id.trim(),

                emitra_kiosk_name:
                    formData.emitra_kiosk_name.trim(),

                emitra_owner_name:
                    formData.emitra_owner_name.trim(),

                emitra_registered_mobile:
                    formData.emitra_registered_mobile,

                emitra_district:
                    formData.emitra_district.trim(),

                emitra_tehsil:
                    formData.emitra_tehsil.trim(),

                emitra_city:
                    formData.emitra_city.trim(),

                emitra_address:
                    formData.emitra_address.trim(),

                emitra_document:
                    formData.emitra_document.trim(),
            };

            const response = await baseapi(
                "/api/user",
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            let data: ApiResponse | null =
                null;

            try {
                data = await response.json();
            } catch {
                data = null;
            }

            /* API error */
            if (
                !response.ok ||
                !data?.success
            ) {
                handleApiError(
                    data,
                    response
                );

                return;
            }

            /* SUCCESS */
            setSuccessMessage(
                data.message ||
                "eMitra account created successfully."
            );

            setFormData(DEFAULT_FORM);

            setFieldErrors({});
            //   setApiError({});
            setApiMissingFields([]);

            /*
             * Redirect after successful registration.
             */
            setTimeout(() => {
                router.push("/Elogin");
            }, 2000);
        } catch (error) {
            /*
             * Network / unexpected error
             */
            setApiError(
                getErrorMessageFromUnknown(
                    error
                )
            );

            setApiMissingFields([]);
        } finally {
            setIsLoading(false);
        }
    };

    /* =======================================================
       FIELD ERROR HELPER
    ======================================================= */

    const getFieldClass = (
        field: FieldName
    ) => {
        const hasError =
            Boolean(fieldErrors[field]);

        return [
            "w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all",
            "placeholder:text-gray-400",
            "hover:border-gray-300",
            "focus:ring-4",
            hasError
                ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10",
            "disabled:cursor-not-allowed disabled:bg-gray-100",
        ].join(" ");
    };

    /* =======================================================
       RENDER
    ======================================================= */

    return (
        <main className="min-h-screen bg-[#f8fafc]">
             <TNC role={"emitr"} />
            <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                            <Building2 size={21} />
                        </div>

                        <div>
                            <div className="text-base font-extrabold text-gray-900">
                                eMitra
                            </div>

                            <div className="text-[11px] font-medium text-gray-500">
                                Partner Registration
                            </div>
                        </div>
                    </Link>

                    <Link
                        href="/Elogin"
                        className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
                    >
                        <span className="hidden sm:inline">
                            Already have an account?
                        </span>

                        <span className="text-blue-600">
                            Login
                        </span>

                        <ChevronRight
                            size={16}
                            className="text-blue-600"
                        />
                    </Link>
                </div>
            </header>

            {/* ===================================================
          CONTENT
      =================================================== */}

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {/* Heading */}

                <div className="mx-auto mb-8 max-w-3xl text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                        <UserPlus size={28} />
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
                        Create eMitra Account
                    </h1>

                    <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
                        Register your eMitra account by providing your personal
                        and kiosk details.
                    </p>
                </div>


                {/* =================================================
            FORM
        ================================================= */}

                <form
                    ref={formRef}
                    onSubmit={handleSubmit}
                    noValidate
                    className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl shadow-gray-200/40"
                >
                    {/* Form header */}

                    <div className="border-b border-gray-100 bg-gradient-to-r from-blue-50 via-white to-white px-5 py-6 sm:px-8">
                        <div className="flex items-start gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                                <ShieldCheck size={21} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    eMitra Registration Details
                                </h2>

                                <p className="mt-1 text-sm leading-5 text-gray-500">
                                    Fields marked with{" "}
                                    <span className="font-bold text-red-500">
                                        *
                                    </span>{" "}
                                    are required.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-10 p-5 sm:p-8">
                        {/* =================================================
                API ERROR
            ================================================= */}

                        {(apiError ||
                            apiMissingFields.length >
                            0) && (
                                <div
                                    ref={errorRef}
                                    role="alert"
                                    className="overflow-hidden rounded-2xl border border-red-200 bg-red-50"
                                >
                                    <div className="flex items-start gap-3 border-b border-red-200 px-4 py-4">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                                            <AlertCircle
                                                size={19}
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-red-900">
                                                Registration could not be completed
                                            </h3>

                                            {apiError && (
                                                <p className="mt-1 text-sm leading-5 text-red-800">
                                                    {apiError}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {apiMissingFields.length >
                                        0 && (
                                            <div className="px-4 py-4">
                                                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-red-700">
                                                    Required information missing
                                                </p>

                                                <div className="grid gap-2 sm:grid-cols-2">
                                                    {apiMissingFields.map(
                                                        (field) => (
                                                            <div
                                                                key={field}
                                                                className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-red-800"
                                                            >
                                                                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />

                                                                {prettyFieldName(
                                                                    field
                                                                )}
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                </div>
                            )}

                        {/* =================================================
                SUCCESS
            ================================================= */}

                        {successMessage && (
                            <div
                                role="status"
                                className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                                    <CheckCircle2
                                        size={19}
                                    />
                                </div>

                                <div>
                                    <h3 className="font-bold text-green-900">
                                        Registration successful
                                    </h3>

                                    <p className="mt-1 text-sm leading-5 text-green-800">
                                        {successMessage}
                                    </p>

                                    <p className="mt-2 text-xs font-semibold text-green-700">
                                        Redirecting you to login...
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* =================================================
                BASIC INFORMATION
            ================================================= */}

                        <section>
                            <SectionTitle
                                icon={<User size={19} />}
                                title="Basic Information"
                                description="Enter your personal account information."
                            />

                            <div className="mt-6 grid gap-5 md:grid-cols-2">
                                <InputField
                                    id="name"
                                    label="Full Name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    error={
                                        fieldErrors.name
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <PhoneField
                                    id="phone"
                                    label="Phone Number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    error={
                                        fieldErrors.phone
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="email"
                                    label="Email Address"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="example@email.com"
                                    error={
                                        fieldErrors.email
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="dob"
                                    label="Date of Birth"
                                    type="date"
                                    value={formData.dob}
                                    onChange={handleChange}
                                    max={getToday()}
                                    error={
                                        fieldErrors.dob
                                    }
                                    disabled={isLoading}
                                    required
                                />
                            </div>
                        </section>

                        {/* =================================================
                FIXED ROLE
            ================================================= */}

                        <section>
                            <SectionTitle
                                icon={<ShieldCheck size={19} />}
                                title="Account Type"
                                description="This registration page is exclusively for eMitra partners."
                            />

                            <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                                        <Building2
                                            size={22}
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="font-bold text-gray-900">
                                            eMitra Partner
                                        </p>

                                        <p className="mt-0.5 text-xs text-gray-500">
                                            Account role:{" "}
                                            <span className="font-semibold">
                                                emitr
                                            </span>
                                        </p>
                                    </div>

                                    <div className="ml-auto shrink-0">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700">
                                            <CheckCircle2
                                                size={14}
                                            />
                                            Selected
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* =================================================
                EMITRA DETAILS
            ================================================= */}

                        <section>
                            <SectionTitle
                                icon={<Building2 size={19} />}
                                title="eMitra Kiosk Details"
                                description="Provide the information associated with your registered eMitra kiosk."
                            />

                            <div className="mt-6 grid gap-5 md:grid-cols-2">
                                <InputField
                                    id="emitra_kiosk_code"
                                    label="Kiosk Code"
                                    value={
                                        formData.emitra_kiosk_code
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. KSK123456"
                                    error={
                                        fieldErrors.emitra_kiosk_code
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="emitra_sso_id"
                                    label="SSO ID"
                                    value={
                                        formData.emitra_sso_id
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter your SSO ID"
                                    error={
                                        fieldErrors.emitra_sso_id
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="emitra_kiosk_name"
                                    label="Kiosk Name"
                                    value={
                                        formData.emitra_kiosk_name
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter kiosk name"
                                    error={
                                        fieldErrors.emitra_kiosk_name
                                    }
                                    disabled={isLoading}
                                    required
                                    icon={
                                        <Building2
                                            size={17}
                                        />
                                    }
                                />

                                <InputField
                                    id="emitra_owner_name"
                                    label="Owner Name"
                                    value={
                                        formData.emitra_owner_name
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter kiosk owner name"
                                    error={
                                        fieldErrors.emitra_owner_name
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <PhoneField
                                    id="emitra_registered_mobile"
                                    label="eMitra Registered Mobile"
                                    value={
                                        formData.emitra_registered_mobile
                                    }
                                    onChange={handleChange}
                                    error={
                                        fieldErrors.emitra_registered_mobile
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="emitra_district"
                                    label="District"
                                    value={
                                        formData.emitra_district
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter district"
                                    error={
                                        fieldErrors.emitra_district
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="emitra_tehsil"
                                    label="Tehsil / Block"
                                    value={
                                        formData.emitra_tehsil
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter tehsil or block"
                                    error={
                                        fieldErrors.emitra_tehsil
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                <InputField
                                    id="emitra_city"
                                    label="City / Village"
                                    value={
                                        formData.emitra_city
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter city or village"
                                    error={
                                        fieldErrors.emitra_city
                                    }
                                    disabled={isLoading}
                                    required
                                />

                                {/* Address */}
                                <div className="md:col-span-2">
                                    <label
                                        htmlFor="emitra_address"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Registered Address{" "}
                                        <Required />
                                    </label>

                                    <div className="relative">
                                        <MapPin
                                            size={18}
                                            className="absolute left-4 top-4 text-gray-400"
                                        />

                                        <textarea
                                            id="emitra_address"
                                            rows={4}
                                            value={
                                                formData.emitra_address
                                            }
                                            onChange={handleChange}
                                            placeholder="Enter complete registered address"
                                            disabled={isLoading}
                                            className={`${getFieldClass(
                                                "emitra_address"
                                            )} resize-none pl-11`}
                                        />
                                    </div>

                                    {fieldErrors.emitra_address && (
                                        <FieldError
                                            message={
                                                fieldErrors.emitra_address
                                            }
                                        />
                                    )}
                                </div>

                                {/* Document */}
                                 
                            </div>
                        </section>

                        {/* =================================================
                VERIFICATION NOTICE
            ================================================= */}

                        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                            <div className="flex items-start gap-3">
                                <ShieldCheck
                                    size={20}
                                    className="mt-0.5 shrink-0 text-blue-600"
                                />

                                <div>
                                    <h3 className="text-sm font-bold text-gray-900">
                                        Verification Information
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-gray-600">
                                        After registration, your account will
                                        remain in pending status until your
                                        eMitra information is reviewed and
                                        verified.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* =================================================
              FOOTER
          ================================================= */}

                    <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-5 sm:px-8">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Link
                                href="/Elogin"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
                            >
                                <ArrowLeft
                                    size={17}
                                />
                                Back to Login
                            </Link>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create eMitra Account
                                        <ArrowRight
                                            size={18}
                                        />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                <p className="mt-6 text-center text-xs text-gray-500">
                    By registering, you confirm that the information
                    provided is accurate and belongs to the registered
                    eMitra kiosk.
                </p>
            </div>
        </main>
    );
}

/* =========================================================
   STEP
========================================================= */

interface StepProps {
    number: string;
    title: string;
    active?: boolean;
}

function Step({
    number,
    title,
    active = false,
}: StepProps) {
    return (
        <div className="flex shrink-0 flex-col items-center gap-2">
            <div
                className={[
                    "flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold",
                    active
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "border border-gray-200 bg-white text-gray-400",
                ].join(" ")}
            >
                {number}
            </div>

            <span
                className={[
                    "hidden text-xs font-semibold sm:block",
                    active
                        ? "text-blue-600"
                        : "text-gray-400",
                ].join(" ")}
            >
                {title}
            </span>
        </div>
    );
}

/* =========================================================
   SECTION TITLE
========================================================= */

interface SectionTitleProps {
    icon: React.ReactNode;
    title: string;
    description: string;
}

function SectionTitle({
    icon,
    title,
    description,
}: SectionTitleProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                {icon}
            </div>

            <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                    {title}
                </h2>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                    {description}
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   INPUT FIELD
========================================================= */

interface InputFieldProps {
    id: FieldName;
    label: string;
    value: string;
    onChange: (
        event: React.ChangeEvent<HTMLInputElement>
    ) => void;
    type?: React.HTMLInputTypeAttribute;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    max?: string;
    icon?: React.ReactNode;
}

function InputField({
    id,
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    error,
    disabled,
    required = false,
    max,
    icon,
}: InputFieldProps) {
    const hasError = Boolean(error);

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-semibold text-gray-700"
            >
                {label}{" "}
                {required && <Required />}
            </label>

            <div className="relative">
                {icon && (
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        {icon}
                    </span>
                )}

                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    required={required}
                    max={max}
                    aria-invalid={hasError}
                    aria-describedby={
                        hasError
                            ? `${id}-error`
                            : undefined
                    }
                    className={[
                        "w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all",
                        "placeholder:text-gray-400",
                        "hover:border-gray-300",
                        "focus:ring-4",
                        icon ? "pl-11" : "",
                        hasError
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                            : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10",
                        "disabled:cursor-not-allowed disabled:bg-gray-100",
                    ].join(" ")}
                />
            </div>

            {error && (
                <FieldError
                    id={`${id}-error`}
                    message={error}
                />
            )}
        </div>
    );
}

/* =========================================================
   PHONE FIELD
========================================================= */

interface PhoneFieldProps {
    id: FieldName;
    label: string;
    value: string;
    onChange: (
        event: React.ChangeEvent<HTMLInputElement>
    ) => void;
    error?: string;
    disabled?: boolean;
    required?: boolean;
}

function PhoneField({
    id,
    label,
    value,
    onChange,
    error,
    disabled,
    required = false,
}: PhoneFieldProps) {
    const hasError = Boolean(error);

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-semibold text-gray-700"
            >
                {label}{" "}
                {required && <Required />}
            </label>

            <div
                className={[
                    "flex overflow-hidden rounded-xl border bg-white transition-all",
                    hasError
                        ? "border-red-400 focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-500/10"
                        : "border-gray-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10",
                ].join(" ")}
            >
                <span className="flex shrink-0 items-center border-r border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-gray-600">
                    +91
                </span>

                <input
                    id={id}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    aria-invalid={hasError}
                    placeholder="10-digit mobile number"
                    className="w-full bg-transparent px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
                />
            </div>

            {error && (
                <FieldError
                    id={`${id}-error`}
                    message={error}
                />
            )}
        </div>
    );
}

/* =========================================================
   FIELD ERROR
========================================================= */

function FieldError({
    message,
    id,
}: {
    message: string;
    id?: string;
}) {
    return (
        <p
            id={id}
            className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600"
        >
            <AlertCircle
                size={14}
                className="mt-0.5 shrink-0"
            />

            <span>{message}</span>
        </p>
    );
}

/* =========================================================
   REQUIRED
========================================================= */

function Required() {
    return (
        <span
            aria-hidden="true"
            className="text-red-500"
        >
            *
        </span>
    );
}