"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FaBolt,
  FaBuildingColumns,
  FaShieldHalved,
  FaFileInvoice,
  FaIdCard,
  FaHouseCircleCheck,
  FaArrowRight,
  FaArrowLeft,
  FaIndianRupeeSign,
  FaCircleCheck,
} from "react-icons/fa6";
import {
  FiSun,
  FiZap,
  FiUploadCloud,
  FiCheck,
  FiInfo,
  FiLock,
  FiPhoneCall,
  FiFileText,
} from "react-icons/fi";

interface FormData {
  // Step 1: Discom & Connection
  state: string;
  discom: string;
  consumerNumber: string;
  monthlyBill: number;

  // Step 2: System & Roof
  capacity: number;
  roofType: string;
  roofArea: string;
  needLoan: boolean;

  // Step 3: Personal & KYC
  fullName: string;
  mobile: string;
  email: string;
  address: string;
  pincode: string;
  accountNumber: string;
  ifscCode: string;

  // Step 4: Documents (Simulated file names)
  billFile: string | null;
  aadhaarFile: string | null;
  bankFile: string | null;
  roofFile: string | null;
}

export default function ApplySolarPage() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [applicationId, setApplicationId] = useState<string>("");

  const [formData, setFormData] = useState<FormData>({
    state: "Rajasthan",
    discom: "JVVNL - Jaipur Vidyut Vitran Nigam Ltd",
    consumerNumber: "",
    monthlyBill: 2500,

    capacity: 3,
    roofType: "RCC (Concrete Flat Roof)",
    roofArea: "300",
    needLoan: true,

    fullName: "",
    mobile: "",
    email: "",
    address: "",
    pincode: "",
    accountNumber: "",
    ifscCode: "",

    billFile: null,
    aadhaarFile: null,
    bankFile: null,
    roofFile: null,
  });

  // Calculate Subsidies and Costs based on Capacity
  const grossCost = formData.capacity * 60000;
  let subsidy = 0;
  if (formData.capacity === 1) subsidy = 30000;
  else if (formData.capacity === 2) subsidy = 60000;
  else if (formData.capacity >= 3) subsidy = 78000;

  const netPayable = Math.max(0, grossCost - subsidy);
  const monthlyUnits = formData.capacity * 120;
  const monthlySavings = monthlyUnits * 7;
  const monthlyEmi = formData.needLoan ? Math.round((netPayable * 0.07 * 1.35) / 60) : 0;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 180, behavior: "smooth" });
    } else {
      // Final Submit
      const randomId = `PMSG-${new Date().getFullYear()}-${Math.floor(
        100000 + Math.random() * 900000
      )}`;
      setApplicationId(randomId);
      setIsSubmitted(true);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 180, behavior: "smooth" });
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f8fb] py-8 sm:py-12">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        
        {/* ========================================================================= */}
        {/* 1. TOP SCHEME HEADER & PROGRESS TRACKER                                  */}
        {/* ========================================================================= */}
        <div className="mb-8 text-center max-w-3xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0077c8]/30 bg-[#0077c8]/10 px-3.5 py-1 text-xs font-semibold text-[#004b87]">
            <FiSun className="text-amber-500" />
            <span>Official PM Surya Ghar Rooftop Subsidy Application</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#003865] tracking-tight">
            Apply for Solar & Claim ₹78,000 Direct Subsidy
          </h1>

          <p className="text-xs sm:text-sm text-gray-600">
            Fill this online assisted application. Our team verifies your DISCOM connection, fast-tracks your 7% bank loan, and completes your rooftop setup.
          </p>

          {/* Stepper Wizard Bar */}
          {!isSubmitted && (
            <div className="pt-6">
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
                {[
                  { step: 1, title: "1. Electricity Bill" },
                  { step: 2, title: "2. Solar Capacity" },
                  { step: 3, title: "3. Personal & KYC" },
                  { step: 4, title: "4. Documents" },
                ].map((s) => (
                  <div
                    key={s.step}
                    className={`rounded-xl py-2 px-1 border transition-all ${
                      currentStep === s.step
                        ? "bg-[#004b87] text-white border-[#004b87] shadow-sm"
                        : currentStep > s.step
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white text-gray-400 border-gray-200"
                    }`}
                  >
                    <span className="truncate block">{s.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 2. MAIN APPLICATION CONTENT GRID (Form Left + Live Summary Right)        */}
        {/* ========================================================================= */}
        {!isSubmitted ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            
            {/* LEFT 7-8 COLS: Multi-Step Interactive Form */}
            <div className="lg:col-span-8 rounded-2xl bg-white p-6 sm:p-8 border border-[#e2edf6] shadow-md">
              <form onSubmit={handleNext}>
                
                {/* STEP 1: DISCOM & CONNECTION DETAILS */}
                {currentStep === 1 && (
                  <div className="space-y-5 animate-in fade-in duration-200">
                    <div className="border-b border-gray-100 pb-3">
                      <h2 className="text-base sm:text-lg font-bold text-[#003865] flex items-center gap-2">
                        <FaFileInvoice className="text-[#004b87]" />
                        <span>Step 1: Electricity Connection Details</span>
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Enter your power connection details as printed on your electricity bill.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* State */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          State *
                        </label>
                        <select
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        >
                          <option value="Rajasthan">Rajasthan</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Uttar Pradesh">Uttar Pradesh</option>
                          <option value="Madhya Pradesh">Madhya Pradesh</option>
                          <option value="Delhi NCR">Delhi NCR</option>
                          <option value="Other">Other State</option>
                        </select>
                      </div>

                      {/* DISCOM */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Electricity DISCOM *
                        </label>
                        <select
                          name="discom"
                          value={formData.discom}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        >
                          <option value="JVVNL">JVVNL - Jaipur Discom</option>
                          <option value="AVVNL">AVVNL - Ajmer Discom</option>
                          <option value="JdVVNL">JdVVNL - Jodhpur Discom</option>
                          <option value="Torrent Power">Torrent Power / Tata Power</option>
                          <option value="State Electricity Board">State Electricity Board</option>
                        </select>
                      </div>

                      {/* Consumer / K-Number */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Consumer No / K-Number / CA No *
                        </label>
                        <input
                          type="text"
                          name="consumerNumber"
                          placeholder="e.g. 123456789012"
                          value={formData.consumerNumber}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>

                      {/* Average Monthly Bill */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Average Monthly Bill: ₹{formData.monthlyBill}
                        </label>
                        <input
                          type="range"
                          min="800"
                          max="10000"
                          step="200"
                          name="monthlyBill"
                          value={formData.monthlyBill}
                          onChange={handleInputChange}
                          className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#004b87]"
                        />
                        <div className="flex justify-between text-[10px] text-gray-400 font-medium mt-1">
                          <span>₹800</span>
                          <span>₹5,000</span>
                          <span>₹10,000+</span>
                        </div>
                      </div>
                    </div>

                    {/* Notice */}
                    <div className="flex items-start gap-2.5 rounded-xl bg-blue-50/70 p-3.5 border border-blue-100 text-xs text-[#004b87]">
                      <FiInfo className="text-base shrink-0 mt-0.5" />
                      <span>
                        Your consumer number allows us to verify your sanctioned load with your electricity board for fast net-meter approval.
                      </span>
                    </div>
                  </div>
                )}

                {/* STEP 2: SOLAR CAPACITY & ROOF TYPE */}
                {currentStep === 2 && (
                  <div className="space-y-5 animate-in fade-in duration-200">
                    <div className="border-b border-gray-100 pb-3">
                      <h2 className="text-base sm:text-lg font-bold text-[#003865] flex items-center gap-2">
                        <FaBolt className="text-[#004b87]" />
                        <span>Step 2: Select Solar Capacity & Roof Details</span>
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Choose your desired system size and specify your roof structure.
                      </p>
                    </div>

                    {/* Capacity Preset Selector Cards */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Select Solar Plant Size
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { kw: 1, label: "1 kW", desc: "1-2 Rooms", sub: "₹30k Subsidy" },
                          { kw: 2, label: "2 kW", desc: "2-3 BHK", sub: "₹60k Subsidy" },
                          { kw: 3, label: "3 kW", desc: "300 Free Units", sub: "₹78k Subsidy", pop: true },
                        ].map((item) => (
                          <button
                            key={item.kw}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, capacity: item.kw }))}
                            className={`relative rounded-xl p-3.5 text-center border transition-all ${
                              formData.capacity === item.kw
                                ? "border-[#004b87] bg-blue-50/60 ring-2 ring-[#004b87]"
                                : "border-gray-200 bg-white hover:bg-gray-50"
                            }`}
                          >
                            {item.pop && (
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#004b87] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                                Best Value
                              </span>
                            )}
                            <p className="text-base font-extrabold text-[#003865]">{item.label}</p>
                            <p className="text-[11px] text-gray-500">{item.desc}</p>
                            <span className="mt-1 inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {item.sub}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {/* Roof Type */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Roof Structure Type *
                        </label>
                        <select
                          name="roofType"
                          value={formData.roofType}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                        >
                          <option value="RCC Concrete">RCC (Concrete Flat Roof)</option>
                          <option value="Tin / Metal Shed">Tin / Metal Industrial Shed</option>
                          <option value="Tiled Roof">Tiled / Slanted Roof</option>
                          <option value="Open Ground">Open Ground Space</option>
                        </select>
                      </div>

                      {/* Approximate Roof Area */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Approx. Shadow-Free Roof Space (sq.ft) *
                        </label>
                        <input
                          type="number"
                          name="roofArea"
                          placeholder="e.g. 300"
                          value={formData.roofArea}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Bank Loan Toggle */}
                    <div className="rounded-xl border border-gray-200 bg-[#f8fafc] p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FaBuildingColumns className="text-xl text-[#004b87]" />
                        <div>
                          <p className="text-xs font-bold text-gray-800">
                            Need 7% Collateral-Free Bank Financing?
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Minimal paperless EMI covered by your monthly electricity savings.
                          </p>
                        </div>
                      </div>

                      <input
                        type="checkbox"
                        name="needLoan"
                        checked={formData.needLoan}
                        onChange={handleInputChange}
                        className="h-5 w-5 rounded border-gray-300 text-[#004b87] focus:ring-[#004b87]"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 3: PERSONAL & BANK KYC DETAILS */}
                {currentStep === 3 && (
                  <div className="space-y-5 animate-in fade-in duration-200">
                    <div className="border-b border-gray-100 pb-3">
                      <h2 className="text-base sm:text-lg font-bold text-[#003865] flex items-center gap-2">
                        <FaIdCard className="text-[#004b87]" />
                        <span>Step 3: Applicant & Subsidy Bank Account Details</span>
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        The name on your Aadhaar, electricity bill, and bank account should match for direct DBT transfer.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Applicant Full Name (As per Aadhaar) *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          placeholder="e.g. Ramesh Kumar Sharma"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>

                      {/* Mobile Number */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Mobile Number (for OTP & Updates) *
                        </label>
                        <input
                          type="tel"
                          name="mobile"
                          placeholder="e.g. 9876543210"
                          value={formData.mobile}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>

                      {/* Bank Account Number */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Bank Account Number (For DBT Subsidy) *
                        </label>
                        <input
                          type="text"
                          name="accountNumber"
                          placeholder="e.g. 10293847561"
                          value={formData.accountNumber}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>

                      {/* Bank IFSC Code */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Bank IFSC Code *
                        </label>
                        <input
                          type="text"
                          name="ifscCode"
                          placeholder="e.g. SBIN0001234"
                          value={formData.ifscCode}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs font-semibold text-gray-800 uppercase focus:border-[#004b87] focus:bg-white focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Installation Premises Address *
                      </label>
                      <textarea
                        rows={2}
                        name="address"
                        placeholder="House No, Street, Village/City, Landmark"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#004b87] focus:bg-white focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* STEP 4: DOCUMENT UPLOADS */}
                {currentStep === 4 && (
                  <div className="space-y-5 animate-in fade-in duration-200">
                    <div className="border-b border-gray-100 pb-3">
                      <h2 className="text-base sm:text-lg font-bold text-[#003865] flex items-center gap-2">
                        <FiUploadCloud className="text-[#004b87]" />
                        <span>Step 4: Upload 4 Required Documents</span>
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Attach clear photos or PDF files (max 5MB each). You can also send them via WhatsApp later.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { key: "billFile", title: "1. Latest Electricity Bill", desc: "Past 1-3 months copy" },
                        { key: "aadhaarFile", title: "2. Aadhaar Card", desc: "Front & back photo" },
                        { key: "bankFile", title: "3. Bank Passbook / Cheque", desc: "For ₹78k subsidy credit" },
                        { key: "roofFile", title: "4. Rooftop Photo", desc: "Showing roof & sunlight" },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="rounded-xl border border-dashed border-gray-300 bg-gray-50/60 p-4 text-center hover:bg-white hover:border-[#004b87] transition-all cursor-pointer"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              [item.key]: "document_uploaded.pdf",
                            }))
                          }
                        >
                          <FiUploadCloud className="mx-auto text-2xl text-[#004b87]" />
                          <p className="text-xs font-bold text-gray-800 mt-1">{item.title}</p>
                          <p className="text-[10px] text-gray-500">{item.desc}</p>
                          {formData[item.key as keyof FormData] ? (
                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              <FiCheck /> Attached
                            </span>
                          ) : (
                            <span className="mt-2 inline-block text-[11px] font-semibold text-[#004b87] underline">
                              Click to Upload / Snap
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Declaration */}
                    <div className="rounded-xl bg-blue-50/60 p-3.5 border border-blue-100 text-xs text-gray-700 flex items-start gap-2">
                      <input type="checkbox" defaultChecked required className="mt-0.5 h-4 w-4 rounded text-[#004b87]" />
                      <span>
                        I hereby declare that all details provided are accurate and I authorize submission under the PM Surya Ghar Muft Bijli Yojana.
                      </span>
                    </div>
                  </div>
                )}

                {/* Form Navigation Controls */}
                <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-5">
                  {currentStep > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="flex items-center gap-1.5 rounded-xl border border-gray-300 px-5 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
                    >
                      <FaArrowLeft className="text-xs" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#004b87] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#004b87]/20 hover:bg-[#003865] active:scale-95 transition-all"
                  >
                    <span>{currentStep === 4 ? "Submit Solar Application" : "Continue Next Step"}</span>
                    <FaArrowRight className="text-xs" />
                  </button>
                </div>

              </form>
            </div>

            {/* RIGHT 4-5 COLS: Sticky Financial Calculation & Trust Sidebar */}
            <div className="lg:col-span-4 sticky top-24 space-y-4">
              
              {/* Financial Breakdown Card */}
              <div className="rounded-2xl bg-gradient-to-br from-[#002747] via-[#003865] to-[#004b87] p-5 sm:p-6 text-white shadow-xl">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
                    Live System Estimation
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold">
                    {formData.capacity} kW Plant
                  </span>
                </div>

                <div className="mt-4 space-y-3 border-b border-white/15 pb-4 text-xs">
                  <div className="flex justify-between text-blue-100">
                    <span>Estimated Gross Cost</span>
                    <span className="font-bold text-white">₹{grossCost.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="flex justify-between text-emerald-300 font-semibold">
                    <span className="flex items-center gap-1">
                      <FaCircleCheck className="text-xs" /> Govt DBT Subsidy
                    </span>
                    <span className="font-bold">- ₹{subsidy.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Net Cost */}
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-200 font-bold">
                      Your Effective Investment
                    </span>
                    <p className="text-2xl font-black text-white">
                      ₹{netPayable.toLocaleString("en-IN")}
                    </p>
                  </div>
                  {subsidy > 0 && (
                    <span className="rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                      Save ₹{subsidy / 1000}k
                    </span>
                  )}
                </div>

                {/* Monthly Output & Savings */}
                <div className="mt-4 rounded-xl bg-white/10 p-3.5 border border-white/10 space-y-1.5 text-xs">
                  <div className="flex justify-between text-blue-100">
                    <span>Estimated Generation:</span>
                    <span className="font-bold text-white">~{monthlyUnits} Units/mo</span>
                  </div>
                  <div className="flex justify-between text-amber-300 font-bold">
                    <span>Est. Bill Savings:</span>
                    <span>₹{monthlySavings.toLocaleString("en-IN")}/mo</span>
                  </div>
                  {formData.needLoan && (
                    <div className="flex justify-between text-blue-100 pt-1 border-t border-white/10 text-[11px]">
                      <span>Bank EMI (5 Yrs):</span>
                      <span className="font-semibold text-white">₹{monthlyEmi}/mo</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-blue-200">
                  <FaShieldHalved className="text-emerald-400" />
                  <span>100% DBT credited to your bank account</span>
                </div>
              </div>

              {/* Quick Helpline Box */}
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#004b87]">
                    <FiPhoneCall className="text-lg" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">Need Form Help?</p>
                    <p className="text-[11px] text-gray-500">Toll Free: 15555</p>
                  </div>
                </div>

                <a
                  href="tel:15555"
                  className="rounded-lg bg-[#004b87] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003865]"
                >
                  Call Now
                </a>
              </div>

            </div>

          </div>
        ) : (
          /* ========================================================================= */
          /* 3. POST-SUBMISSION SUCCESS SCREEN                                        */
          /* ========================================================================= */
          <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 sm:p-10 border border-emerald-100 shadow-xl text-center space-y-5 animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
              <FaCircleCheck className="text-3xl" />
            </div>

            <div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                Application Successfully Registered
              </span>
              <h2 className="text-2xl font-black text-[#003865] mt-3">
                Thank You, {formData.fullName || "Applicant"}!
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mt-1">
                Your solar subsidy file has been logged in our system under the PM Surya Ghar initiative.
              </p>
            </div>

            {/* Tracking ID Box */}
            <div className="rounded-2xl bg-[#eef6fc] p-4 border border-[#cbe0f0] max-w-sm mx-auto">
              <p className="text-[10px] uppercase font-bold text-gray-500">
                Your Application Reference Number
              </p>
              <p className="text-lg font-black text-[#004b87] tracking-wider mt-0.5">
                {applicationId}
              </p>
            </div>

            {/* Next Steps List */}
            <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 text-left space-y-2.5 text-xs font-medium text-gray-700">
              <p className="font-bold text-[#003865] uppercase text-[11px]">What Happens Next?</p>
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[#004b87] font-bold text-[10px]">1</span>
                <span>Our technical team will call you within 24 hours to verify roof measurements.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[#004b87] font-bold text-[10px]">2</span>
                <span>We submit your formal file on the DISCOM portal for net-meter approval.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[#004b87] font-bold text-[10px]">3</span>
                <span>Certified EPC installation & ₹{subsidy.toLocaleString("en-IN")} subsidy transfer.</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/"
                className="rounded-xl bg-[#004b87] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-[#003865]"
              >
                Return to Homepage
              </Link>
              <a
                href={`https://wa.me/919999999999?text=Hello%20My%20Solar%20Application%20ID%20is%20${applicationId}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-emerald-700 hover:bg-emerald-50"
              >
                WhatsApp Updates
              </a>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}