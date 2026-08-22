"use client";

import React from "react";
import Link from "next/link";
import {
  FaBolt,
  FaBuildingColumns,
  FaCircleCheck,
  FaShieldHalved,
  FaIndianRupeeSign,
  FaSolarPanel,
  FaHouseCircleCheck,
  FaArrowRight,
  FaUsers,
  FaLeaf,
  FaAward,
  FaFileLines,
} from "react-icons/fa6";
import {
  FiSun,
  FiZap,
  FiTrendingUp,
  FiCheck,
  FiInfo,
  FiFileText,
  FiArrowUpRight,
  FiShield,
  FiClock,
} from "react-icons/fi";

const SUBSIDY_SLABS = [
  {
    capacity: "1 kW System",
    suitableFor: "Small Households (0 - 150 Units)",
    subsidy: 30000,
    areaRequired: "approx 100 sq.ft",
    monthlyGen: "120 - 150 Units",
    features: [
      "Zero monthly electricity bills for small homes",
      "Direct DBT credit into bank account",
      "Tier-1 MNRE certified DCR solar panels",
    ],
  },
  {
    capacity: "2 kW System",
    suitableFor: "Medium Households (150 - 300 Units)",
    subsidy: 60000,
    areaRequired: "approx 200 sq.ft",
    monthlyGen: "240 - 300 Units",
    features: [
      "Most popular configuration for 2-3 BHK homes",
      "Saves up to ₹24,000+ annually on power bills",
      "Eligible for 7% collateral-free bank loan",
    ],
  },
  {
    capacity: "3 kW to 10 kW System",
    suitableFor: "Standard & Large Homes (Above 300 Units)",
    subsidy: 78000,
    areaRequired: "approx 300+ sq.ft",
    monthlyGen: "360 - 450+ Units",
    features: [
      "Guaranteed 300 units of free power monthly",
      "Maximum Central Govt. subsidy cap of ₹78,000",
      "Surplus power exported back to grid via Net Meter",
    ],
    highlight: true,
  },
];

const SCHEME_WORKFLOW = [
  {
    step: "01",
    title: "National Portal Registration",
    desc: "Register on the portal with your State, Electricity Distribution Company (DISCOM), and Consumer Account Number.",
  },
  {
    step: "02",
    title: "Technical Feasibility Approval",
    desc: "DISCOM evaluates the transformer load and issues online feasibility approval for net-metering synchronization.",
  },
  {
    step: "03",
    title: "Plant Installation by Certified EPC",
    desc: "MNRE-registered solar vendors install Tier-1 DCR solar modules, inverter, structure, and safety earthing.",
  },
  {
    step: "04",
    title: "Net-Meter Installation & Inspection",
    desc: "DISCOM officials inspect the plant, install a bidirectional net meter, and issue the Commissioning Certificate.",
  },
  {
    step: "05",
    title: "Direct Benefit Transfer (DBT)",
    desc: "Upload the commissioning certificate and cancelled cheque to receive up to ₹78,000 subsidy directly in your bank account within 30 days.",
  },
];

export default function AboutSchemePage() {
  return (
    <main className="min-h-screen bg-[#f4f8fb] text-gray-800">
      
      {/* ========================================================================= */}
      {/* 1. HERO BANNER: OFFICIAL SCHEME IDENTITY                                 */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#002747] via-[#003865] to-[#004b87] text-white py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-12 border-b border-[#002747]">
        {/* Subtle Watermark Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="relative mx-auto max-w-[1440px] text-center max-w-4xl space-y-4">
          <div className="inline-flex sm:flex-row flex-col items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-xs">
            <FiSun className="text-sm" />
            <span>Ministry of New and Renewable Energy (MNRE), Govt. of India</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            About PM Surya Ghar: <br className="hidden sm:inline" />
            <span className="text-amber-300">Muft Bijli Yojana</span>
          </h1>

          <p className="text-xs sm:text-base text-blue-100/90 leading-relaxed font-normal max-w-3xl mx-auto">
            Approved by the Union Cabinet with a total outlay of <strong>₹75,021 Crore</strong>, this national initiative aims to provide up to <strong>300 units of free electricity every month</strong> to 1 Crore residential households through grid-connected rooftop solar systems.
          </p>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CORE KEY PILLARS: 3-CARD STATS GRID                                   */}
      {/* ========================================================================= */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 -mt-10 relative z-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#004b87]">
              <FaHouseCircleCheck className="text-2xl" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#003865]">1 Crore</p>
              <p className="text-xs font-semibold text-gray-500">Households to be Solarized</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <FaIndianRupeeSign className="text-2xl" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#003865]">₹75,021 Cr</p>
              <p className="text-xs font-semibold text-gray-500">Total National Outlay</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <FaBolt className="text-2xl" />
            </div>
            <div>
              <p className="text-2xl font-black text-[#003865]">₹78,000</p>
              <p className="text-xs font-semibold text-gray-500">Maximum Direct DBT Subsidy</p>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. SCHEME OBJECTIVE & PM QUOTE SECTION                                   */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="rounded-3xl border border-[#cbe0f0] bg-white p-6 sm:p-10 shadow-sm space-y-6">
            
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0077c8]/10 px-3.5 py-1 text-xs font-bold text-[#004b87]">
                <FiInfo />
                <span>Executive Summary</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003865] tracking-tight">
                Objective & Scope of the Initiative
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                Launched on February 13, 2024, by the Government of India, the <strong>PM Surya Ghar: Muft Bijli Yojana</strong> transforms consumers into <em>'Prosumers'</em> (energy producers and consumers). The scheme eliminates household electricity bills, enables families to earn additional income by selling surplus power to DISCOMs, and reduces the carbon footprint across India.
              </p>
            </div>

            {/* PM Quote Callout */}
            <div className="rounded-2xl border-l-4 border-[#004b87] bg-gradient-to-r from-blue-50/70 to-slate-50 p-5 sm:p-6 text-gray-700 space-y-2">
              <p className="text-xs sm:text-sm font-medium italic leading-relaxed text-gray-800">
                "In order to further sustainable development and people's well-being, we are launching the PM Surya Ghar: Muft Bijli Yojana. This project aims to light up 1 crore households by providing up to 300 units of free electricity every month."
              </p>
              <p className="text-xs font-bold text-[#003865]">
                — Shri Narendra Modi, <span className="font-normal text-gray-500">Hon'ble Prime Minister of India</span>
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. OFFICIAL SUBSIDY (CFA) SLABS & BENCHMARK GUIDELINES                    */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <span className="rounded-full bg-[#0077c8]/10 px-3.5 py-1 text-xs font-bold text-[#004b87]">
              Central Financial Assistance (CFA)
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
              Official Central Government Subsidy Slabs
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-normal">
              Direct Central Subsidy credited directly into the consumer's registered bank account via Direct Benefit Transfer (DBT).
            </p>
          </div>

          {/* Pricing Slabs Grid */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SUBSIDY_SLABS.map((slab) => (
              <div
                key={slab.capacity}
                className={`relative flex flex-col justify-between rounded-2xl bg-[#f8fafc] p-6 sm:p-7 border transition-all duration-300 ${
                  slab.highlight
                    ? "border-2 border-[#004b87] shadow-xl ring-4 ring-[#004b87]/10 bg-white"
                    : "border-gray-200 shadow-xs hover:border-[#0077c8]/40 hover:shadow-md"
                }`}
              >
                {slab.highlight && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#004b87] px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                    Maximum Govt. Subsidy
                  </span>
                )}

                <div>
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="text-base font-bold text-[#003865]">{slab.capacity}</h3>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#004b87]">
                      {slab.areaRequired}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-gray-500">{slab.suitableFor}</p>

                  <div className="my-5 rounded-xl bg-white p-4 border border-gray-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">
                      Direct DBT Subsidy
                    </span>
                    <span className="text-3xl font-black text-[#003865]">
                      ₹{slab.subsidy.toLocaleString("en-IN")}/-
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-gray-600 border-t border-gray-100 pt-4">
                    {slab.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <FaCircleCheck className="text-emerald-600 text-xs shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <Link
                    href="/apply-solar"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                      slab.highlight
                        ? "bg-[#004b87] text-white shadow-md hover:bg-[#003865]"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-[#004b87] hover:text-white"
                    }`}
                  >
                    <span>Apply for {slab.capacity}</span>
                    <FaArrowRight className="text-[10px]" />
                  </Link>
                </div>

              </div>
            ))}
          </div>

          {/* Group Housing (GHS / RWA) Callout */}
          <div className="mt-8 rounded-2xl bg-[#eef6fc] border border-[#cbe0f0] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#004b87] text-amber-300">
                <FaBuildingColumns className="text-xl" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#003865]">
                  Group Housing Societies (GHS / RWA) Subsidy
                </h4>
                <p className="text-xs text-gray-600 mt-0.5">
                  ₹18,000 per kW subsidy available for common rooftop facilities (lifts, common lights, EV charging) up to 500 kW capacity.
                </p>
              </div>
            </div>

            <Link
              href="/contact"
              className="shrink-0 rounded-xl bg-white border border-[#004b87] px-4 py-2 text-xs font-bold text-[#004b87] hover:bg-blue-50 transition-colors shadow-2xs"
            >
              RWA Inquiry
            </Link>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. 5-STEP OFFICIAL IMPLEMENTATION WORKFLOW                                */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-12">
            <span className="rounded-full bg-[#0077c8]/10 px-3.5 py-1 text-xs font-bold text-[#004b87]">
              Step-by-Step Procedure
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003865] tracking-tight">
              Official 5-Step Implementation Process
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-normal">
              How the National Portal coordinates with DISCOMs and certified solar installers to set up your system.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            {SCHEME_WORKFLOW.map((wf) => (
              <div
                key={wf.step}
                className="relative rounded-2xl bg-white p-5 border border-[#e2edf6] shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004b87] text-xs font-black text-amber-300 shadow-xs mb-3">
                    {wf.step}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-[#003865] leading-snug">
                    {wf.title}
                  </h3>
                  <p className="mt-2 text-[11px] text-gray-500 leading-relaxed font-normal">
                    {wf.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. CONCESSIONAL BANK FINANCING (7% COLLATERAL-FREE)                      */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                Low-Interest Collateral-Free Loans
              </span>
              
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003865] tracking-tight">
                7% Special Collateral-Free Solar Loans
              </h2>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                To eliminate upfront financial burden for residential consumers, the Ministry of New & Renewable Energy has partnered with major public and private sector banks (SBI, PNB, Canara Bank, Bank of Baroda, etc.) to offer subsidized loans:
              </p>

              <div className="space-y-3 pt-2 text-xs font-medium text-gray-700">
                <div className="flex items-start gap-2.5">
                  <FaCircleCheck className="text-emerald-600 text-sm mt-0.5 shrink-0" />
                  <span><strong>Concessional Interest:</strong> Approximately 7% p.a. (only 0.5% above RBI Repo Rate).</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <FaCircleCheck className="text-emerald-600 text-sm mt-0.5 shrink-0" />
                  <span><strong>Zero Collateral:</strong> No mortgage or property security required for plants up to 3 kW.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <FaCircleCheck className="text-emerald-600 text-sm mt-0.5 shrink-0" />
                  <span><strong>Self-Financing EMI:</strong> Monthly electricity savings easily offset the monthly loan installment.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <FaCircleCheck className="text-emerald-600 text-sm mt-0.5 shrink-0" />
                  <span><strong>Tenure:</strong> Flexible repayment options up to 7 years (84 months).</span>
                </div>
              </div>
            </div>

            {/* Right Financial Highlights Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#002747] via-[#003865] to-[#004b87] p-6 sm:p-8 text-white shadow-xl space-y-6">
                
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    National Impact at Scale
                  </span>
                  <h3 className="text-xl font-bold mt-1">Environmental & Economic Milestones</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                    <p className="text-2xl font-black text-amber-300">720 Mn</p>
                    <p className="text-xs text-blue-100 mt-0.5">Tonnes of CO2 reduced over 25 years</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                    <p className="text-2xl font-black text-emerald-300">17 Lakh+</p>
                    <p className="text-xs text-blue-100 mt-0.5">Direct & indirect green energy jobs</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                  <p className="text-xs text-blue-100 leading-relaxed font-normal">
                    ⚡ By generating clean energy on residential rooftops, India saves over ₹75,000 Crores annually in commercial power subsidies and grid transmission losses.
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. FINAL CALL TO ACTION                                                  */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-[#003865] via-[#004b87] to-[#003865] p-8 sm:p-12 text-white shadow-xl space-y-5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Claim Your ₹78,000 Solar Subsidy?
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto font-normal">
              Join millions of Indian homeowners reducing their electricity bills to zero with assisted application filing and low-interest loan approvals.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
              <Link
                href="/apply-solar"
                className="group flex items-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-xs sm:text-sm font-bold text-[#003865] shadow-lg hover:bg-amber-300 active:scale-95 transition-all"
              >
                <FaBolt className="text-[#003865]" />
                <span>Apply for Solar Subsidy</span>
                <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/calculator"
                className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <span>Loan & Subsidy Calculator</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}