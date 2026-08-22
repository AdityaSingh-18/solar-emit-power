"use client";

import React from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCheck,
  FaFileInvoice,
  FaIdCard,
  FaBuildingColumns,
  FaHouseCircleCheck,
  FaShieldHalved,
  FaCircleCheck,
} from "react-icons/fa6";
import { FiCheckCircle, FiFileText, FiInfo, FiUploadCloud } from "react-icons/fi";

interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  whyNeeded: string;
  icon: React.ComponentType<{ className?: string }>;
  acceptedFormats: string;
}

const REQUIRED_DOCUMENTS: DocumentItem[] = [
  {
    id: "01",
    title: "Latest Electricity Bill",
    subtitle: "Past 1–3 months bill copy",
    whyNeeded: "To verify your Consumer Number (CA Number), Discom zone, and sanctioned electrical load.",
    icon: FaFileInvoice,
    acceptedFormats: "PDF / Clear Photo",
  },
  {
    id: "02",
    title: "Aadhaar Card",
    subtitle: "Front & Back Copy",
    whyNeeded: "Mandatory KYC proof of the consumer named on the electricity bill.",
    icon: FaIdCard,
    acceptedFormats: "PDF / Clear Photo",
  },
  {
    id: "03",
    title: "Bank Passbook / Cheque",
    subtitle: "Cancelled Cheque or First Page",
    whyNeeded: "Where the ₹78,000 Government Subsidy (DBT) will be credited directly by the Ministry.",
    icon: FaBuildingColumns,
    acceptedFormats: "PDF / Clear Photo",
  },
  {
    id: "04",
    title: "Rooftop Ownership / Photo",
    subtitle: "Clear photo of your roof space",
    whyNeeded: "To check solar shadow feasibility and confirm space availability (min. 100 sq.ft).",
    icon: FaHouseCircleCheck,
    acceptedFormats: "Clear Rooftop Photo",
  },
];

const ELIGIBILITY_POINTS = [
  "Indian Citizen owning a residential pucca house / independent roof.",
  "Active residential electricity connection with no pending disputes.",
  "Adequate unshaded shadow-free rooftop area (minimum 100 sq.ft for 1 kW).",
  "Has not claimed central solar subsidy on the same connection before.",
];

export default function DocumentChecklistSection() {
  return (
    <section className="bg-gradient-to-b from-white via-[#f4f8fb]/60 to-white py-14 sm:py-18 lg:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0077c8]/30 bg-[#0077c8]/10 px-3.5 py-1 text-xs font-semibold text-[#004b87]">
            <FiFileText className="text-[#0077c8]" />
            <span>Paperless & 100% Online Application</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
            Only 4 Simple Documents Needed to Apply
          </h2>
          
          <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
            No physical branch visits or stamp paper needed. Just upload photos of these 4 documents and our team handles the rest.
          </p>
        </div>

        {/* 4 Documents Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REQUIRED_DOCUMENTS.map((doc) => {
            const Icon = doc.icon;
            return (
              <div
                key={doc.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#e2edf6] bg-white p-6 shadow-xs transition-all duration-300 hover:border-[#004b87] hover:shadow-lg"
              >
                <div>
                  {/* Step Index & Icon */}
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004b87]/10 text-[#004b87] transition-colors group-hover:bg-[#004b87] group-hover:text-white shadow-2xs">
                      <Icon className="text-xl" />
                    </div>
                    <span className="text-xs font-black tracking-wider text-[#0077c8]/40 group-hover:text-[#004b87]">
                      DOC #{doc.id}
                    </span>
                  </div>

                  {/* Title */}
                  <div className="mt-5">
                    <h3 className="text-base font-bold text-[#003865]">
                      {doc.title}
                    </h3>
                    <p className="text-xs font-semibold text-gray-500 mt-0.5">
                      {doc.subtitle}
                    </p>
                  </div>

                  {/* Why it's needed */}
                  <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                    {doc.whyNeeded}
                  </p>
                </div>

                {/* Accepted Format Pill */}
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] font-medium text-gray-500">
                  <span className="flex items-center gap-1 text-[#004b87]">
                    <FiUploadCloud /> Format:
                  </span>
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-gray-700 font-semibold">
                    {doc.acceptedFormats}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Eligibility Criteria & Pro Tip Box */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          {/* Eligibility Checklist (8 Cols) */}
          <div className="rounded-2xl border border-[#cbe0f0] bg-white p-6 sm:p-7 shadow-xs lg:col-span-8">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3 mb-4">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <FaCircleCheck className="text-sm" />
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#003865]">
                Who is Eligible for PM Surya Ghar Subsidy?
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-700">
              {ELIGIBILITY_POINTS.map((point) => (
                <div key={point} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mt-0.5">
                    <FaCheck className="text-[10px]" />
                  </span>
                  <span className="leading-snug">{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Tip Box (4 Cols) */}
          <div className="rounded-2xl bg-gradient-to-br from-[#003865] to-[#004b87] p-6 text-white shadow-md flex flex-col justify-between lg:col-span-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <FiInfo className="text-base" />
                <span>Expert Application Tip</span>
              </div>
              <p className="mt-2.5 text-xs text-blue-100 leading-relaxed">
                Ensure the <strong>name on your Aadhaar Card matches your Bank Passbook</strong> to prevent DBT subsidy payment hold-ups by the Ministry.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15">
              <Link
                href="/apply-solar"
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-xs font-bold text-[#004b87] shadow-sm hover:bg-blue-50 transition-all active:scale-95"
              >
                <span>Upload Documents & Apply</span>
                <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}