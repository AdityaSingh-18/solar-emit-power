"use client";

import { useEffect, useState } from "react";
import { BASE_URL } from "../constants/api";
export default function SolarQueryForm() {
    const [isOpen, setIsOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        mobile: "",
        email: "",
        city: "",
        description: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Prevent background scrolling when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Please enter your name";
        }

        if (!formData.mobile.trim()) {
            newErrors.mobile = "Please enter your mobile number";
        } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
            newErrors.mobile = "Enter a valid 10-digit mobile number";
        }

        if (
            formData.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = "Enter a valid email address";
        }

        if (!formData.city.trim()) {
            newErrors.city = "Please enter your city/location";
        }

        if (!formData.description.trim()) {
            newErrors.description = "Please describe your query";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Clear previous API error
        setSubmitError("");

        // Frontend validation
        if (!validate()) {
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await fetch(
                `${BASE_URL}/api/solarQuery`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: formData.name.trim(),
                        mobile: formData.mobile.trim(),
                        email: formData.email.trim() || null,
                        city: formData.city.trim(),
                        description: formData.description.trim(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to submit your query. Please try again."
                );
            }

            console.log("Solar Query:", result.data);

            // Success
            setSubmitted(true);

            // Clear form
            setFormData({
                name: "",
                mobile: "",
                email: "",
                city: "",
                description: "",
            });

            // Clear validation errors
            setErrors({});
        } catch (error) {
            console.error("Solar Query Submit Error:", error);

            if (error instanceof Error) {
                setSubmitError(error.message);
            } else {
                setSubmitError(
                    "Something went wrong. Please try again."
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

   const closeModal = () => {
    setIsOpen(false);
    setSubmitted(false);
    setSubmitError("");
    setErrors({});
};

    return (
        <>
            {/* Open Modal Button */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="rounded-lg bg-[#0b3c68] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#052a4b]"
            >
                Query?
            </button>

            {/* Modal */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            closeModal();
                        }
                    }}
                >

                    {/* Modal Box */}
                    <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        {/* Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Solar Query
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Tell us about your requirement
                                </p>
                            </div>

                            {/* Close Button */}
                            <button
                                type="button"
                                onClick={closeModal}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-2xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                            >
                                ×
                            </button>
                        </div>
                        {submitError && (
                            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                <div className="flex items-start gap-2">
                                    <span className="mt-0.5 font-bold">!</span>

                                    <div>
                                        <p className="font-semibold">
                                            Unable to submit your query
                                        </p>

                                        <p className="mt-1">
                                            {submitError}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                        {/* Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="p-6 sm:p-8"
                        >
                            {/* Success */}
                            {submitted && (
                                <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-[#052a4b]">
                                    Your query has been submitted successfully.
                                    Our team will contact you shortly.
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                {/* Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Name <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100 ${errors.name
                                            ? "border-red-500"
                                            : "border-gray-300"
                                            }`}
                                    />

                                    {errors.name && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                {/* Mobile */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Mobile Number{" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        name="mobile"
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                        value={formData.mobile}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(
                                                /\D/g,
                                                ""
                                            );

                                            setFormData((prev) => ({
                                                ...prev,
                                                mobile: value,
                                            }));

                                            setErrors((prev) => ({
                                                ...prev,
                                                mobile: "",
                                            }));
                                        }}
                                        placeholder="10-digit mobile number"
                                        className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100 ${errors.mobile
                                            ? "border-red-500"
                                            : "border-gray-300"
                                            }`}
                                    />

                                    {errors.mobile && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.mobile}
                                        </p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Email{" "}
                                        <span className="text-xs text-gray-400">
                                            (Optional)
                                        </span>
                                    </label>

                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                        className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100 ${errors.email
                                            ? "border-red-500"
                                            : "border-gray-300"
                                            }`}
                                    />

                                    {errors.email && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* City */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        City / Location{" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        name="city"
                                        type="text"
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder="Enter your city"
                                        className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100 ${errors.city
                                            ? "border-red-500"
                                            : "border-gray-300"
                                            }`}
                                    />

                                    {errors.city && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.city}
                                        </p>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Query Description{" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <textarea
                                        name="description"
                                        rows={4}
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Describe your solar requirement or query..."
                                        className={`w-full resize-none rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-[#0b3c68] focus:ring-2 focus:ring-blue-100 ${errors.description
                                            ? "border-red-500"
                                            : "border-gray-300"
                                            }`}
                                    />

                                    {errors.description && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                {/* Submit */}
                                <div className="sm:col-span-2 pt-2">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full rounded-lg bg-[#0b3c68] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#052a4b] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isSubmitting ? "Submitting..." : "Submit Query"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}