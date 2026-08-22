"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

// Icons from react-icons
import {
  FaPhoneVolume,
  FaWhatsapp,
  FaArrowUp,
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaHandshake,
  FaBolt,
  FaGooglePlay,
  FaApple,
  FaShieldHalved,
} from "react-icons/fa6";

import {
  FiMail,
  FiFileText,
  FiExternalLink,
  FiCheckCircle,
  FiHeadphones,
  FiSun,
} from "react-icons/fi";

export default function Footer() {
  const scrollToTop = (): void => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-[#002747] text-white">
      {/* ========================================================================= */}
      {/* 1. TOP HELPLINE & QUICK SUPPORT STRIP                                    */}
      {/* ========================================================================= */}
      <div className="border-b border-white/10 bg-[#001e38] py-4">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-12">
          
          {/* Toll Free Callout with Live Pulse */}
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/20 text-amber-400">
              <FaPhoneVolume className="text-base" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500"></span>
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                National Consumer & Partner Helpline
              </p>
              <a
                href="tel:15555"
                className="text-sm sm:text-base font-extrabold text-white hover:text-amber-300 transition-colors"
              >
                Toll Free: 15555 / 1800-180-3333
              </a>
            </div>
          </div>

          {/* Direct Support Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://wa.me/919999999999?text=Hello%20I%20need%20assistance%20with%20PM%20Surya%20Ghar"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition-all"
            >
              <FaWhatsapp className="text-sm" />
              <span>WhatsApp Support</span>
            </a>

            <a
              href="mailto:support@pmsuryaghar.gov.in"
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <FiMail className="text-sm text-blue-200" />
              <span>Email Desk</span>
            </a>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN FOOTER NAVIGATION (5 COLUMNS)                                    */}
      {/* ========================================================================= */}
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          
          {/* Col 1 & 2: Scheme & Portal Identity (Span 2 on Desktop) */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Logo */}
            <Link href="/" className="inline-block">
              <div className="relative h-12 w-48 bg-white/95 rounded-lg p-1.5 shadow-xs">
                <Image
                  src="/solarlogo.svg"
                  alt="PM Surya Ghar Muft Bijli Yojana"
                  fill
                  className="object-contain p-1"
                />
              </div>
            </Link>

            <p className="text-xs text-blue-100/80 leading-relaxed max-w-sm font-normal">
              Official partner portal for <strong>PM Surya Ghar: Muft Bijli Yojana</strong>. A national initiative by the Ministry of New and Renewable Energy (MNRE) empowering Indian households with rooftop solar and up to 300 units of free power monthly.
            </p>

            {/* Emitra Partnership Callout Box */}
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs text-amber-200 max-w-sm">
              <div className="font-bold flex items-center gap-1.5 text-amber-300">
                <FaHandshake />
                <span>Authorized E-Mitra & CSC Facilitation</span>
              </div>
              <p className="mt-1 text-[11px] text-blue-100/90 leading-snug">
                Assisting kiosk operators across India to process consumer files, arrange low-interest bank loans, and receive assured commissions.
              </p>
            </div>
          </div>

          {/* Col 3: Consumer Services */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <FiSun /> Consumer Desk
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-blue-100/80">
              <li>
                <Link href="/apply-solar" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <FaBolt className="text-[10px] text-amber-400" />
                  <span>Apply for Rooftop Solar</span>
                </Link>
              </li>
              <li>
                <Link href="/calculator" className="hover:text-white transition-colors">
                  Subsidy & Loan Calculator
                </Link>
              </li>
              <li>
                <Link href="/about-scheme" className="hover:text-white transition-colors">
                  ₹78,000 Subsidy Guidelines
                </Link>
              </li>
              <li>
                <Link href="/vendor-list" className="hover:text-white transition-colors">
                  Registered EPC Vendors
                </Link>
              </li>
              <li>
                <Link href="/discom-list" className="hover:text-white transition-colors">
                  State DISCOM Regulations
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: E-Mitra & VLE Desk */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <FaHandshake /> E-Mitra Partner
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-blue-100/80">
              <li>
                <Link href="/Elogin" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <FaBolt className="text-[10px] text-amber-400" />
                  <span>Partner Portal Login</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-benefits" className="hover:text-white transition-colors">
                  Commission Slab Structure
                </Link>
              </li>
              <li>
                <Link href="/track-application" className="hover:text-white transition-colors">
                  Track File & DBT Status
                </Link>
              </li>
              <li>
                <Link href="/training-material" className="hover:text-white transition-colors">
                  VLE Guide & Form Kit
                </Link>
              </li>
              <li>
                <Link href="/grievance" className="hover:text-white transition-colors">
                  Partner Helpdesk Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Policies & Mobile App */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <FaShieldHalved /> Policies & App
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-blue-100/80">
              <li>
                <Link href="/policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/hyperlinking-policy" className="hover:text-white transition-colors">
                  Hyperlinking Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-white transition-colors">
                  Disclaimer & Guidelines
                </Link>
              </li>
            </ul>

            {/* Mobile App Mockup Badges */}
            <div className="pt-2 flex flex-col gap-2">
              <span className="text-[10px] font-semibold text-blue-200">
                Official PM Surya Ghar App:
              </span>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://play.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold hover:bg-white/20 transition-colors"
                >
                  <FaGooglePlay className="text-xs text-amber-400" />
                  <span>Google Play</span>
                </a>
                <a
                  href="https://apple.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold hover:bg-white/20 transition-colors"
                >
                  <FaApple className="text-xs text-white" />
                  <span>App Store</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Social Media & Back to Top Strip */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-6 gap-4">
          <div className="flex items-center gap-3 text-xs text-blue-200">
            <span>Follow Official Solar Updates:</span>
            <div className="flex items-center gap-1.5">
              {[
                { icon: FaFacebookF, href: "https://facebook.com", label: "Facebook" },
                { icon: FaXTwitter, href: "https://twitter.com", label: "Twitter" },
                { icon: FaLinkedinIn, href: "https://linkedin.com", label: "LinkedIn" },
                { icon: FaInstagram, href: "https://instagram.com", label: "Instagram" },
                { icon: FaYoutube, href: "https://youtube.com", label: "YouTube" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-[#002747] transition-all"
                >
                  <Icon className="text-[11px]" />
                </a>
              ))}
            </div>
          </div>

          {/* Back to Top Button */}
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 active:scale-95 transition-all"
          >
            <span>Back to Top</span>
            <FaArrowUp className="text-[10px] text-amber-400" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. BOTTOM COPYRIGHT & LEGAL NOTICE BAR                                   */}
      {/* ========================================================================= */}
      <div className="border-t border-white/10 bg-[#00172b] py-4 text-center text-[11px] text-blue-200/70">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-12">
          <p>
            © {new Date().getFullYear()} PM Surya Ghar: Muft Bijli Yojana. Ministry of New and Renewable Energy (MNRE), Government of India.
          </p>
          <p className="text-[10px] text-blue-300/60">
            Facilitated for Authorized E-Mitra & CSC Centers Across India.
          </p>
        </div>
      </div>
    </footer>
  );
}