"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaHandshake,
  FaBolt,
  FaArrowRight,
  FaIndianRupeeSign,
  FaWallet,
  FaChartLine,
  FaShieldHalved,
  FaFileCircleCheck,
} from "react-icons/fa6";
import { FiCheckCircle, FiGrid, FiDownload, FiUsers, FiArrowUpRight } from "react-icons/fi";

const PARTNER_BENEFITS = [
  {
    title: "Highest Industry Payouts",
    desc: "Earn between ₹1,500 to ₹5,000 directly credited on every completed consumer file.",
    icon: FaIndianRupeeSign,
  },
  {
    title: "Dedicated Partner Dashboard",
    desc: "Track consumer loan approvals, subsidy status, and commissions in real-time.",
    icon: FiGrid,
  },
  {
    title: "Zero Installation Headache",
    desc: "You only collect basic documents; our certified engineers handle installation & meter sync.",
    icon: FaFileCircleCheck,
  },
  {
    title: "Free Kiosk Marketing Kit",
    desc: "Get official PM Surya Ghar banners, standees, and brochures for your shop/center.",
    icon: FiUsers,
  },
];

export default function PartnerEarningsSection() {
  const [filesCount, setFilesCount] = useState<number>(10);

  // Dynamic monthly earning estimation
  const estimatedEarnings = filesCount * 3000;

  return (
    <section className="bg-white py-14 sm:py-18 lg:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        
        {/* Main Feature Container */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#003865] via-[#004b87] to-[#002747] p-6 sm:p-10 lg:p-14 text-white shadow-2xl">
          
          {/* Subtle Watermark Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

          <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
            
            {/* Left 7 Columns: Partner Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Partner Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <FaHandshake className="text-sm" />
                <span>E-Mitra & CSC VLE Authorized Channel</span>
              </div>

              {/* Headline */}
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                Turn Your Kiosk into a Solar Center &{" "}
                <span className="text-amber-300">Earn ₹1,500 – ₹5,000</span> per File
              </h2>

              <p className="text-xs sm:text-sm text-blue-100 font-normal leading-relaxed max-w-xl">
                Help consumers in your locality get 300 units of free power under PM Surya Ghar. You submit the basic documents on our portal — our team handles loan approvals, DISCOM net-metering, and rooftop setup.
              </p>

              {/* 4 Partner Benefits Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {PARTNER_BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="flex items-start gap-3 rounded-xl bg-white/10 p-3.5 border border-white/10 backdrop-blur-xs"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-[#003865] font-bold text-sm shadow-xs">
                        <Icon />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">
                          {benefit.title}
                        </h4>
                        <p className="text-[11px] text-blue-100 mt-0.5 leading-snug">
                          {benefit.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                <Link
                  href="/Elogin"
                  className="group flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-xs sm:text-sm font-bold text-[#003865] shadow-lg hover:bg-amber-300 active:scale-95 transition-all"
                >
                  <FaBolt className="text-[#003865]" />
                  <span>Register as Partner / Login</span>
                  <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/partner-benefits"
                  className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/5 px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <FiDownload className="text-sm" />
                  <span>Commission Slab Chart</span>
                </Link>
              </div>

            </div>

            {/* Right 5 Columns: Interactive Partner Income Calculator Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white p-6 sm:p-7 text-gray-900 shadow-2xl border border-white/20">
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#004b87]">
                      Monthly Income Estimator
                    </span>
                    <h3 className="text-base font-bold text-[#003865]">
                      How Much Can You Earn?
                    </h3>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <FaWallet />
                  </span>
                </div>

                {/* Interactive Slider */}
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-gray-600">Files Processed / Month:</span>
                    <span className="rounded-md bg-blue-50 px-3 py-1 font-bold text-[#004b87] border border-[#cbe0f0]">
                      {filesCount} Files
                    </span>
                  </div>

                  <input
                    type="range"
                    min="3"
                    max="50"
                    step="1"
                    value={filesCount}
                    onChange={(e) => setFilesCount(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#004b87]"
                  />

                  <div className="flex justify-between text-[10px] text-gray-400 font-medium">
                    <span>3 Files</span>
                    <span>25 Files</span>
                    <span>50+ Files</span>
                  </div>
                </div>

                {/* Earnings Highlight Box */}
                <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#f0f6fa] to-[#e4eff7] p-4 text-center border border-[#cbe0f0]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#004b87]">
                    Estimated Extra Monthly Income
                  </span>
                  <p className="mt-1 text-3xl font-black text-[#003865]">
                    ₹{estimatedEarnings.toLocaleString("en-IN")}/-
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500 font-medium">
                    Based on average payout of ₹3,000 per 2kW/3kW installation.
                  </p>
                </div>

                {/* Quick 3-Step Process */}
                <div className="mt-4 space-y-2 text-xs font-medium text-gray-600 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-emerald-600 shrink-0" />
                    <span>Collect 4 simple consumer documents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-emerald-600 shrink-0" />
                    <span>Submit lead on your E-Mitra Solar Portal</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-emerald-600 shrink-0" />
                    <span>Get direct commission payout into your account</span>
                  </div>
                </div>

                {/* Card CTA */}
                <div className="mt-5">
                  <Link
                    href="/Elogin"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#004b87] py-3 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-[#003865] active:scale-95 transition-all"
                  >
                    <span>Create Free Partner Account</span>
                    <FiArrowUpRight className="text-sm" />
                  </Link>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}