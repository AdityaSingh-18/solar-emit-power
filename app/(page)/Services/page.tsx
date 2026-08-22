
"use client";

import Image from "next/image";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  Home,
  Landmark,
  Leaf,
  PlugZap,
  ShieldCheck,
  Sun,
  Wrench,
  Zap,
} from "lucide-react";

const services = [
  {
    icon: Home,
    title: "Rooftop Solar Installation",
    text: "Complete residential rooftop solar setup for homes, villas and apartments.",
  },
  {
    icon: Landmark,
    title: "Government Subsidy Support",
    text: "We help with subsidy eligibility, documentation and application guidance.",
  },
  {
    icon: PlugZap,
    title: "Net Metering",
    text: "Support for net meter application, approval and connection process.",
  },
  {
    icon: ClipboardCheck,
    title: "Site Inspection",
    text: "Detailed roof, shadow, load and structure inspection before installation.",
  },
  {
    icon: CreditCard,
    title: "EMI Financing",
    text: "Easy finance guidance to make your solar installation more affordable.",
  },
  {
    icon: Calculator,
    title: "Solar Calculator",
    text: "Estimate system size, cost, savings and payback based on your bill.",
  },
  {
    icon: BatteryCharging,
    title: "Battery Backup Systems",
    text: "Optional battery backup solution for night use and power outages.",
  },
  {
    icon: Wrench,
    title: "Maintenance & AMC",
    text: "Cleaning, inspection and performance support after installation.",
  },
  {
    icon: Building2,
    title: "Commercial Solar Projects",
    text: "Solar solutions for shops, offices, schools, factories and industries.",
  },
];

const process = [
  "Free consultation",
  "Electricity bill analysis",
  "Site inspection",
  "Custom solar design",
  "Subsidy documentation",
  "Net metering support",
  "Professional installation",
  "Maintenance support",
];

export default function ServicesPage() {
  return (
    <main className="w-full bg-white">
      {/* Hero */}
      <section className="px-4 py-8 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:p-10">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Our Services
            </p>

            <h1 className="mt-4 text-4xl leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Complete solar solutions for homes and businesses.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              From rooftop installation to government subsidy, net metering,
              financing and maintenance, we handle your complete solar journey
              from start to finish.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm text-white transition hover:bg-green-700">
                Get Free Quote
                <ArrowRight size={16} />
              </button>

              <button className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm text-slate-700 transition hover:bg-slate-50">
                Calculate Savings
              </button>
            </div>


          </div>

          <div className="relative overflow-hidden rounded-3xl bg-green-50">
            <Image
              src="/images/banner.png"
              alt="Solar services"
              width={900}
              height={650}
              className="h-80 w-full object-cover sm:h-120"
            />

            <div className="absolute bottom-5 left-5 max-w-60 rounded-2xl bg-white/90 p-4 shadow-sm backdrop-blur">
              <p className="text-xs text-slate-500">End-to-end Service</p>
              <h3 className="mt-1 text-2xl text-green-600">Solar Made Easy</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Inspection, installation, subsidy and support in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="px-4 pb-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              What We Provide
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Everything you need to go solar
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              We provide complete solar services for residential, commercial and
              industrial customers with proper planning and after-sales support.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Icon size={22} />
                  </div>

                  <h3 className="mt-5 text-xl text-slate-950">{item.title}</h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {item.text}
                  </p>

                  <button className="mt-5 inline-flex items-center gap-2 text-sm text-green-600">
                    Learn More
                    <ArrowRight size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Service */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-sm">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/041/904/271/small_2x/young-adorable-bunny-stand-on-collored-background-cute-baby-rabbit-for-easter-and-online-shopping-shop-for-pet-and-vegetable-photo.jpg"
              alt="Solar installation"
              width={900}
              height={650}
              className="h-75 w-full rounded-2xl object-cover sm:h-110"
            />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Rooftop Solar
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Designed according to your roof, electricity bill and future
              usage.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Every property is different. Our team studies your electricity
              consumption, roof direction, shadow area, structure strength and
              available space before designing the right solar system.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Custom system size",
                "High-efficiency panels",
                "Safe mounting structure",
                "Professional wiring",
                "Inverter setup",
                "Performance testing",
              ].map((item) => (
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
        </div>
      </section>

      {/* Process */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Our Process
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Smooth process from enquiry to savings
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((item, index) => (
              <div
                key={item}
                className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white">
                  {index + 1}
                </div>
                <h3 className="mt-5 text-lg text-slate-950">{item}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Our team guides you properly at this step and keeps the
                  process simple.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subsidy + Net Metering */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
              <FileCheck2 size={22} />
            </div>

            <h3 className="mt-5 text-2xl text-slate-950">
              Government Subsidy Assistance
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Subsidy process can feel confusing for customers. We help you
              understand eligibility, required documents and application steps
              so your solar installation becomes more affordable.
            </p>

            <div className="mt-5 space-y-3">
              {[
                "Eligibility guidance",
                "Document checklist",
                "Application support",
                "Status follow-up guidance",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-green-600" />
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Zap size={22} />
            </div>

            <h3 className="mt-5 text-2xl text-slate-950">
              Net Metering Support
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Net metering allows you to send extra solar power to the grid and
              adjust it in your bill as per applicable rules. Our team guides
              you through the process.
            </p>

            <div className="mt-5 space-y-3">
              {[
                "Net meter application",
                "Connection guidance",
                "Meter change support",
                "Bill adjustment understanding",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-green-600" />
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Maintenance
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              We support your solar system even after installation.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Solar panels need basic cleaning and periodic checks for best
              performance. Our maintenance and AMC support helps your system
              continue producing clean energy smoothly.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Panel cleaning guidance",
                "System performance check",
                "Inverter inspection",
                "Wiring and safety check",
                "Generation monitoring",
                "Service support",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <ShieldCheck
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
            <Leaf size={36} className="text-lime-200" />
            <h3 className="mt-6 text-3xl leading-tight">
              Solar is a long-term investment.
            </h3>
            <p className="mt-4 text-sm leading-7 text-white/85">
              With good design, quality products and proper maintenance, your
              solar system can produce clean electricity for many years.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                ["25 Years", "Panel Life"],
                ["Low", "Maintenance"],
                ["Clean", "Energy"],
                ["Smart", "Savings"],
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

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-slate-950 p-7 text-white sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-green-300">
                Start Your Solar Journey
              </p>
              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                Need solar installation for your home or business?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
                Share your electricity bill and location. We will suggest the
                right solar solution, estimated cost and expected savings.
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

