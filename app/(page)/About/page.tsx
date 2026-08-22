"use client";

import Image from "next/image";
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Home,
  Landmark,
  Leaf,
  ShieldCheck,
  Sun,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";

const stats = [
  { value: "25K+", label: "Happy Customers" },
  { value: "10MW+", label: "Solar Installed" },
  { value: "40%", label: "Subsidy Support" },
  { value: "25Y", label: "Panel Warranty" },
];

const values = [
  {
    icon: ShieldCheck,
    title: "Quality Products",
    text: "We use trusted solar panels, inverters and safe mounting systems.",
  },
  {
    icon: Wrench,
    title: "Expert Installation",
    text: "Our trained engineers install systems with proper safety standards.",
  },
  {
    icon: Landmark,
    title: "Subsidy Guidance",
    text: "We help customers understand subsidy documents and process.",
  },
  {
    icon: Headphones,
    title: "After Sales Support",
    text: "We support your solar system even after installation.",
  },
];

const process = [
  "Free Consultation",
  "Electricity Bill Analysis",
  "Site Inspection",
  "Custom Solar Design",
  "Subsidy Documentation",
  "Net Metering Support",
  "Professional Installation",
  "Maintenance Support",
];

const services = [
  "Rooftop Solar Installation",
  "Government Subsidy Support",
  "Net Metering Assistance",
  "EMI Financing Guidance",
  "Battery Backup Systems",
  "Maintenance & AMC",
];

export default function AboutPage() {
  return (
    <main className="w-full bg-white">
      {/* Hero */}
      <section className="px-4 py-8 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:p-10">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              About Us
            </p>

            <h1 className="mt-4 text-4xl leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Making solar energy simple, affordable and reliable.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              We help homes, shops, offices and industries switch to clean solar
              energy with rooftop installation, subsidy support, net metering
              and long-term maintenance.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm text-white transition hover:bg-green-700">
                Get Free Consultation
                <ArrowRight size={16} />
              </button>

              <button className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm text-slate-700 transition hover:bg-slate-50">
                Explore Services
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-green-50">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/044/778/695/small_2x/solar-panels-on-a-well-exposed-wall-of-an-individual-house-making-savings-following-the-energy-crisis-eco-citizen-gesture-green-energy-photo.jpg"
              alt="Solar company"
              width={900}
              height={650}
              className="h-80 w-full object-cover sm:h-120"
            />

            <div className="absolute bottom-5 left-5 rounded-2xl bg-white/90 p-4 shadow-sm backdrop-blur">
              <p className="text-xs text-slate-500">Clean Energy Partner</p>
              <h3 className="mt-1 text-2xl text-green-600">Trusted Solar Team</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 pb-12 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-3xl bg-slate-50 p-6 text-center ring-1 ring-slate-100"
            >
              <h3 className="text-3xl text-green-600">{item.value}</h3>
              <p className="mt-2 text-sm text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-sm">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/041/904/271/small_2x/young-adorable-bunny-stand-on-collored-background-cute-baby-rabbit-for-easter-and-online-shopping-shop-for-pet-and-vegetable-photo.jpg"
              alt="Solar installation"
              width={900}
              height={650}
              className="h-75 w-full rounded-2xl object-cover sm:h-107.5"
            />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Who We Are
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              A complete solar solution company for modern energy needs.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Our goal is to make solar adoption easy for every customer. From
              site inspection to installation and after-sales support, we manage
              the complete journey with clear guidance and professional service.
            </p>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              We design solar systems according to electricity usage, roof
              space, shadow condition and customer budget so every installation
              gives better performance and long-term savings.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Vision */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
            <Sun className="text-green-600" size={34} />
            <h3 className="mt-5 text-3xl text-slate-950">Our Mission</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              To help every home and business reduce electricity bills by using
              clean, reliable and affordable solar power.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
            <Leaf className="text-green-600" size={34} />
            <h3 className="mt-5 text-3xl text-slate-950">Our Vision</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              To build a cleaner future where every rooftop becomes a source of
              green energy and long-term savings.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Why Customers Trust Us
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Reliable service from start to finish
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Icon size={22} />
                  </div>

                  <h3 className="mt-5 text-lg text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              What We Do
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              End-to-end solar services under one roof.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              We provide complete solar solutions for residential, commercial
              and industrial customers with proper planning, installation and
              support.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {services.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2
                    size={18}
                    className="mt-1 shrink-0 text-green-600"
                  />
                  <span className="text-sm leading-6 text-slate-600">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-linear-to-br from-green-600 to-emerald-700 p-7 text-white sm:p-10">
            <BatteryCharging size={38} className="text-lime-200" />

            <h3 className="mt-6 text-3xl leading-tight">
              Solar is not only installation, it is a long-term energy plan.
            </h3>

            <p className="mt-4 text-sm leading-7 text-white/85">
              We help customers understand system size, expected savings,
              subsidy process, net metering and maintenance so they can make the
              right decision.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                ["Low", "Electricity Bill"],
                ["Clean", "Energy"],
                ["Long", "System Life"],
                ["Easy", "Maintenance"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl bg-white/10 p-4">
                  <h4 className="text-2xl">{value}</h4>
                  <p className="mt-1 text-xs text-white/75">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Our Process
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Simple solar journey in clear steps
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((item, index) => (
              <div
                key={item}
                className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white">
                  {index + 1}
                </div>

                <h3 className="mt-5 text-lg text-slate-950">{item}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Our team guides you properly at this stage and keeps the
                  complete process simple and transparent.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-slate-100 p-3">
            <Image
              src="/images/banner.png"
              alt="Solar panels"
              width={900}
              height={650}
              className="h-75 w-full rounded-2xl object-cover sm:h-107.5"
            />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Quality & Safety
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Safe installation with proper products and clean execution.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Solar installation must be safe, durable and properly planned. We
              focus on product quality, structure strength, correct wiring,
              inverter placement and system performance.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Premium solar panels and inverters",
                "Strong mounting structure",
                "Proper wiring and earthing",
                "Performance testing after installation",
                "Clean and professional finishing",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <ShieldCheck size={18} className="text-green-600" />
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Support */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
          {[
            {
              icon: ClipboardCheck,
              title: "Transparent Guidance",
              text: "We explain system size, cost, savings and process clearly before installation.",
            },
            {
              icon: Truck,
              title: "On-Time Execution",
              text: "Our team plans installation properly and completes the project on schedule.",
            },
            {
              icon: Zap,
              title: "Performance Focused",
              text: "We design every system to generate better output from available roof space.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <Icon size={22} />
                </div>

                <h3 className="mt-5 text-xl text-slate-950">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-slate-950 p-7 text-white sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-green-300">
                Start Your Solar Journey
              </p>

              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                Ready to switch to clean solar energy?
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
                Share your electricity bill and property details. We will help
                you choose the right solar system for your home or business.
              </p>
            </div>

            <button className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm text-slate-950 transition hover:bg-lime-50">
              Book Free Site Visit
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}