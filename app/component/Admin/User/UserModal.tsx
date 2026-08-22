"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  FileText,
  Loader2,
  MapPin,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";

import { baseapi } from "@/app/constants/api";

export type UserRole = "emitr" | "manager" | "admin";
export type UserStatus = "pending" | "active" | "disabled";
export type UserVerification =
  | "not_verified"
  | "verified"
  | "rejected";

export interface UserData {
  id?: number;
  name: string;
  email: string | null;
  phone: string;
  dob: string | null;
  status: UserStatus;
  role: UserRole;
  verified: UserVerification;

  emitra_kiosk_code?: string | null;
  emitra_sso_id?: string | null;
  emitra_kiosk_name?: string | null;
  emitra_owner_name?: string | null;
  emitra_registered_mobile?: string | null;
  emitra_district?: string | null;
  emitra_tehsil?: string | null;
  emitra_city?: string | null;
  emitra_address?: string | null;
  emitra_document?: string | null;
  emitra_kiosk_status?:
  | "unknown"
  | "active"
  | "inactive"
  | "blacklisted";

  created_at?: string;
  updated_at?: string;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
  initialData?: UserData | null;
}

type FormRole = "emitr" | "manager";

interface UserFormData {
  name: string;
  email: string;
  phone: string;
  dob: string;
  role: FormRole;
  status: UserStatus;
  verified: UserVerification;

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

const DEFAULT_FORM_STATE: UserFormData = {
  name: "",
  email: "",
  phone: "",
  dob: "",
  role: "emitr",
  status: "pending",
  verified: "not_verified",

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

const normalizeTenDigitPhone = (
  value: string | null | undefined
) => {
  const digits = String(value || "").replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }

  return digits.slice(-10);
};

const formatDateForInput = (
  value: string | null | undefined
) => {
  if (!value) return "";

  return String(value).split("T")[0];
};

export default function UserModal({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}: UserModalProps) {
  const isEditMode = Boolean(initialData?.id);

  const [formData, setFormData] =
    useState<UserFormData>(DEFAULT_FORM_STATE);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isEmitra = formData.role === "emitr";

  const inputClassName =
    "w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const labelClassName =
    "mb-2 block text-sm font-semibold text-gray-700";

  const initialFormState = useMemo<UserFormData>(() => {
    if (!initialData) {
      return DEFAULT_FORM_STATE;
    }

    return {
      name: initialData.name || "",
      email: initialData.email || "",
      phone: normalizeTenDigitPhone(initialData.phone),
      dob: formatDateForInput(initialData.dob),

      role:
        initialData.role === "manager"
          ? "manager"
          : "emitr",

      status: initialData.status || "pending",
      verified:
        initialData.verified || "not_verified",

      emitra_kiosk_code:
        initialData.emitra_kiosk_code || "",

      emitra_sso_id:
        initialData.emitra_sso_id || "",

      emitra_kiosk_name:
        initialData.emitra_kiosk_name || "",

      emitra_owner_name:
        initialData.emitra_owner_name || "",

      emitra_registered_mobile:
        normalizeTenDigitPhone(
          initialData.emitra_registered_mobile
        ),

      emitra_district:
        initialData.emitra_district || "",

      emitra_tehsil:
        initialData.emitra_tehsil || "",

      emitra_city:
        initialData.emitra_city || "",

      emitra_address:
        initialData.emitra_address || "",

      emitra_document:
        initialData.emitra_document || "",
    };
  }, [initialData]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setFormData(initialFormState);
      setError("");
    } else {
      document.body.style.overflow = "unset";
      setFormData(DEFAULT_FORM_STATE);
      setError("");
      setIsLoading(false);
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, initialFormState]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { id, value } = event.target;

    if (
      id === "phone" ||
      id === "emitra_registered_mobile"
    ) {
      setFormData((previous) => ({
        ...previous,
        [id]: value.replace(/\D/g, "").slice(0, 10),
      }));

      setError("");
      return;
    }

    if (id === "role") {
      const selectedRole = value as FormRole;

      setFormData((previous) => ({
        ...previous,
        role: selectedRole,

        ...(selectedRole === "manager"
          ? {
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
          }
          : {}),
      }));

      setError("");
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [id]: value,
    }));

    setError("");
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Full name is required.";
    }

    if (!formData.email.trim()) {
      return "Email address is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      return "Please enter a valid 10-digit Indian phone number.";
    }

    if (!formData.dob) {
      return "Date of birth is required.";
    }

    if (isEmitra) {
      const requiredFields = [
        ["Kiosk code", formData.emitra_kiosk_code],
        ["SSO ID", formData.emitra_sso_id],
        ["Kiosk name", formData.emitra_kiosk_name],
        ["Owner name", formData.emitra_owner_name],
        [
          "Registered mobile number",
          formData.emitra_registered_mobile,
        ],
        ["District", formData.emitra_district],
        ["Tehsil", formData.emitra_tehsil],
        ["City", formData.emitra_city],
        ["Address", formData.emitra_address],
        ["Document URL", formData.emitra_document],
      ];

      const missingField = requiredFields.find(
        ([, value]) => !String(value).trim()
      );

      if (missingField) {
        return `${missingField[0]} is required for eMitra users.`;
      }

      if (
        !/^[6-9]\d{9}$/.test(
          formData.emitra_registered_mobile
        )
      ) {
        return "Please enter a valid eMitra registered mobile number.";
      }
    }

    return null;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) return;

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      const commonPayload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone,
        dob: formData.dob,
        role: formData.role,

        ...(isEmitra
          ? {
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
          }
          : {}),
      };
      /*
       * Create API:
       * status and verified are intentionally not sent.
       *
       * Update API:
       * admin can modify status and verified.
       */
      const payload = isEditMode
        ? {
          ...commonPayload,
          status: formData.status,
          verified: formData.verified,
        }
        : commonPayload;

      const endpoint = isEditMode
        ? `/api/user/${initialData?.id}`
        : "/api/user";

      const response = await baseapi(endpoint, {
        method: isEditMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message ||
          `Unable to ${isEditMode ? "update" : "create"
          } user`
        );
      }

      await onSuccess?.();
    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative flex max-h-[95dvh] w-full max-w-4xl flex-col rounded-t-3xl bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-indigo-500 text-white">
              <UserPlus size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode
                  ? "Update User"
                  : "Create New User"}
              </h2>

              <p className="mt-0.5 text-sm text-gray-500">
                {isEditMode
                  ? "Update user account and verification details"
                  : "Add an eMitra or manager user"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="rounded-full p-2.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-red-500"
                />
                <p className="font-medium">{error}</p>
              </div>
            )}

            <section>
              <h3 className="mb-4 font-bold text-gray-900">
                Basic Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className={labelClassName}
                  >
                    Full Name{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClassName}
                    placeholder="Enter full name"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className={labelClassName}
                  >
                    Phone{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="flex rounded-xl border border-gray-200 bg-gray-50/50 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                    <span className="flex items-center border-r border-gray-200 px-4">
                      +91
                    </span>

                    <input
                      id="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                      inputMode="numeric"
                      className="w-full bg-transparent px-4 py-3 text-sm outline-none"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className={labelClassName}
                  >
                    Email{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClassName}
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label
                    htmlFor="dob"
                    className={labelClassName}
                  >
                    Date of Birth{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleChange}
                    className={inputClassName}
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label
                    htmlFor="role"
                    className={labelClassName}
                  >
                    Role
                  </label>

                  <select
                    id="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={inputClassName}
                    disabled={isLoading}
                  >
                    <option value="emitr">eMitra</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>

                {isEditMode && (
                  <>
                    <div>
                      <label
                        htmlFor="status"
                        className={labelClassName}
                      >
                        Account Status
                      </label>

                      <select
                        id="status"
                        value={formData.status}
                        onChange={handleChange}
                        className={inputClassName}
                        disabled={isLoading}
                      >
                        <option value="pending">
                          Pending
                        </option>
                        <option value="active">Active</option>
                        <option value="disabled">
                          Disabled
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="verified"
                        className={labelClassName}
                      >
                        Verification
                      </label>

                      <select
                        id="verified"
                        value={formData.verified}
                        onChange={handleChange}
                        className={inputClassName}
                        disabled={isLoading}
                      >
                        <option value="not_verified">
                          Not Verified
                        </option>
                        <option value="verified">
                          Verified
                        </option>
                        <option value="rejected">
                          Rejected
                        </option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </section>

            {isEmitra && (
              <section className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
                <div className="mb-5 flex items-start gap-3">
                  <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      eMitra Details
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      All eMitra verification fields are
                      required.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    id="emitra_kiosk_code"
                    label="Kiosk Code"
                    value={formData.emitra_kiosk_code}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <InputField
                    id="emitra_sso_id"
                    label="SSO ID"
                    value={formData.emitra_sso_id}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <InputField
                    id="emitra_kiosk_name"
                    label="Kiosk Name"
                    value={formData.emitra_kiosk_name}
                    onChange={handleChange}
                    disabled={isLoading}
                    icon={<Building2 size={17} />}
                  />

                  <InputField
                    id="emitra_owner_name"
                    label="Owner Name"
                    value={formData.emitra_owner_name}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <div>
                    <label
                      htmlFor="emitra_registered_mobile"
                      className={labelClassName}
                    >
                      Registered Mobile{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="flex rounded-xl border border-gray-200 bg-white">
                      <span className="flex items-center border-r border-gray-200 px-4">
                        +91
                      </span>

                      <input
                        id="emitra_registered_mobile"
                        value={
                          formData.emitra_registered_mobile
                        }
                        onChange={handleChange}
                        maxLength={10}
                        inputMode="numeric"
                        className="w-full bg-transparent px-4 py-3 text-sm outline-none"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <InputField
                    id="emitra_district"
                    label="District"
                    value={formData.emitra_district}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <InputField
                    id="emitra_tehsil"
                    label="Tehsil / Block"
                    value={formData.emitra_tehsil}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <InputField
                    id="emitra_city"
                    label="City / Village"
                    value={formData.emitra_city}
                    onChange={handleChange}
                    disabled={isLoading}
                  />

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="emitra_address"
                      className={labelClassName}
                    >
                      Registered Address{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <MapPin
                        size={18}
                        className="absolute left-4 top-4 text-gray-400"
                      />

                      <textarea
                        id="emitra_address"
                        value={formData.emitra_address}
                        onChange={handleChange}
                        rows={3}
                        className={`${inputClassName} resize-none pl-11`}
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="emitra_document"
                      className={labelClassName}
                    >
                      Document URL{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <FileText
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="emitra_document"
                        type="url"
                        value={formData.emitra_document}
                        onChange={handleChange}
                        className={`${inputClassName} pl-11`}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          <div className="flex shrink-0 flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50/50 p-5 sm:flex-row sm:rounded-b-3xl sm:p-6">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center rounded-xl bg-linear-to-r from-blue-500 to-indigo-500 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isLoading && (
                <Loader2
                  size={17}
                  className="mr-2 animate-spin"
                />
              )}

              {isLoading
                ? "Saving..."
                : isEditMode
                  ? "Update User"
                  : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
}

function InputField({
  id,
  label,
  value,
  disabled,
  icon,
  onChange,
}: InputFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label} <span className="text-red-500">*</span>
      </label>

      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </span>
        )}

        <input
          id={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${icon ? "pl-11" : ""
            }`}
        />
      </div>
    </div>
  );
}