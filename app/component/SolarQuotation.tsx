"use client";

import { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../constants/api";

export type QuotationApplicantData = {
  applicant_name: string;
  father_name: string;
  mobile: string;
  email: string;
  property_type: string;
  state: string;
  district: string;
  tehsil: string;
  village: string;
  pincode: string;
  consumer_number: string;
  electricity_board: string;
  sanctioned_load: string;
  rooftop_area: string;
  startdate?: string; // Optional field for the start date
};

export type QuotationSolarPlan = {
  id: number;
  panel_type: string;
  capacity_watt: number;
  company: string;
  price: string | number;
  description?: string | null;
  per_panel_price?: string | number;
  required_panels?: number;
  solar_panels_price?: string | number;
  inverter_price?: string | number;
  total_plan_price?: string | number;
  inverter?: {
    id: number;
    inverter_name: string;
    model_number: string;
    company: string;
    capacity_kw: number;
    phases: string[] | string;
    price: string | number;
    description?: string | null;
  } | null;
};

export type QuotationProviderData = {
  name: string;
  tagline: string;
  address: string;
  gstNumber: string;
  phone: string;
  email: string;
};

type SolarQuotationProps = {
  applicant: QuotationApplicantData;
  plan: QuotationSolarPlan | null;
  provider?: Partial<QuotationProviderData>;
};

type QuotationItem = {
  serialNumber: number;
  item: string;
  specifications: string[];
  quantity: string;
  make: string;
};

const DEFAULT_PROVIDER: QuotationProviderData = {
  name: "SOLAR ROOFTOP SERVICES",
  tagline: "PM Surya Ghar Installation & Support",
  address: "Authorised Rooftop Solar Installation Service Provider",
  gstNumber: "",
  phone: "",
  email: "",
};

const formatCurrency = (value: string | number) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const showValue = (value?: string | number | null) => {
  const normalizedValue = String(value ?? "").trim();
  return normalizedValue || "—";
};

const formatAddress = (applicant: QuotationApplicantData) => {
  const addressParts = [
    applicant.village,
    applicant.tehsil,
    applicant.district,
    applicant.state,
    applicant.pincode,
  ].filter((value) => value?.trim());

  return addressParts.length > 0 ? addressParts.join(", ") : "—";
};

function CustomerRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="grid grid-cols-[108px_1fr] border-b border-slate-400 last:border-b-0">
      <span className="border-r border-slate-400 bg-slate-50 px-2 py-1.5 text-[9px] font-bold uppercase tracking-wide text-slate-700">
        {label}
      </span>
      <span className="min-w-0 wrap-break-word px-2 py-1.5 text-[10px] font-semibold text-slate-950">
        {showValue(value)}
      </span>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[94px_1fr] border-b border-slate-400 last:border-b-0">
      <span className="border-r border-slate-400 bg-slate-50 px-2 py-1.5 text-[9px] font-bold text-slate-700">
        {label}
      </span>
      <span className="px-2 py-1.5 text-[10px] font-bold text-slate-950">
        {value}
      </span>
    </div>
  );
}

function SolarMark() {
  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-4 border-amber-500">
        <div className="h-7 w-7 rounded-full bg-amber-400" />
        <span className="absolute -top-1 left-1/2 h-2 w-0.5 -translate-x-1/2 bg-amber-500" />
        <span className="absolute -bottom-1 left-1/2 h-2 w-0.5 -translate-x-1/2 bg-amber-500" />
        <span className="absolute top-1/2 -left-1 h-0.5 w-2 -translate-y-1/2 bg-amber-500" />
        <span className="absolute top-1/2 -right-1 h-0.5 w-2 -translate-y-1/2 bg-amber-500" />
      </div>
      <span className="text-[9px] font-black tracking-[0.16em] text-slate-800">
        SOLAR
      </span>
    </div>
  );
}

export default function SolarQuotation({
  applicant,
  plan,
  provider,
}: SolarQuotationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const providerDetails = {
    ...DEFAULT_PROVIDER,
    ...provider,
  };

  const pricing = useMemo(() => {
    if (!plan) return null;

    const inverterCapacityKw = Number(plan.inverter?.capacity_kw || 0);
    const panelCapacityWatt = Number(plan.capacity_watt || 0);
    const perPanelPrice = Number(
      plan.per_panel_price ?? plan.price ?? 0,
    );
    const inverterPrice = Number(
      plan.inverter_price ?? plan.inverter?.price ?? 0,
    );
    const calculatedPanels =
      inverterCapacityKw > 0 && panelCapacityWatt > 0
        ? Math.floor(
          (inverterCapacityKw * 1000) / panelCapacityWatt + 0.5,
        )
        : 0;
    const requiredPanels = Number(
      plan.required_panels ?? calculatedPanels,
    );
    const solarPanelsPrice = Number(
      plan.solar_panels_price ?? requiredPanels * perPanelPrice,
    );
    const totalPlanPrice = Number(
      plan.total_plan_price ?? solarPanelsPrice + inverterPrice,
    );

    return {
      inverterCapacityKw,
      panelCapacityWatt,
      perPanelPrice,
      inverterPrice,
      requiredPanels,
      solarPanelsPrice,
      totalPlanPrice,
    };
  }, [plan]);
  const [discount, setDiscount] = useState<{
    id: number;
    name: string;
    code: string | null;
    discount_type: "flat" | "percentage";
    discount_value: number;
  } | null>(null);

  const [discountLoading, setDiscountLoading] = useState(false);
  const discountCalculation = useMemo(() => {
    if (!pricing) {
      return {
        discountAmount: 0,
        finalAmount: 0,
      };
    }

    const totalAmount = Number(pricing.totalPlanPrice || 0);

    if (!discount || totalAmount <= 0) {
      return {
        discountAmount: 0,
        finalAmount: totalAmount,
      };
    }

    let discountAmount = 0;

    if (discount.discount_type === "percentage") {
      discountAmount =
        (totalAmount * Number(discount.discount_value)) / 100;
    } else {
      discountAmount = Number(discount.discount_value);
    }

    // Discount total price se zyada nahi ho sakta
    discountAmount = Math.min(
      discountAmount,
      totalAmount,
    );

    const finalAmount = Math.max(
      totalAmount - discountAmount,
      0,
    );

    return {
      discountAmount,
      finalAmount,
    };
  }, [pricing, discount]);
  useEffect(() => {
    const fetchDiscount = async () => {
      try {
        setDiscountLoading(true);

        const response = await fetch(`${BASE_URL}/api/discounts?status=1`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch discount",
          );
        }

        const activeDiscounts = Array.isArray(result.data)
          ? result.data.filter(
            (item: any) => Number(item.status) === 1,
          )
          : [];

        // फिलहाल first active discount
        const activeDiscount = activeDiscounts[0] || null;

        if (activeDiscount) {
          setDiscount({
            id: Number(activeDiscount.id),
            name: activeDiscount.name,
            code: activeDiscount.code,
            discount_type: activeDiscount.discount_type,
            discount_value: Number(activeDiscount.discount_value),
          });
        } else {
          setDiscount(null);
        }
      } catch (error) {
        console.error("Discount fetch error:", error);
        setDiscount(null);
      } finally {
        setDiscountLoading(false);
      }
    };

    fetchDiscount();
  }, []);
  const quotationMeta = useMemo(() => {
    if (!plan) return null;

    // Use applicant.startdate if available, otherwise current date
    const parsedStartDate = applicant.startdate
      ? new Date(applicant.startdate)
      : null;

    const currentDate =
      parsedStartDate && !isNaN(parsedStartDate.getTime())
        ? parsedStartDate
        : new Date();

    const validityDate = new Date(currentDate);
    validityDate.setDate(validityDate.getDate() + 7);

    const dateCode = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("");

    const consumerCode =
      applicant.consumer_number?.trim().slice(-4).toUpperCase() || "NEW";

    return {
      number: `QTN-${plan.id}-${consumerCode}-${dateCode}`,
      date: formatDate(currentDate),
      validityDate: formatDate(validityDate),
    };
  }, [applicant.startdate, applicant.consumer_number, plan]);

  const quotationItems = useMemo<QuotationItem[]>(() => {
    if (!plan || !pricing) return [];

    const projectCapacity =
      pricing.inverterCapacityKw > 0
        ? `${pricing.inverterCapacityKw} kW`
        : "As per selected system";
    const inverter = plan.inverter;

    return [
      {
        serialNumber: 1,
        item: "Solar Module",
        specifications: [
          `${plan.panel_type} · ${plan.capacity_watt} W per module`,
          "BIS / IEC certified modules",
          "Product and performance warranty as per manufacturer",
        ],
        quantity:
          pricing.requiredPanels > 0
            ? `${pricing.requiredPanels} Panels`
            : "As required",
        make: plan.company,
      },
      {
        serialNumber: 2,
        item: "Grid-Tie String Inverter",
        specifications: [
          "BIS-certified grid-connected inverter",
          inverter
            ? `${inverter.capacity_kw} kW · Model ${inverter.model_number}`
            : "Capacity as per final system design",
          "Anti-islanding and surge protection",
          "Remote monitoring compatibility",
        ],
        quantity: "1 Set",
        make: inverter?.company || "Approved make",
      },
      {
        serialNumber: 3,
        item: "Mounting Structure",
        specifications: [
          "Galvanised structure suitable for rooftop installation",
          "Fasteners, supports and mounting accessories",
          "Structure design subject to site conditions",
        ],
        quantity: `For ${projectCapacity}`,
        make: "GI / HDG",
      },
      {
        serialNumber: 4,
        item: "Balance of System (BOS)",
        specifications: [
          "DC solar cable and AC armoured cable",
          "MC4 connectors, conduits and required accessories",
          "Cable routing as per approved installation design",
        ],
        quantity: "As required",
        make: "ISI-approved",
      },
      {
        serialNumber: 5,
        item: "Earthing System",
        specifications: [
          "Earthing electrodes with required cable",
          "Module, inverter and lightning protection earthing",
        ],
        quantity: "1 Set",
        make: "Approved make",
      },
      {
        serialNumber: 6,
        item: "ACDB / DCDB",
        specifications: [
          "Protection boxes with SPD, fuse and MCB/MCCB",
          "Ratings selected according to final system design",
        ],
        quantity: "1 Set",
        make: "Approved make",
      },
      {
        serialNumber: 7,
        item: "Lightning & Safety",
        specifications: [
          "Lightning arrester and installation accessories",
          "Safety signage and required protection material",
        ],
        quantity: "1 Set",
        make: "Approved make",
      },
      {
        serialNumber: 8,
        item: "Installation & Commissioning",
        specifications: [
          "System installation, testing and commissioning",
          "Net-metering documentation support",
          "Basic system handover and monitoring guidance",
        ],
        quantity: "1 Job",
        make: "Included",
      },
    ];
  }, [plan, pricing]);

  if (!plan || !quotationMeta || !pricing) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center rounded-2xl border border-sky-700 bg-white px-5 py-2.5 text-sm font-bold text-sky-800 shadow-sm transition hover:bg-sky-50"
        >
          Preview Quotation
        </button>
      </div>

      {isOpen && (
        <div
          className="quotation-dialog fixed inset-0 z-100 flex items-start justify-center overflow-y-auto bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quotation-title"
        >
          <div className="my-auto w-full max-w-[210mm] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="quotation-toolbar flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Technical Quotation Preview
                </p>
                <p className="text-xs text-slate-500">
                  Print the quotation or choose “Save as PDF” in the print
                  dialog.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-800"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>

            <article
              id="solar-quotation-print-area"
              className="quotation-sheet bg-white p-4 text-slate-950 sm:p-6"
            >
              <div className="border border-slate-600">
                <header className="grid grid-cols-[96px_1fr] border-b border-slate-600">
                  <div className="flex items-center justify-center border-r border-slate-600 p-3">
                    <SolarMark />
                  </div>

                  <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
                    <h2
                      id="quotation-title"
                      className="text-xl font-black tracking-[0.08em] text-slate-950 sm:text-2xl"
                    >
                      {providerDetails.name}
                    </h2>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
                      {providerDetails.tagline}
                    </p>
                    <p className="mt-1 text-[9px] text-slate-600">
                      {providerDetails.address}
                    </p>

                    {(providerDetails.phone ||
                      providerDetails.email ||
                      providerDetails.gstNumber) && (
                        <div className="mt-1.5 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[8px] font-semibold text-slate-700">
                          {providerDetails.gstNumber && (
                            <span>GST No.: {providerDetails.gstNumber}</span>
                          )}
                          {providerDetails.phone && (
                            <span>Phone: {providerDetails.phone}</span>
                          )}
                          {providerDetails.email && (
                            <span>Email: {providerDetails.email}</span>
                          )}
                        </div>
                      )}
                  </div>
                </header>

                <div className="grid grid-cols-1 border-b border-slate-600 sm:grid-cols-[1fr_250px]">
                  <div className="border-b border-slate-600 sm:border-r sm:border-b-0">
                    <CustomerRow
                      label="Name"
                      value={applicant.applicant_name}
                    />
                    <CustomerRow label="Mobile No." value={applicant.mobile} />
                    <CustomerRow
                      label="Address"
                      value={formatAddress(applicant)}
                    />
                    <CustomerRow
                      label="Project Size"
                      value={
                        pricing.inverterCapacityKw > 0
                          ? `${pricing.inverterCapacityKw} kW`
                          : "—"
                      }
                    />
                    <CustomerRow
                      label="Consumer No."
                      value={applicant.consumer_number}
                    />
                    <CustomerRow
                      label="DISCOM"
                      value={applicant.electricity_board}
                    />
                  </div>

                  <div>
                    <MetaRow
                      label="Quotation No."
                      value={quotationMeta.number}
                    />
                    <MetaRow label="Date" value={quotationMeta.date} />
                    <MetaRow
                      label="Validity Date"
                      value={quotationMeta.validityDate}
                    />
                    <MetaRow label="Plan ID" value={`#${plan.id}`} />
                    <MetaRow
                      label="Property"
                      value={showValue(applicant.property_type)}
                    />
                    <MetaRow
                      label="Sanctioned Load"
                      value={
                        applicant.sanctioned_load
                          ? `${applicant.sanctioned_load} kW`
                          : "—"
                      }
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="quotation-table w-full table-fixed border-collapse text-left">
                    <colgroup>
                      <col className="w-9.5" />
                      <col />
                      <col className="w-20.5" />
                      <col className="w-37.5" />
                    </colgroup>
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border-r border-b border-slate-600 px-2 py-2 text-center text-[9px] font-black">
                          S.N.
                        </th>
                        <th className="border-r border-b border-slate-600 px-2 py-2 text-center text-[9px] font-black">
                          ITEM & TECHNICAL SPECIFICATION
                        </th>
                        <th className="border-r border-b border-slate-600 px-2 py-2 text-center text-[9px] font-black">
                          QTY
                        </th>
                        <th className="border-b border-slate-600 px-2 py-2 text-center text-[9px] font-black">
                          MAKE
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {quotationItems.map((quotationItem) => (
                        <tr
                          key={quotationItem.serialNumber}
                          className="quotation-item-row align-top"
                        >
                          <td className="border-r border-b border-slate-500 px-1.5 py-1.5 text-center text-[9px] font-bold">
                            {quotationItem.serialNumber}.
                          </td>
                          <td className="border-r border-b border-slate-500 px-2 py-1.5">
                            <p className="text-[9px] font-black uppercase text-slate-950">
                              {quotationItem.item}
                            </p>
                            <ul className="mt-0.5 list-disc space-y-0 pl-4 text-[8px] leading-3 text-slate-700">
                              {quotationItem.specifications.map(
                                (specification) => (
                                  <li key={specification}>{specification}</li>
                                ),
                              )}
                            </ul>
                          </td>
                          <td className="border-r border-b border-slate-500 px-1.5 py-1.5 text-center text-[8px] font-bold uppercase">
                            {quotationItem.quantity}
                          </td>
                          <td className="border-b border-slate-500 px-2 py-1.5 text-center text-[8px] font-bold uppercase">
                            {quotationItem.make}
                          </td>
                        </tr>
                      ))}

                    </tbody>
                  </table>
                </div>
              </div>

              <section className="mt-3 overflow-hidden border border-slate-600">
                <div className="border-b border-slate-600 bg-slate-900 px-3 py-2 text-[10px] font-black uppercase tracking-[0.12em] text-white">
                  Commercial Price Breakdown
                </div>

                <table className="w-full table-fixed border-collapse text-left">

                  <tbody className="text-[9px]">
                    {/* ORIGINAL PRICE */}
                    <tr>
                      <td
                        colSpan={3}
                        className="border-r border-b border-slate-600 px-3 py-2 text-right"
                      >
                        <span className="font-bold uppercase text-slate-700">
                          Total Plan Price
                        </span>
                      </td>

                      <td className="border-b border-slate-600 px-2 py-2 text-right font-bold text-slate-900">
                        {formatCurrency(pricing.totalPlanPrice)}
                      </td>
                    </tr>

                    {/* DISCOUNT */}
                    {discount && discountCalculation.discountAmount > 0 && (
                      <tr className="bg-red-50">
                        <td
                          colSpan={3}
                          className="border-r border-b border-slate-600 px-3 py-2 text-right"
                        >
                          <span className="font-bold uppercase text-red-700">
                            Discount
                          </span>

                       
                        </td>

                        <td className="border-b border-slate-600 px-2 py-2 text-right font-bold text-red-700">
                          - {formatCurrency(discountCalculation.discountAmount)}
                        </td>
                      </tr>
                    )}

                    {/* FINAL AMOUNT */}
                    <tr className="bg-emerald-50">
                      <td
                        colSpan={3}
                        className="border-r border-slate-600 px-3 py-2.5 text-right"
                      >
                        <span className="block text-[11px] font-black uppercase tracking-wide text-emerald-950">
                          Final Payable Amount
                        </span>
                      </td>

                      <td className="px-2 py-2.5 text-right text-[13px] font-black text-emerald-800">
                        {formatCurrency(
                          discountCalculation.finalAmount,
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              {/* {plan.description && (
                <div className="mt-2 border border-slate-400 bg-slate-50 px-3 py-2 text-[8px] leading-3 text-slate-700">
                  <span className="font-black uppercase">Plan Note: </span>
                  {plan.description}
                </div>
              )} */}

              <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
                <div>
                  <h3 className="text-[9px] font-black uppercase underline">
                    Scope & Commercial Notes
                  </h3>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[8px] leading-3.5 text-slate-700">
                    <li>
                      The final system design is subject to site survey, shadow
                      analysis and technical feasibility.
                    </li>
                    <li>
                      Applicable government subsidy will be processed separately
                      according to scheme eligibility and approval.
                    </li>
                    <li>
                      Net-metering permission and timeline are subject to the
                      concerned DISCOM.
                    </li>
                    <li>
                      Product warranties will apply according to the respective
                      manufacturer and final service agreement.
                    </li>
                    <li>
                      Applicable tax treatment, payment schedule and exclusions
                      will be confirmed on the final tax invoice or work order.
                    </li>
                    <li className="font-semibold text-slate-800">
                      This quotation is valid for <strong>7 days</strong> from the date of issue.
                    </li>
                  </ul>
                </div>

                {/* <div className="flex flex-col justify-end pt-8 text-right">
    <div className="border-t border-slate-500 pt-1 text-[8px] font-bold uppercase">
      Authorised Signatory
    </div>
    <p className="mt-1 text-[8px] text-slate-500">
      For {providerDetails.name}
    </p>
  </div> */}
              </section>

              <footer className="mt-3 border-t border-slate-400 pt-2 text-center text-[7px] font-semibold uppercase tracking-wide text-slate-500">
                This is a system-generated quotation based on the selected solar
                plan and applicant information.
              </footer>
            </article>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }

          html,
          body {
            background: #ffffff !important;
          }

          body * {
            visibility: hidden !important;
          }

          #solar-quotation-print-area,
          #solar-quotation-print-area * {
            visibility: visible !important;
          }

          .quotation-dialog {
            position: static !important;
            inset: auto !important;
            display: block !important;
            overflow: visible !important;
            padding: 0 !important;
            background: transparent !important;
            backdrop-filter: none !important;
          }

          .quotation-dialog > div {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            overflow: visible !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          .quotation-toolbar {
            display: none !important;
          }

          #solar-quotation-print-area {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            color: #020617 !important;
            border: 0 !important;
            box-shadow: none !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .quotation-table {
            width: 100% !important;
          }

          .quotation-item-row {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </>
  );
}