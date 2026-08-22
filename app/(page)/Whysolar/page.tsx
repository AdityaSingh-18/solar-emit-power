"use client";

import Image from "next/image";
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Home,
  IndianRupee,
  Landmark,
  Leaf,
  Lightbulb,
  PiggyBank,
  ShieldCheck,
  Sun,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";

const benefits = [
  {
    icon: IndianRupee,
    title: "Reduce Monthly Bills",
    text: "Solar generates electricity from sunlight, so you buy less power from the grid.",
  },
  {
    icon: PiggyBank,
    title: "Long-Term Savings",
    text: "After installation, your system keeps producing power for many years.",
  },
  {
    icon: Landmark,
    title: "Subsidy Support",
    text: "Government subsidy can reduce your upfront installation cost.",
  },
  {
    icon: Leaf,
    title: "Clean Energy",
    text: "Solar reduces pollution and helps protect the environment.",
  },
];

const whyNeed = [
  "Electricity rates increase every year",
  "Monthly bills affect home and business budgets",
  "Solar gives power from your own rooftop",
  "Net metering helps use extra generated energy",
  "Low maintenance and long system life",
  "Better energy independence for the future",
];

const workingSteps = [
  {
    icon: Sun,
    title: "Sunlight Hits Panels",
    text: "Solar panels absorb sunlight during the day.",
  },
  {
    icon: Zap,
    title: "Power Is Generated",
    text: "Panels convert sunlight into usable electricity.",
  },
  {
    icon: Home,
    title: "Home Uses Solar Power",
    text: "Your appliances run on solar electricity first.",
  },
  {
    icon: BatteryCharging,
    title: "Extra Power Is Managed",
    text: "Extra energy can go to grid or battery backup.",
  },
];

const comparison = [
  ["Electricity Bill", "High monthly bill", "Low monthly bill"],
  ["Power Source", "Only grid power", "Rooftop solar + grid"],
  ["Future Cost", "Bills keep increasing", "Better cost control"],
  ["Environment", "More carbon footprint", "Clean renewable energy"],
  ["Maintenance", "No asset ownership", "Own power plant on roof"],
];

export default function WhySolarPage() {
  return (
    <main className="w-full bg-white">
      {/* Hero */}
      <section className="px-4 py-8 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:p-10">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Why Solar
            </p>

            <h1 className="mt-4 text-4xl leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Solar helps you save money and create your own power.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Solar panels turn sunlight into electricity for your home, shop,
              office or factory. It reduces your dependency on the grid and helps
              you control electricity expenses for years.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm text-white transition hover:bg-green-700">
                Calculate Savings
                <ArrowRight size={16} />
              </button>

              <button className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm text-slate-700 transition hover:bg-slate-50">
                Talk to Expert
              </button>
            </div>


          </div>

          <div className="relative overflow-hidden rounded-3xl bg-green-50">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/041/296/599/small_2x/male-workers-repair-floating-solar-panels-on-water-lake-engineers-construct-on-site-floating-solar-panels-at-sun-light-clean-energy-for-future-living-industrial-renewable-energy-of-green-power-photo.jpg"
              alt="Solar rooftop home"
              width={900}
              height={650}
              className="h-80 w-full object-cover sm:h-120"
            />

            <div className="absolute bottom-5 left-5 max-w-57.5 rounded-2xl bg-white/90 p-4 shadow-sm backdrop-blur">
              <p className="text-xs text-slate-500">Smart Investment</p>
              <h3 className="mt-1 text-2xl text-green-600">Save Every Month</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Your rooftop can generate electricity for your daily usage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-4 pb-12 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Main Benefits
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Why solar is useful for every property
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm"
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

      {/* How Solar Works */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Simple process, powerful savings
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Solar works automatically in the background. During the day, it
              produces electricity and your home uses that power first.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {workingSteps.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="relative rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white">
                    {index + 1}
                  </div>

                  <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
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

      {/* Why Need */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-slate-100 p-3">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/044/778/695/small_2x/solar-panels-on-a-well-exposed-wall-of-an-individual-house-making-savings-following-the-energy-crisis-eco-citizen-gesture-green-energy-photo.jpg"
              alt="Solar panels"
              width={900}
              height={650}
              className="h-75 w-full rounded-2xl object-cover sm:h-110"
            />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Why You Need Solar
            </p>

            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Electricity is a monthly expense. Solar turns your roof into an
              earning asset.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Without solar, you keep paying electricity bills every month. With
              solar, your rooftop produces electricity and reduces your bill.
              This makes solar useful for homes, shops, offices, schools,
              hospitals and factories.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {whyNeed.map((item) => (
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

      {/* Comparison */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Comparison
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Before solar vs after solar
            </h2>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-3 bg-slate-100 text-sm text-slate-700">
              <div className="p-4">Factor</div>
              <div className="p-4">Without Solar</div>
              <div className="p-4">With Solar</div>
            </div>

            {comparison.map(([factor, withoutSolar, withSolar]) => (
              <div
                key={factor}
                className="grid grid-cols-3 border-t border-slate-100 text-sm text-slate-600"
              >
                <div className="p-4 text-slate-950">{factor}</div>
                <div className="p-4">{withoutSolar}</div>
                <div className="p-4 text-green-600">{withSolar}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Extra Info Cards */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-3">
          {[
            {
              icon: TrendingDown,
              title: "Lower Running Cost",
              text: "Solar reduces the electricity you buy from the grid, which helps lower your monthly expenses.",
            },
            {
              icon: ShieldCheck,
              title: "Safe Long-Term System",
              text: "Quality solar panels work for many years with simple maintenance and periodic cleaning.",
            },
            {
              icon: Lightbulb,
              title: "Smart Future Choice",
              text: "Solar prepares your property for future energy needs like EV charging and battery backup.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm"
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
      <section className="px-4 pb-16 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-linear-to-br from-green-600 to-emerald-700 p-7 text-white sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-green-100">
                Start Saving
              </p>
              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                Want to know how much you can save with solar?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/85">
                Share your monthly electricity bill and roof details. We will
                suggest the right solar system size for your property.
              </p>
            </div>

            <button className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm text-slate-950 transition hover:bg-lime-50">
              Get Free Solar Quote
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}