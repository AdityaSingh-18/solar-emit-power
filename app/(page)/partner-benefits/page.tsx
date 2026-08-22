"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaHandshake,
  FaWallet,
  FaBolt,
  FaCertificate,
  FaShop,
  FaMoneyBillTransfer,
  FaIndianRupeeSign,
  FaArrowRight,
  FaCircleCheck,
  FaFileLines,
  FaShieldHalved,
  FaBuildingColumns,
} from "react-icons/fa6";
import {
  FiCheck,
  FiGrid,
  FiLock,
  FiClock,
  FiDownload,
  FiArrowUpRight,
  FiAward,
  FiTrendingUp,
} from "react-icons/fi";

const STARTER_KIT_FEATURES = [
  {
    title: "Dedicated Partner ERP Portal",
    desc: "Complete access to submit consumer solar files, monitor real-time DISCOM approvals, and manage wallet commissions.",
    icon: FiGrid,
  },
  {
    title: "Authorized Kiosk Display Board",
    desc: "Official PM Surya Ghar & Emit Power branded shop board / flex design template to display outside your center.",
    icon: FaShop,
  },
  {
    title: "Official Marketing Brochures",
    desc: "High-converting physical & digital customer pamphlets explaining the ₹78,000 subsidy & 300 free units.",
    icon: FaFileLines,
  },
  {
    title: "Authorized Partner Certificate",
    desc: "Downloadable digital certificate bearing your unique Partner Center ID and district authorization stamp.",
    icon: FaCertificate,
  },
];

const WALLET_STEPS = [
  {
    step: "01",
    title: "Fill Consumer Solar Form",
    desc: "Partner collects 4 basic customer documents and submits the application inside the portal.",
    badge: "Instant Action",
  },
  {
    step: "02",
    title: "Commission Added to Wallet",
    desc: "Commission is instantly credited into your Partner Wallet as 'Locked Balance' upon submission.",
    badge: "Instant Wallet Credit",
  },
  {
    step: "03",
    title: "We Complete Installation",
    desc: "Our team handles technical feasibility, 7% loan approval, rooftop installation, and net-metering.",
    badge: "100% Handled By Us",
  },
  {
    step: "04",
    title: "One-Click Bank Withdrawal",
    desc: "Once the plant is commissioned, balance unlocks. Request direct withdrawal to your bank account / UPI.",
    badge: "Direct Bank Transfer",
  },
];

const COMMISSION_SLABS = [
  {
    capacity: "1 kW Solar Plant",
    customerSubsidy: "₹30,000",
    partnerEarning: "₹1,500",
    suitability: "Small homes (1-2 Rooms)",
  },
  {
    capacity: "2 kW Solar Plant",
    customerSubsidy: "₹60,000",
    partnerEarning: "₹2,500",
    suitability: "Medium homes (2-3 BHK)",
  },
  {
    capacity: "3 kW to 10 kW Plant",
    customerSubsidy: "₹78,000",
    partnerEarning: "₹3,500 – ₹5,000",
    suitability: "Standard & Commercial (Best Value)",
    highlight: true,
  },
];

export default function PartnerBenefitsPage() {
  const [filesCount, setFilesCount] = useState<number>(10);
  const estimatedMonthlyIncome = filesCount * 3000;

  return (
    <main className="min-h-screen bg-[#f4f8fb] text-gray-800">
      
      {/* ========================================================================= */}
      {/* 1. HERO SECTION: ₹1,100 SPECIAL PARTNER ONBOARDING OFFER                  */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#002747] via-[#003865] to-[#004b87] text-white py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-12 border-b border-[#002747]">
        {/* Subtle Watermark Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
            
            {/* Left 7 Cols: Pitch */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 backdrop-blur-xs">
                <FaHandshake className="text-sm" />
                <span>E-Mitra & CSC VLE Official Solar Partnership</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Get Your Authorized Solar Partner Portal at Just{" "}
                <span className="text-amber-300">₹1,100/-</span> Only
              </h1>

              <p className="text-xs sm:text-base text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                Transform your kiosk into an authorized Green Energy Center. Register consumers for PM Surya Ghar, receive a complete physical & digital branding kit, and earn <strong>₹1,500 – ₹5,000 commission</strong> on every single file.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/Elogin"
                  className="group flex items-center gap-2 rounded-xl bg-amber-400 px-7 py-3.5 text-xs sm:text-sm font-bold text-[#003865] shadow-lg hover:bg-amber-300 active:scale-95 transition-all"
                >
                  <FaBolt className="text-[#003865]" />
                  <span>Activate Portal for ₹1,100</span>
                  <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
                </Link>

                <a
                  href="#wallet-process"
                  className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <span>How Wallet Payout Works</span>
                </a>
              </div>
            </div>

            {/* Right 5 Cols: ₹1,100 Package Visual Box */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-white p-6 sm:p-8 text-gray-900 shadow-2xl border-4 border-white/20">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#004b87]">
                      Authorized Starter Package
                    </span>
                    <h3 className="text-xl font-black text-[#003865]">
                      Complete Onboarding Kit
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-400 line-through">₹2,999</span>
                    <p className="text-2xl font-black text-[#004b87]">₹1,100</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {STARTER_KIT_FEATURES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 border border-gray-100">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#004b87]">
                          <Icon className="text-sm" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-900">{item.title}</h4>
                          <p className="text-[11px] text-gray-500 mt-0.5 leading-tight">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-medium">
                  <span className="flex items-center gap-1 text-emerald-700 font-bold">
                    <FaCircleCheck /> One-Time Setup Fee
                  </span>
                  <span>Instant Portal Activation</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CORE MOTIVE & WALLET WORKFLOW (HOW IT WORKS)                           */}
      {/* ========================================================================= */}
      <section id="wallet-process" className="py-14 sm:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-12">
            <span className="rounded-full bg-[#0077c8]/10 px-3.5 py-1 text-xs font-bold text-[#004b87]">
              ERP Wallet & Commission Flow
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
              Instant Wallet Credit & Transparent Withdrawal
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-normal">
              Our automated portal guarantees complete transparency. Commission is credited to your wallet the moment you fill a customer form, and unlocks for bank withdrawal once the solar installation is completed.
            </p>
          </div>

          {/* 4-Step Process Cards Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
            {WALLET_STEPS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-2xl bg-white p-6 border border-[#e2edf6] shadow-xs flex flex-col justify-between hover:shadow-md transition-all hover:border-[#004b87]"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#004b87] text-xs font-black text-amber-300 shadow-xs">
                      {step.step}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#004b87]">
                      {step.badge}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#003865]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Wallet Workflow Explanation Banner */}
          <div className="mt-8 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-emerald-50 border border-emerald-200 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                <FaWallet className="text-xl" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Zero Delays: Direct Bank Account / UPI Withdrawal
                </h4>
                <p className="text-xs text-gray-600 mt-0.5">
                  As soon as the DISCOM net-meter is synchronized and the commissioning certificate is issued, click 'Withdraw' on your dashboard to receive your earnings.
                </p>
              </div>
            </div>

            <Link
              href="/Elogin"
              className="shrink-0 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
            >
              Access Partner Dashboard
            </Link>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. COMMISSION SLAB BREAKDOWN                                              */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-12">
            <span className="rounded-full bg-[#0077c8]/10 px-3.5 py-1 text-xs font-bold text-[#004b87]">
              Guaranteed Commission Structure
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
              How Much Commission Do You Earn Per File?
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-normal">
              Earn fixed, high-margin payouts on every completed rooftop solar file without getting involved in technical site works.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {COMMISSION_SLABS.map((slab) => (
              <div
                key={slab.capacity}
                className={`relative rounded-2xl p-6 sm:p-7 border transition-all ${
                  slab.highlight
                    ? "border-2 border-[#004b87] bg-[#f8fafc] shadow-lg ring-4 ring-[#004b87]/10"
                    : "border-gray-200 bg-white shadow-xs"
                }`}
              >
                {slab.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#004b87] px-3.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Highest Commission
                  </span>
                )}

                <div className="border-b border-gray-100 pb-4">
                  <h3 className="text-base font-bold text-[#003865]">{slab.capacity}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{slab.suitability}</p>
                </div>

                <div className="py-4 space-y-3">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Customer Subsidy (DBT):</span>
                    <span className="font-bold text-emerald-700">{slab.customerSubsidy}</span>
                  </div>

                  <div className="rounded-xl bg-emerald-50/80 p-3.5 border border-emerald-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                      Your Guaranteed Commission
                    </span>
                    <p className="text-2xl font-black text-emerald-700 mt-0.5">
                      {slab.partnerEarning}
                      <span className="text-xs font-normal text-gray-500"> / file</span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 text-xs text-gray-600 space-y-2">
                  <div className="flex items-center gap-2">
                    <FaCircleCheck className="text-emerald-600 text-xs shrink-0" />
                    <span>Instant credit in partner wallet</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCircleCheck className="text-emerald-600 text-xs shrink-0" />
                    <span>Full backend installation by our team</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. INTERACTIVE MONTHLY EARNINGS ESTIMATOR                                 */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          
          <div className="rounded-3xl bg-gradient-to-br from-[#002747] via-[#003865] to-[#004b87] p-6 sm:p-10 lg:p-12 text-white shadow-xl">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
              
              <div className="lg:col-span-7 space-y-4">
                <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-300 border border-white/10">
                  Monthly Income Calculator
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Calculate Your Monthly Solar Earnings
                </h3>
                <p className="text-xs sm:text-sm text-blue-100 font-normal leading-relaxed">
                  Even by processing just 1–2 files every week at your kiosk, you create a recurring high-income revenue stream with zero investment in stock or inventory.
                </p>

                {/* Slider */}
                <div className="pt-3 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-blue-200">
                    <span>Number of Customer Files Processed:</span>
                    <span className="text-amber-300 text-sm">{filesCount} Files / Month</span>
                  </div>

                  <input
                    type="range"
                    min="2"
                    max="40"
                    step="1"
                    value={filesCount}
                    onChange={(e) => setFilesCount(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />

                  <div className="flex justify-between text-[10px] text-blue-300 font-medium">
                    <span>2 Files (Part-time)</span>
                    <span>20 Files</span>
                    <span>40+ Files (Full-time)</span>
                  </div>
                </div>
              </div>

              {/* Earnings Result Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white p-6 text-gray-900 text-center shadow-xl space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#004b87]">
                    Estimated Extra Monthly Income
                  </span>
                  <p className="text-3xl sm:text-4xl font-black text-[#003865]">
                    ₹{estimatedMonthlyIncome.toLocaleString("en-IN")}/-
                  </p>
                  <p className="text-xs text-gray-500 font-medium">
                    Credited directly to your wallet & withdrawable to your bank.
                  </p>

                  <div className="pt-3">
                    <Link
                      href="/Elogin"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#004b87] py-3 text-xs font-bold text-white shadow-md hover:bg-[#003865] active:scale-95 transition-all"
                    >
                      <span>Join Now for ₹1,100</span>
                      <FaArrowRight className="text-xs" />
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FINAL ONBOARDING CTA BANNER                                           */}
      {/* ========================================================================= */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 text-center">
          <div className="rounded-3xl bg-white border border-[#cbe0f0] p-8 sm:p-12 shadow-sm space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003865]">
              Ready to Expand Your Kiosk with Solar Solutions?
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto font-normal">
              Activate your portal for a one-time fee of ₹1,100. Receive your official authorization certificate, shop board template, and start earning on every consumer registration.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                href="/Elogin"
                className="group flex items-center gap-2 rounded-xl bg-[#004b87] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-[#003865] active:scale-95 transition-all"
              >
                <span>Register as Partner (₹1,100)</span>
                <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="tel:15555"
                className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-xs sm:text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <span>Partner Support: 15555</span>
              </a>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}