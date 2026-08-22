"use client";

import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  Home,
  Landmark,
  MapPin,
  School,
  Store,
  Zap,
} from "lucide-react";

const stats = [
  { value: "250+", label: "Projects Completed" },
  { value: "10MW+", label: "Solar Capacity Installed" },
  { value: "25K+", label: "Happy Customers" },
  { value: "40%", label: "Subsidy Assistance" },
];

const projects = [
  {
    icon: Home,
    title: "Residential Rooftop Solar",
    category: "Home Project",
    location: "Jaipur, Rajasthan",
    size: "5kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/011/875/971/small_2x/photovoltaic-panel-new-technology-for-store-and-use-the-power-from-the-nature-with-human-life-sustainable-energy-and-environmental-friend-concept-photo.jpg",
    desc: "Installed rooftop solar system for a residential house to reduce monthly electricity bills.",
    points: ["Premium solar panels", "Net metering support", "Subsidy guidance"],
  },
  {
    icon: Store,
    title: "Shop Solar Installation",
    category: "Commercial Project",
    location: "Ajmer, Rajasthan",
    size: "10kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/014/301/307/small_2x/solar-panels-producing-clean-energy-on-a-roof-of-a-residential-house-during-sunset-photo.jpg",
    desc: "Solar setup for a shop with daytime power usage and better monthly savings.",
    points: ["Custom structure", "Fast installation", "Bill saving solution"],
  },
  {
    icon: Building2,
    title: "Office Solar Project",
    category: "Business Project",
    location: "Jodhpur, Rajasthan",
    size: "25kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/048/842/284/small_2x/team-engineers-men-and-woman-checking-and-inspecting-on-construction-with-sunset-sky-people-operation-wind-turbine-for-electrical-of-clean-energy-and-environment-industrial-of-sustainable-photo.jpg",
    desc: "Complete solar power solution for office building with long-term energy savings.",
    points: ["Commercial design", "Safe wiring", "Performance testing"],
  },
  {
    icon: Factory,
    title: "Industrial Solar Plant",
    category: "Industrial Project",
    location: "Bhilwara, Rajasthan",
    size: "100kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/044/778/695/small_2x/solar-panels-on-a-well-exposed-wall-of-an-individual-house-making-savings-following-the-energy-crisis-eco-citizen-gesture-green-energy-photo.jpg",
    desc: "Large solar plant installation for industrial electricity usage and cost reduction.",
    points: ["Heavy load planning", "Strong mounting", "High output system"],
  },
  {
    icon: School,
    title: "School Solar Project",
    category: "Institutional Project",
    location: "Kota, Rajasthan",
    size: "30kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/045/600/861/small_2x/aerial-top-view-of-a-solar-panels-power-plantvoltaic-solar-panels-at-sunrise-and-sunset-in-countryside-from-above-modern-technology-climate-care-earth-saving-renewable-energy-concept-photo.jpg",
    desc: "Solar installation for school campus to reduce electricity expenses and promote clean energy.",
    points: ["Clean energy campus", "Low maintenance", "Long-term savings"],
  },
  {
    icon: Landmark,
    title: "Government Subsidy Project",
    category: "Subsidy Project",
    location: "Udaipur, Rajasthan",
    size: "3kW System",
    image: "https://static.vecteezy.com/system/resources/thumbnails/041/296/599/small_2x/male-workers-repair-floating-solar-panels-on-water-lake-engineers-construct-on-site-floating-solar-panels-at-sun-light-clean-energy-for-future-living-industrial-renewable-energy-of-green-power-photo.jpg",
    desc: "Residential solar project completed with subsidy documentation and approval support.",
    points: ["Subsidy documents", "Application support", "Net meter guidance"],
  },
];

const projectTypes = [
  "Residential Solar",
  "Commercial Solar",
  "Industrial Solar",
  "School & Institution Solar",
  "Government Subsidy Projects",
  "Battery Backup Projects",
];

export default function page() {
  return (
    <main className="w-full bg-white">
      {/* Hero */}
      <section className="px-4 py-8 sm:px-6 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:p-10">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Our Projects
            </p>

            <h1 className="mt-4 text-4xl leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Solar projects we have successfully worked on.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              We work on residential, commercial, industrial and institutional
              solar projects with proper planning, installation, subsidy support
              and after-sales service.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm text-white transition hover:bg-green-700">
                Start Your Project
                <ArrowRight size={16} />
              </button>

              <button className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm text-slate-700 transition hover:bg-slate-50">
                View All Projects
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-green-50">
            <Image
              src="https://static.vecteezy.com/system/resources/thumbnails/044/778/695/small_2x/solar-panels-on-a-well-exposed-wall-of-an-individual-house-making-savings-following-the-energy-crisis-eco-citizen-gesture-green-energy-photo.jpg"
              alt="Solar projects"
              width={900}
              height={650}
              className="h-80 w-full object-cover sm:h-120"
            />

            <div className="absolute bottom-5 left-5 rounded-2xl bg-white/90 p-4 shadow-sm backdrop-blur">
              <p className="text-xs text-slate-500">Completed Capacity</p>
              <h3 className="mt-1 text-2xl text-green-600">10MW+ Installed</h3>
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

      {/* Project Types */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Project Categories
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Solar work we handle
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projectTypes.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"
              >
                <CheckCircle2 size={20} className="shrink-0 text-green-600" />
                <span className="text-sm text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              Completed Projects
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Projects we worked on
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Here are some types of solar projects we complete for homes,
              shops, offices, schools and industries.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const Icon = project.icon;

              return (
                <div
                  key={project.title}
                  className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative">
                    <Image
                      src={project.image}
                      alt={project.title}
                      width={700}
                      height={450}
                      className="h-56 w-full object-cover"
                    />

                    <div className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs text-green-700 shadow-sm backdrop-blur">
                      {project.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                        <Icon size={22} />
                      </div>

                      <div>
                        <h3 className="text-xl leading-tight text-slate-950">
                          {project.title}
                        </h3>

                        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <MapPin size={15} />
                          {project.location}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-slate-500">
                          System Size
                        </span>
                        <span className="text-sm text-green-600">
                          {project.size}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-7 text-slate-600">
                      {project.desc}
                    </p>

                    <div className="mt-5 space-y-3">
                      {project.points.map((point) => (
                        <div key={point} className="flex items-center gap-3">
                          <CheckCircle2
                            size={17}
                            className="shrink-0 text-green-600"
                          />
                          <span className="text-sm text-slate-600">
                            {point}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button className="mt-6 inline-flex items-center gap-2 text-sm text-green-600">
                      View Details
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-green-600">
              How We Work
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-slate-950 sm:text-4xl">
              Every project follows a clear process
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Site Inspection",
              "Solar Design",
              "Installation Work",
              "Testing & Handover",
            ].map((item, index) => (
              <div
                key={item}
                className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white">
                  {index + 1}
                </div>

                <h3 className="mt-5 text-lg text-slate-950">{item}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Our team handles this step carefully to deliver a safe,
                  reliable and high-performing solar system.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6 lg:px-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-slate-950 p-7 text-white sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-green-300">
                Start Your Project
              </p>

              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                Want solar installation for your home or business?
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
                Share your electricity bill and property details. We will
                suggest the right solar system size, cost and expected savings.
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