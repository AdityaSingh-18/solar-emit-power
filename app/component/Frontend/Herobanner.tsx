"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FaBolt,
  FaArrowRight,
  FaCircleCheck,
  FaShieldHalved,
  FaBuildingColumns,
  FaIndianRupeeSign,
  FaSun,
} from "react-icons/fa6";
import { FiZap, FiAward, FiArrowUpRight, FiCheckCircle } from "react-icons/fi";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f4f8fb] via-white to-[#f4f8fb] border-b border-[#e2edf6]">
      {/* Background Subtle Watermark Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#004b870f_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-12 lg:py-16">
        
        {/* ========================================================================= */}
        {/* TOP ROW: MAIN BANNER (Value Proposition Left + Solar Image Right)         */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          
          {/* LEFT 7 COLUMNS: High-Impact Clean Value Prop */}
          <div className="lg:col-span-7 flex flex-col space-y-5">
            
            {/* National Scheme Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0077c8]/30 bg-[#0077c8]/10 px-3.5 py-1.5 text-xs font-semibold text-[#004b87] w-fit">
              <span className="flex h-2 w-2 rounded-full bg-[#0077c8] animate-pulse" />
              <span>PM Surya Ghar: Muft Bijli Yojana</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#003865] tracking-tight leading-[1.18]">
              Switch to Rooftop Solar & Get up to{" "}
              <span className="text-[#0077c8]">₹78,000 Govt Subsidy</span>
            </h1>

            {/* Clean Sub-headline */}
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl font-normal">
              Enjoy up to <strong>300 units of free electricity every month</strong>. We take care of your entire solar journey — from official portal registration and low-interest bank loans to rooftop installation and direct subsidy transfer.
            </p>

            {/* 4 Feature Checklist Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs sm:text-sm font-medium text-gray-700">
              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 border border-[#e2edf6] shadow-2xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <FaCircleCheck className="text-xs" />
                </span>
                <span>Direct DBT Subsidy up to <strong>₹78,000/-</strong></span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 border border-[#e2edf6] shadow-2xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#004b87]">
                  <FaCircleCheck className="text-xs" />
                </span>
                <span>300 Units of Free Power Monthly</span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 border border-[#e2edf6] shadow-2xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <FaCircleCheck className="text-xs" />
                </span>
                <span>Collateral-Free Loan at ~7% Interest</span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-white p-3 border border-[#e2edf6] shadow-2xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#004b87]">
                  <FaCircleCheck className="text-xs" />
                </span>
                <span>25-Year Panel Performance Warranty</span>
              </div>
            </div>

            {/* Action CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/apply-solar"
                className="group flex items-center gap-2 rounded-xl bg-[#004b87] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#004b87]/20 hover:bg-[#003865] active:scale-95 transition-all"
              >
                <FaBolt className="text-amber-300" />
                <span>Apply for Solar Subsidy</span>
                <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/calculator"
                className="flex items-center gap-2 rounded-xl border-2 border-[#004b87] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#004b87] hover:bg-[#004b87]/5 active:scale-95 transition-all shadow-2xs"
              >
                <FaSun className="text-amber-500 text-sm" />
                <span>Check Savings & Loan EMI</span>
                <FiArrowUpRight className="text-xs" />
              </Link>
            </div>

            {/* Zero Hassle Guarantee Note */}
            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium pt-1">
              <FaShieldHalved className="text-[#0077c8] text-sm" />
              <span>100% Hassle-Free: Full portal paperwork & DISCOM net-metering handled for you.</span>
            </div>

          </div>

          {/* RIGHT 5 COLUMNS: Clean Solar Rooftop Image with Floating Badges */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              
              {/* Image Container */}
              <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-[430px] w-full overflow-hidden rounded-3xl border-4 border-white shadow-2xl bg-slate-100">
                <Image
                  src="/images/banner.png"
                  alt="PM Surya Ghar Rooftop Solar Installation"
                  fill
                  className="object-cover object-center"
                  priority
                />

                {/* Dark Gradient Overlay for Badges readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-black/20" />

                {/* Top-Left Floating Badge: Scheme Verified */}
                <div className="absolute top-4 left-4 rounded-xl bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-lg border border-white/40 flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-extrabold text-[#003865]">
                    Govt. Subsidy Approved
                  </span>
                </div>

                {/* Bottom Floating Glass Card: Direct Savings Callout */}
                <div className="absolute bottom-4 inset-x-4 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-xl border border-white/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#004b87] text-amber-300 shadow-xs">
                      <FaBolt className="text-base" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-wider text-gray-500">
                        Central DBT Subsidy
                      </p>
                      <p className="text-sm sm:text-base font-black text-[#003865]">
                        ₹78,000 Direct Credit
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    30 Days Transfer
                  </span>
                </div>
              </div>

              {/* Decorative Subtle Background Glow */}
              <div className="absolute -bottom-4 -right-4 -z-10 h-64 w-64 rounded-full bg-[#0077c8]/15 blur-3xl" />
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* BOTTOM ROW: TRUST & STATS STRIP                                           */}
        {/* ========================================================================= */}
        <div className="mt-12 rounded-2xl bg-[#004b87] p-5 sm:p-6 text-white shadow-lg">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            
            {/* Metric 1 */}
            <div className="flex items-center gap-3.5 pt-4 sm:pt-0 sm:px-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <FaIndianRupeeSign className="text-lg" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-black text-white">
                  ₹78,000 Direct Subsidy
                </p>
                <p className="text-xs text-blue-100 font-medium">
                  Direct Bank Transfer (DBT)
                </p>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="flex items-center gap-3.5 pt-4 sm:pt-0 sm:px-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <FiZap className="text-lg" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-black text-white">
                  300 Free Units / Mo
                </p>
                <p className="text-xs text-blue-100 font-medium">
                  Zero monthly electricity bills
                </p>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="flex items-center gap-3.5 pt-4 sm:pt-0 sm:px-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
                <FaBuildingColumns className="text-lg" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-black text-white">
                  7% Collateral-Free Loan
                </p>
                <p className="text-xs text-blue-100 font-medium">
                  Easy EMI covered by savings
                </p>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="flex items-center gap-3.5 pt-4 sm:pt-0 sm:px-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
                <FiAward className="text-lg" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-black text-white">
                  25-Year Panel Warranty
                </p>
                <p className="text-xs text-blue-100 font-medium">
                  MNRE approved Tier-1 hardware
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}