"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FiX,
  FiZap,
  FiTrendingUp,
  FiCheckCircle,
  FiArrowRight,
  FiPercent,
  FiCalendar,
  FiSun,
} from "react-icons/fi";
import { FaCalculator, FaBolt, FaHandHoldingDollar } from "react-icons/fa6";

interface SolarCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CAPACITY_PRESETS = [1, 2, 3, 4, 5];

export default function SolarCalculatorModal({
  isOpen,
  onClose,
}: SolarCalculatorModalProps) {
  // State variables
  const [capacity, setCapacity] = useState<number>(3); // in kW
  const [includeLoan, setIncludeLoan] = useState<boolean>(true);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [interestRate] = useState<number>(7); // 7% PM Surya Ghar concessional rate

  // Close on 'Escape' key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // --- Official PM Surya Ghar Subsidy Calculations ---
  // Approximate benchmark cost: ₹60,000 / kW
  const estimatedTotalCost = capacity * 60000;

  // Central Subsidy Rules:
  // 1 kW = ₹30,000 | 2 kW = ₹60,000 | 3 kW & above = ₹78,000 (Capped)
  let subsidyAmount = 0;
  if (capacity === 1) subsidyAmount = 30000;
  else if (capacity === 2) subsidyAmount = 60000;
  else if (capacity >= 3) subsidyAmount = 78000;

  const netCustomerCost = Math.max(0, estimatedTotalCost - subsidyAmount);

  // Generation & Savings (Avg 120 units per kW/month at ₹7/unit)
  const monthlyGenerationUnits = capacity * 120;
  const estimatedMonthlySavings = monthlyGenerationUnits * 7;

  // Loan EMI Calculation: P * r * (1+r)^n / ((1+r)^n - 1)
  const principal = netCustomerCost;
  const monthlyRate = interestRate / 12 / 100;
  const totalMonths = tenureYears * 12;
  const emi =
    includeLoan && principal > 0
      ? Math.round(
          (principal *
            monthlyRate *
            Math.pow(1 + monthlyRate, totalMonths)) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1)
        )
      : 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop with Smooth Blur */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl transition-all animate-in zoom-in-95 duration-200 z-10 border border-gray-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between bg-[#003865] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-amber-300 shadow-inner">
              <FaCalculator className="text-lg" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold tracking-tight">
                Solar Subsidy & Loan Calculator
              </h3>
              <p className="text-xs text-blue-200/80">
                Official PM Surya Ghar Muft Bijli Yojana Benchmark
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FiX className="text-2xl" />
          </button>
        </div>

        {/* Modal Content Grid */}
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
          
          {/* Left Column: Interactive Inputs (7 Cols) */}
          <div className="space-y-5 lg:col-span-7">
            
            {/* 1. Capacity Selector Slider & Quick Pills */}
            <div className="rounded-2xl border border-gray-100 bg-[#f8fafc] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600">
                  Select Solar Plant Capacity
                </label>
                <span className="rounded-lg bg-[#004b87] px-3.5 py-1 text-sm font-extrabold text-white shadow-xs">
                  {capacity} kW Plant
                </span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={capacity}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCapacity(Number(e.target.value))
                }
                className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-[#004b87]"
              />

              {/* Quick Select Preset Buttons */}
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[11px] font-semibold text-gray-400">Quick:</span>
                <div className="flex gap-1.5">
                  {CAPACITY_PRESETS.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setCapacity(kw)}
                      className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                        capacity === kw
                          ? "bg-[#004b87] text-white shadow-xs"
                          : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {kw} kW
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Generation & Monthly Savings Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#004b87]">
                  <FiZap />
                  <span>Monthly Power</span>
                </div>
                <p className="mt-1 text-base sm:text-lg font-extrabold text-gray-900">
                  ~{monthlyGenerationUnits}{" "}
                  <span className="text-xs font-normal text-gray-500">Units/mo</span>
                </p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <FiTrendingUp />
                  <span>Est. Bill Savings</span>
                </div>
                <p className="mt-1 text-base sm:text-lg font-extrabold text-gray-900">
                  ₹{estimatedMonthlySavings.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-normal text-gray-500">/mo</span>
                </p>
              </div>
            </div>

            {/* 3. Bank Loan & Tenure Settings */}
            <div className="rounded-2xl border border-gray-100 bg-[#f8fafc] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaHandHoldingDollar className="text-[#004b87] text-base" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Include Bank Loan Financing
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIncludeLoan(!includeLoan)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    includeLoan ? "bg-[#004b87]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      includeLoan ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {includeLoan && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                      <FiCalendar /> Loan Tenure
                    </label>
                    <select
                      value={tenureYears}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setTenureYears(Number(e.target.value))
                      }
                      className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700 focus:border-[#004b87] focus:outline-none"
                    >
                      {[1, 2, 3, 5, 7].map((yr) => (
                        <option key={yr} value={yr}>
                          {yr} Years ({yr * 12} Mos)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                      <FiPercent /> Interest Rate
                    </label>
                    <div className="mt-1.5 flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700">
                      <span>{interestRate}% p.a.</span>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-extrabold">
                        Govt Concession
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Financial Summary Card (5 Cols) */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#002747] via-[#003865] to-[#004b87] p-5 sm:p-6 text-white shadow-xl lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-amber-300 border border-white/10">
                <FaBolt className="text-[10px]" /> Instant Cost Breakdown
              </span>

              {/* Breakdown List */}
              <div className="mt-4 space-y-3 border-b border-white/10 pb-4">
                <div className="flex justify-between text-xs text-blue-100">
                  <span>Gross System Cost</span>
                  <span className="font-bold text-white">
                    ₹{estimatedTotalCost.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-emerald-300 font-semibold flex items-center gap-1">
                    <FiCheckCircle /> Govt. Direct Subsidy
                  </span>
                  <span className="font-bold text-emerald-300">
                    - ₹{subsidyAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Net Investment */}
              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-blue-200 font-bold">
                    Effective Net Investment
                  </span>
                  <p className="text-2xl sm:text-3xl font-black text-white">
                    ₹{netCustomerCost.toLocaleString("en-IN")}
                  </p>
                </div>
                {subsidyAmount > 0 && (
                  <span className="rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                    Save ₹{subsidyAmount / 1000}k
                  </span>
                )}
              </div>

              {/* EMI Highlight Box */}
              {includeLoan && (
                <div className="mt-4 rounded-xl bg-white/10 p-3.5 border border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-blue-100">Monthly Bank EMI</span>
                    <span className="text-base font-extrabold text-amber-300">
                      ₹{emi.toLocaleString("en-IN")}
                      <span className="text-[10px] font-normal text-blue-200">/mo</span>
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-blue-100/90 leading-tight">
                    ⚡ Your monthly savings (~₹{estimatedMonthlySavings}) can cover this entire EMI!
                  </p>
                </div>
              )}
            </div>

            {/* Action CTA Button */}
            <div className="mt-6">
              <Link
                href="/apply-solar"
                onClick={onClose}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs sm:text-sm font-bold text-[#003865] shadow-lg hover:bg-amber-300 active:scale-95 transition-all"
              >
                <span>Apply for Solar Subsidy</span>
                <FiArrowRight className="text-sm transition-transform group-hover:translate-x-1" />
              </Link>
              <p className="mt-2 text-center text-[10px] text-blue-200/70">
                *Estimates as per Ministry of New and Renewable Energy (MNRE) guidelines.
              </p>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}