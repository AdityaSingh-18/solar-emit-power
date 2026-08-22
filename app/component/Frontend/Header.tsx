"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { IconType } from "react-icons";

// Reusable Calculator Modal
import SolarCalculatorModal from "../SolarCalculatorModal";

// Icons from react-icons
import {
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaWhatsapp,
  FaPhoneVolume,
  FaHandshake,
  FaCalculator,
} from "react-icons/fa6";

import {
  FiMail,
  FiLogIn,
  FiHome,
  FiInfo,
  FiShield,
  FiFileText,
  FiMenu,
  FiX,
  FiChevronRight,
  FiGrid,
} from "react-icons/fi";

interface NavLinkItem {
  name: string;
  href: string;
  icon: IconType;
  highlight?: boolean;
  isCalculatorModal?: boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  { name: "Home", href: "/", icon: FiHome },
  { name: "About Scheme", href: "/about-scheme", icon: FiInfo },
  { name: "Partner Benefits", href: "/partner-benefits", icon: FaHandshake, highlight: true },
  { name: "Subsidy & Loan Calculator", href: "#", icon: FaCalculator, isCalculatorModal: true },
  { name: "Policy", href: "/policy", icon: FiShield },
  { name: "Terms & Conditions", href: "/terms-and-conditions", icon: FiFileText },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState<boolean>(false);
  const pathname = usePathname();

  // Prevent background scrolling when mobile menu is active
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  const closeMenu = (): void => setIsMenuOpen(false);

  const handleNavClick = (link: NavLinkItem, e: React.MouseEvent): void => {
    if (link.isCalculatorModal) {
      e.preventDefault();
      setIsCalculatorOpen(true);
      closeMenu();
    }
  };

  return (
    <>
      {/* Reusable Calculator Modal */}
      <SolarCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />

      <header className="sticky top-0 z-50 w-full bg-white shadow-xs border-b border-gray-100">
        {/* ========================================================================= */}
        {/* 1. TOP BAR (Solar Deep Blue & Amber Accents)                             */}
        {/* ========================================================================= */}
        <div className="bg-[#003865] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 sm:px-6 lg:px-12">
            {/* Left: Indian Flag Badge & Toll Free */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="sm:flex hidden items-center gap-1.5 font-medium text-xs text-white/90">
                <span className="inline-flex   shrink-0 overflow-hidden0">
                   <Image
                    src="https://pmsuryaghar.gov.in/assets/images/flag.svg"
                    alt="Indian Flag" width={27} height={7}/>
                </span>
                <span className="hidden sm:inline">PM Surya Ghar Authorized Partner Portal</span>
              </div>

              <span className="hidden text-white/30 sm:inline">|</span>

              <a
                href="tel:15555"
                className="flex items-center gap-1.5 text-xs font-medium text-white transition-colors hover:text-amber-300"
              >
                <FaPhoneVolume className="text-amber-400 text-xs" />
                <span>Call Us: +91-9119377752</span>
              </a>
            </div>

            {/* Right: Social Media Icons + WhatsApp */}
            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/919119377752"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <FaWhatsapp className="text-sm" />
                <span>WhatsApp Help</span>
              </a>

              <span className="hidden text-white/30 sm:inline">|</span>

              <div className="flex items-center sm:gap-1.5 gap-1 text-white/80">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="rounded-full p-2 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <FaFacebookF className="text-xs" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="rounded-full p-2 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <FaXTwitter className="text-xs" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-full p-2 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <FaLinkedinIn className="text-xs" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="rounded-full p-2 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <FaInstagram className="text-xs" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. MIDDLE BAR (Logo & Brand Action Buttons)                              */}
        {/* ========================================================================= */}
        <div className="border-b border-gray-100 bg-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-12">
            {/* Brand Logo */}
            {/* LEFT: Government Style Brand Entity */}
            <Link href="/" onClick={closeMenu} className="flex items-center gap-3 sm:gap-4">

              {/* EMIT POWER SECTION */}
              <div className="sm:flex hidden items-center gap-2.5">
                {/* Ashoka Stambh / Solar Emblem */}
                

                {/* Emit Power Bilingual Typography */}
                <div className="flex flex-col justify-center leading-none">
                  <span className="text-[9px] sm:text-[10px] font-bold text-gray-700 tracking-tight">
                    ईमिट पॉवर
                  </span>
                  <span className="text-xs sm:text-sm font-black tracking-wider text-[#003865] uppercase mt-0.5">
                    EMIT POWER
                  </span>
                  <span className="text-[8px] sm:text-[9px] font-semibold text-[#0077c8] tracking-tight mt-0.5">
                    SOLAR ENERGY PORTAL
                  </span>
                </div>
              </div>

              {/* VERTICAL DIVIDER LINE (Exact as Reference Image) */}
              <div className="h-9 sm:block hidden sm:h-11 w-[1.5px] bg-gray-300" />

              {/* PM SURYA GHAR LOGO */}
              <div className="relative h-10 w-36 sm:h-12 sm:w-48 shrink-0">
                <Image
                  src="/muft-pm-surya-ghar-yojna.svg"
                  alt="PM Surya Ghar: Muft Bijli Yojana"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>

            </Link>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              {/* Emitra Panel */}
              <Link
                href="/Elogin"
                className="flex items-center gap-2 rounded-lg border border-[#004b87]/30 bg-blue-50/50 px-4 py-2 text-sm font-medium text-[#004b87] transition-colors hover:bg-blue-100/60"
              >
                <FiGrid className="text-base text-[#004b87]" />
                <span>Emitra Panel</span>
              </Link>

              {/* Login */}
              <Link
                href="/Elogin"
                className="flex items-center gap-2 rounded-lg bg-[#004b87] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#003865] active:scale-98 shadow-xs"
              >
                <FiLogIn className="text-base" />
                <span>Login</span>
              </Link>
            </div>

            {/* Mobile Right Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/Elogin"
                className="flex items-center gap-1.5 rounded-lg bg-[#004b87] px-3.5 py-2 text-xs font-medium text-white active:scale-95 transition-all"
              >
                <FiLogIn className="text-xs" />
                <span>Login</span>
              </Link>

              <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95 transition-all"
              >
                {isMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. DESKTOP NAVIGATION BAR (With Modal Trigger)                           */}
        {/* ========================================================================= */}
        <div className="hidden border-b border-gray-100 bg-[#f9fafb] lg:block">
          <div className="mx-auto flex max-w-[1440px] items-center px-4 sm:px-6 lg:px-12">
            <nav className="flex items-center gap-1 py-1.5">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive = !link.isCalculatorModal && pathname === link.href;

                return link.isCalculatorModal ? (
                  <button
                    key={link.name}
                    type="button"
                    onClick={(e) => handleNavClick(link, e)}
                    className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200/60 hover:text-gray-900 transition-colors"
                  >
                    <Icon className="text-base text-amber-500" />
                    <span>{link.name}</span>
                  </button>
                ) : (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isActive
                        ? "bg-[#004b87] text-white shadow-xs"
                        : "text-gray-600 hover:bg-gray-200/60 hover:text-gray-900"
                      }`}
                  >
                    <Icon
                      className={`text-base ${isActive ? "text-amber-400" : "text-gray-500"
                        }`}
                    />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. MOBILE SLIDE-DOWN DRAWER                                              */}
        {/* ========================================================================= */}
        {isMenuOpen && (
          <div className="fixed inset-x-0 bottom-0 top-[108px] z-50 flex flex-col bg-white lg:hidden">
            {/* Quick Action Grid */}
            <div className="grid grid-cols-2 gap-2.5 border-b border-gray-100 bg-gray-50 p-4">
              <Link
                href="/contact"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-xs font-medium text-gray-700 active:bg-gray-100"
              >
                <FiMail className="text-sm text-gray-500" />
                <span>Contact Us</span>
              </Link>

              <Link
                href="/Elogin"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#004b87]/30 bg-blue-50/60 py-3 text-xs font-medium text-[#004b87] active:bg-blue-100"
              >
                <FiGrid className="text-sm text-[#004b87]" />
                <span>Emitra Panel</span>
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400">
                Quick Navigation
              </p>

              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive = !link.isCalculatorModal && pathname === link.href;

                return link.isCalculatorModal ? (
                  <button
                    key={link.name}
                    type="button"
                    onClick={(e) => handleNavClick(link, e)}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg p-2 bg-amber-50 text-amber-600">
                        <Icon className="text-base" />
                      </span>
                      <span>{link.name}</span>
                    </div>
                    <FiChevronRight className="text-sm text-gray-400" />
                  </button>
                ) : (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${isActive
                        ? "bg-[#004b87] text-white"
                        : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-lg p-2 ${isActive
                            ? "bg-white/10 text-amber-300"
                            : "bg-gray-100 text-gray-600"
                          }`}
                      >
                        <Icon className="text-base" />
                      </span>
                      <span>{link.name}</span>
                    </div>

                    <FiChevronRight
                      className={`text-sm ${isActive ? "text-white/60" : "text-gray-400"
                        }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Mobile Footer Support */}
            <div className="border-t border-gray-100 bg-gray-50 p-4">
              <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-gray-200/80">
                <div className="flex flex-col">
                  <span className="text-[11px] text-gray-500 font-medium">
                    Need Help / Support?
                  </span>
                  <span className="text-xs font-medium text-[#004b87]">
                    Toll Free: 15555
                  </span>
                </div>

                <a
                  href="tel:15555"
                  className="flex items-center gap-1.5 rounded-lg bg-[#004b87] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#003865]"
                >
                  <FaPhoneVolume className="text-amber-400 text-xs" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}