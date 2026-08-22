"use client";

import React from "react";
import Link from "next/link";
import {
  FaBolt,
  FaCheck,
  FaArrowRight,
  FaIndianRupeeSign,
  FaHouseSignal,
  FaShieldHalved,
} from "react-icons/fa6";
import { FiCheckCircle, FiSun, FiLayers } from "react-icons/fi";

interface SolarPackage {
  capacity: string;
  recommendedFor: string;
  roofArea: string;
  monthlyUnits: string;
  grossCost: number;
  subsidy: number;
  netCost: number;
  monthlyEmi: number;
  isPopular?: boolean;
}

const SOLAR_PACKAGES: SolarPackage[] = [
  {
    capacity: "1 kW System",
    recommendedFor: "Small Homes (1-2 Rooms)",
    roofArea: "approx 100 sq.ft",
    monthlyUnits: "120 - 150 Units",
    grossCost: 60000,
    subsidy: 30000,
    netCost: 30000,
    monthlyEmi: 595,
  },
  {
    capacity: "2 kW System",
    recommendedFor: "Medium Homes (2-3 BHK)",
    roofArea: "approx 200 sq.ft",
    monthlyUnits: "240 - 300 Units",
    grossCost: 120000,
    subsidy: 60000,
    netCost: 60000,
    monthlyEmi: 1190,
  },
  {
    capacity: "3 kW System",
    recommendedFor: "Standard Households (300 Units Free)",
    roofArea: "approx 300 sq.ft",
    monthlyUnits: "360 - 450 Units",
    grossCost: 180000,
    subsidy: 78000,
    netCost: 102000,
    monthlyEmi: 1990,
    isPopular: true,
  },
];

export default function SubsidySlabSection() {
  return (
    <section className="bg-[#f8fafc] py-14 sm:py-18 lg:py-20 border-b border-gray-200/80">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0077c8]/30 bg-[#0077c8]/10 px-3.5 py-1 text-xs font-semibold text-[#004b87]">
            <FiSun className="text-amber-500" />
            <span>Official MNRE Subsidy Structure</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
            Choose the Right Solar Plant for Your Home
          </h2>
          
          <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
            Get maximum government subsidy transferred directly to your bank account (DBT) with guaranteed 7% low-interest bank finance.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 items-stretch">
          {SOLAR_PACKAGES.map((pkg) => (
            <div
              key={pkg.capacity}
              className={`relative flex flex-col justify-between rounded-2xl bg-white p-6 sm:p-7 transition-all duration-300 ${
                pkg.isPopular
                  ? "border-2 border-[#004b87] shadow-xl ring-4 ring-[#004b87]/10"
                  : "border border-gray-200 shadow-sm hover:border-[#0077c8]/40 hover:shadow-md"
              }`}
            >
              {/* Popular Badge */}
              {pkg.isPopular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#004b87] px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
                  Most Recommended by Govt
                </span>
              )}

              <div>
                {/* Header */}
                <div className="border-b border-gray-100 pb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#003865]">
                      {pkg.capacity}
                    </h3>
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#004b87]">
                      {pkg.roofArea}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {pkg.recommendedFor}
                  </p>
                </div>

                {/* Price and Subsidy Breakdown */}
                <div className="py-4 space-y-2.5">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Estimated Gross Cost</span>
                    <span className="font-semibold text-gray-700">
                      ₹{pkg.grossCost.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-emerald-700 flex items-center gap-1">
                      <FiCheckCircle /> Govt. Direct Subsidy
                    </span>
                    <span className="font-bold text-emerald-700">
                      - ₹{pkg.subsidy.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Net Payable Highlight */}
                  <div className="mt-3 rounded-xl bg-[#eef6fc] p-3 border border-[#cbe0f0]">
                    <span className="text-[11px] uppercase font-bold tracking-wider text-[#004b87]">
                      Your Effective Investment
                    </span>
                    <div className="flex items-baseline justify-between mt-0.5">
                      <span className="text-2xl font-black text-[#003865]">
                        ₹{pkg.netCost.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-600">
                        EMI: ₹{pkg.monthlyEmi}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Key Benefits List */}
                <div className="mt-2 space-y-2 border-t border-gray-100 pt-4 text-xs font-medium text-gray-700">
                  <div className="flex items-center gap-2">
                    <FaCheck className="text-emerald-600 text-xs shrink-0" />
                    <span>Monthly Power: <strong>{pkg.monthlyUnits}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCheck className="text-emerald-600 text-xs shrink-0" />
                    <span>25-Year Panel Performance Warranty</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCheck className="text-emerald-600 text-xs shrink-0" />
                    <span>Net-Meter & DISCOM Synchronization</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <Link
                  href="/apply-solar"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all ${
                    pkg.isPopular
                      ? "bg-[#004b87] text-white shadow-md hover:bg-[#003865] active:scale-95"
                      : "bg-gray-100 text-gray-700 hover:bg-[#004b87] hover:text-white"
                  }`}
                >
                  <span>Apply for {pkg.capacity}</span>
                  <FaArrowRight className="text-xs" />
                </Link>
              </div>

            </div>
          ))}
        </div>

        {/* Bottom Guarantee Banner */}
        <div className="mt-10 rounded-2xl bg-white border border-[#cbe0f0] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FaShieldHalved className="text-lg" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#003865]">
                Need a bigger capacity (5 kW – 10 kW) or Commercial Solar?
              </p>
              <p className="text-[11px] text-gray-500">
                Custom commercial packages available with net-metering and fast DISCOM approvals.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="shrink-0 rounded-xl border border-[#004b87] px-4 py-2 text-xs font-bold text-[#004b87] hover:bg-blue-50 transition-colors"
          >
            Request Custom Quotation
          </Link>
        </div>

      </div>
    </section>
  );
}