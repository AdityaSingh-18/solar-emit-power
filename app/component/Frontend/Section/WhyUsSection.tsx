"use client";

import React from "react";
import Link from "next/link";
import {
  FaCheck,
  FaXmark,
  FaBolt,
  FaArrowRight,
  FaShieldHalved,
} from "react-icons/fa6";
import { FiAlertTriangle, FiCheckCircle, FiClock, FiHelpCircle } from "react-icons/fi";

interface ComparisonRow {
  feature: string;
  alone: string;
  withUs: string;
  highlight?: boolean;
}

const COMPARISON_DATA: ComparisonRow[] = [
  {
    feature: "Government Portal Filing",
    alone: "Complex technical forms with high rejection risk due to mismatched sanctioned load or electricity bill errors.",
    withUs: "100% assisted, error-free registration on the official PM Surya Ghar portal by solar experts.",
  },
  {
    feature: "7% Bank Loan Approval",
    alone: "Multiple bank visits, lengthy manual paperwork, collateral demands, and frequent loan rejections.",
    withUs: "Direct tie-ups with nationalized banks for fast, collateral-free paperless approvals at ~7% interest.",
    highlight: true,
  },
  {
    feature: "Solar Hardware Quality",
    alone: "Risk of uncertified local vendors installing substandard or non-DCR solar panels without genuine warranties.",
    withUs: "Strictly MNRE-approved Tier-1 DCR solar modules with genuine 25-Year manufacturer performance warranty.",
  },
  {
    feature: "DISCOM Net-Metering",
    alone: "Months of running after electricity board officers for site inspection and net-meter commissioning.",
    withUs: "Complete end-to-end DISCOM liaisoning handled by our certified engineers for fast net-meter setup.",
  },
  {
    feature: "₹78,000 Subsidy Release (DBT)",
    alone: "Subsidies often get stuck for 6–12 months due to improper vendor reports or delayed PCR uploads.",
    withUs: "Rapid commissioning reports ensure DBT subsidy is deposited directly into your bank within 30 days.",
    highlight: true,
  },
  {
    feature: "Post-Installation Support",
    alone: "Unresponsive local contractors with zero after-sales maintenance or warranty claim assistance.",
    withUs: "Dedicated support team, 5-year free system maintenance, and real-time generation monitoring.",
  },
];

export default function WhyUsSection() {
  return (
    <section className="bg-white py-14 sm:py-18 lg:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0077c8]/30 bg-[#0077c8]/10 px-3.5 py-1 text-xs font-semibold text-[#004b87]">
            <FiHelpCircle className="text-[#0077c8]" />
            <span>Why Go Solar With Us?</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
            Applying on Your Own vs Our Managed Service
          </h2>
          
          <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
            See why thousands of households choose our guided assistance to avoid government rejections, vendor delays, and stuck subsidies.
          </p>
        </div>

        {/* Side-by-Side Comparison Container */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-gray-200 shadow-lg bg-white">
          
          {/* Table Header Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-gray-200 text-center font-bold">
            <div className="hidden md:block md:col-span-4 bg-gray-50/80 p-4 text-left text-xs uppercase tracking-wider text-gray-500">
              Key Journey Milestones
            </div>

            <div className="md:col-span-4 bg-rose-50/50 p-4 text-rose-800 border-t md:border-t-0 md:border-l border-rose-100 flex items-center justify-center gap-2">
              <FiAlertTriangle className="text-rose-600 text-sm" />
              <span className="text-xs sm:text-sm">Applying on Your Own (Unassisted)</span>
            </div>

            <div className="md:col-span-4 bg-[#004b87] p-4 text-white flex items-center justify-center gap-2 shadow-inner">
              <FiCheckCircle className="text-amber-300 text-sm" />
              <span className="text-xs sm:text-sm font-extrabold">Our Assisted Service (Zero Headache)</span>
            </div>
          </div>

          {/* Comparison Rows */}
          <div className="divide-y divide-gray-100">
            {COMPARISON_DATA.map((item, idx) => (
              <div
                key={item.feature}
                className={`grid grid-cols-1 md:grid-cols-12 transition-colors ${
                  item.highlight ? "bg-blue-50/20" : idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                }`}
              >
                {/* Feature Title (Mobile + Desktop) */}
                <div className="md:col-span-4 p-4 sm:p-5 flex items-center gap-2 border-b md:border-b-0 border-gray-100">
                  <span className="flex h-2 w-2 rounded-full bg-[#0077c8]" />
                  <h4 className="text-xs sm:text-sm font-bold text-[#003865]">
                    {item.feature}
                  </h4>
                </div>

                {/* Doing It Alone Column */}
                <div className="md:col-span-4 p-4 sm:p-5 bg-rose-50/20 md:border-l border-rose-100/60 flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 mt-0.5">
                    <FaXmark className="text-[10px]" />
                  </span>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {item.alone}
                  </p>
                </div>

                {/* With Us Column */}
                <div className="md:col-span-4 p-4 sm:p-5 bg-blue-50/30 md:border-l border-blue-100 flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#004b87] text-white mt-0.5 shadow-2xs">
                    <FaCheck className="text-[10px] text-amber-300" />
                  </span>
                  <p className="text-xs font-semibold text-gray-800 leading-relaxed">
                    {item.withUs}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Bottom CTA Card */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-[#003865] via-[#004b87] to-[#003865] p-6 sm:p-8 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-300 border border-white/10">
              <FaBolt className="text-[10px]" /> Fast-Track Subsidy Approval
            </span>
            <h3 className="text-lg sm:text-2xl font-bold tracking-tight">
              Ready to Switch to Solar Without the Bureaucracy?
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 font-normal">
              Join thousands of Indian families saving up to ₹40,000 every year with PM Surya Ghar.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/apply-solar"
              className="group flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-xs sm:text-sm font-bold text-[#004b87] shadow-md hover:bg-blue-50 transition-all active:scale-95"
            >
              <span>Get Free Solar Assessment</span>
              <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/calculator"
              className="flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <span>Calculate Loan EMI</span>
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}