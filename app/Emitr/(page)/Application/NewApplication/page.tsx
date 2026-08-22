"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState ,  Suspense,} from "react";
import { baseapi } from "@/app/constants/api";
import SolarQuotation from "@/app/component/SolarQuotation";
import { Download } from "lucide-react";
type SolarPlan = {
  id: number;
  panel_type: string;
  capacity_watt: number;
  company: string;
  price: string;
  status: number;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
};

type SolarPlansApiResponse = {
  success: boolean;
  message?: string;
  data?: SolarPlan[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

type Inverter = {
  id: number;
  inverter_name: string;
  model_number: string;
  company: string;
  capacity_kw: number;
  phases: string[] | string;
  price: string | number;
  stock: number;
  status: number;
  description?: string | null;
};

type InvertersApiResponse = {
  success: boolean;
  message?: string;
  data?: Inverter[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

async function readResponse<T>(response: Response): Promise<T> {
  const responseText = await response.text();

  if (!responseText) {
    throw new Error("The server returned an empty response");
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error("The server returned an invalid response");
  }
}

const formatCurrency = (value: string | number) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const normalizeInverterPhases = (phases: Inverter["phases"]): string[] => {
  if (Array.isArray(phases)) {
    return phases
      .map((phase) => String(phase).trim())
      .filter(Boolean);
  }

  if (typeof phases !== "string" || !phases.trim()) {
    return [];
  }

  try {
    const parsedPhases = JSON.parse(phases);

    if (Array.isArray(parsedPhases)) {
      return parsedPhases
        .map((phase) => String(phase).trim())
        .filter(Boolean);
    }
  } catch {
    // Support comma-separated phase values returned by older APIs.
  }

  return phases
    .split(",")
    .map((phase) => phase.trim())
    .filter(Boolean);
};

const DRAFT_STORAGE_KEY = "pm_surya_ghar_application_draft";

/*
 * =====================================================
 * PACKAGE CHARGES CONFIGURATION
 * =====================================================
 * Future price changes should be made only here.
 *
 * Key format: "<inverter capacity>-<phase>"
 * Examples:
 *   3kW single phase = "3-1"
 *   5kW single phase = "5-1"
 *   5kW three phase  = "5-3"
 */
type PackageCharges = {
  bos: number;
  installation: number;
  discom: number;
  serviceCharge: number;
};

const PACKAGE_CHARGES: Record<string, PackageCharges> = {
  "3-1": {
    bos: 40000,
    installation: 7500,
    discom: 800,
    serviceCharge: 17000,
  },
  "5-1": {
    bos: 48000,
    installation: 12500,
    discom: 800,
    serviceCharge: 25000,
  },
  "5-3": {
    bos: 53000,
    installation: 12500,
    discom: 800,
    serviceCharge: 25000,
  },
};

const EMPTY_PACKAGE_CHARGES: PackageCharges = {
  bos: 0,
  installation: 0,
  discom: 0,
  serviceCharge: 0,
};

function NewApplicationContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [formData, setFormData] = useState({
    user_id: "",
    inverter_id: "",
    inverter_phase: "",
    solar_plan_id: "",
    applicant_name: "",
    father_name: "",
    mobile: "",
    email: "",
    property_type: "Owned",
    state: "",
    district: "",
    tehsil: "",
    village: "",
    pincode: "",
    consumer_number: "",
    electricity_board: "",
    sanctioned_load: "",
    aadhaar_number: "",
    rooftop_area: "0.0",
    capacity_watt: "",
    bank_name: "",
    account_number: "",
    ifsc_code: "",
    loan_required: false,
  });

  const [solarPlans, setSolarPlans] = useState<SolarPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [plansError, setPlansError] = useState("");
  useEffect(() => {
    if (!editId) return;

    const fetchApplicationForEdit = async () => {
      try {
        const response = await baseapi(`/api/pmSuryaGhar/${editId}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load application for editing.");
        }

        const appData = result.data || result;

        // Pre-fill form fields
        setFormData((prev) => ({
          ...prev,
          user_id: String(appData.user_id || prev.user_id),
          inverter_id: String(appData.inverter_id || ""),
          inverter_phase: String(appData.inverter_phase || ""),
          solar_plan_id: String(appData.solar_plan_id || ""),
          applicant_name: appData.applicant_name || "",
          father_name: appData.father_name || "",
          mobile: appData.mobile || "",
          email: appData.email || "",
          property_type: appData.property_type || "Owned",
          state: appData.state || "",
          district: appData.district || "",
          tehsil: appData.tehsil || "",
          village: appData.village || "",
          pincode: appData.pincode || "",
          consumer_number: String(appData.consumer_number || ""),
          electricity_board: appData.electricity_board || "",
          sanctioned_load: String(appData.sanctioned_load || ""),
          aadhaar_number: appData.aadhaar_number || "",
          rooftop_area: String(appData.rooftop_area || ""),
          capacity_watt: String(appData.capacity_watt || ""),
          bank_name: appData.bank_name || "",
          account_number: appData.account_number || "",
          ifsc_code: appData.ifsc_code || "",
          loan_required: Boolean(appData.loan_required),
        }));
        setExistingFiles({
          applicant_photo_file: appData.applicant_photo_file || "",
          applicant_pan_file: appData.applicant_pan_file || "",
          applicant_income_file: appData.applicant_income_file || "",
          aadhaar_file: appData.aadhaar_file || "",
          electricity_bill_file: appData.electricity_bill_file || "",
          property_proof_file: appData.property_proof_file || "",
          cancelled_cheque_file: appData.cancelled_cheque_file || "",
          commissioning_certificate_file:
            appData.commissioning_certificate_file || "",
          site_photo_post_installation_file:
            appData.site_photo_post_installation_file || "",
          aggrement_file: appData.aggrement_file || "",
        });
        setSelectedInverterCapacity(String(appData.inverter_capacity_kw || ""));
        setSelectedInverterPhase(appData.inverter_phase || "");
        setIsEditing(true);
      } catch (err) {
        console.error("Error loading application for edit:", err);
        alert(err instanceof Error ? err.message : "Could not load application details.");
      }
    };

    void fetchApplicationForEdit();
  }, [editId]);
  const [inverters, setInverters] = useState<Inverter[]>([]);
  const [invertersLoading, setInvertersLoading] = useState(true);
  const [invertersError, setInvertersError] = useState("");
  const [selectedInverterCapacity, setSelectedInverterCapacity] = useState("");
  const [selectedInverterPhase, setSelectedInverterPhase] = useState("");

  const [selectedPanelType, setSelectedPanelType] = useState("");
  const [selectedCapacity, setSelectedCapacity] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  type FileField =
    | "applicant_photo_file"
    | "applicant_income_file"
    | "applicant_pan_file"
    | "aadhaar_file"
    | "electricity_bill_file"
    | "property_proof_file"
    | "cancelled_cheque_file"
    | "commissioning_certificate_file"
    | "site_photo_post_installation_file"
    | "aggrement_file";

  type ExistingFileField = FileField;

  const [files, setFiles] = useState<Partial<Record<FileField, File>>>({});

  const [existingFiles, setExistingFiles] = useState<
    Partial<Record<ExistingFileField, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);

  const selectedInverter = useMemo(
    () =>
      inverters.find(
        (inverter) => String(inverter.id) === String(formData.inverter_id),
      ) || null,
    [inverters, formData.inverter_id],
  );

  const selectedSolarPlan = useMemo(
    () =>
      solarPlans.find(
        (plan) => String(plan.id) === String(formData.solar_plan_id),
      ) || null,
    [solarPlans, formData.solar_plan_id],
  );

  const pricing = useMemo(() => {
    const inverterCapacityWatt =
      Number(selectedInverter?.capacity_kw || 0) * 1000;
    const inverterCapacityKw = Number(selectedInverter?.capacity_kw || 0);
    const panelCapacityWatt = Number(selectedSolarPlan?.capacity_watt || 0);
    const perPanelPrice = Number(selectedSolarPlan?.price || 0);
    const inverterPrice = Number(selectedInverter?.price || 0);
    const chargeKey = `${inverterCapacityKw}-${selectedInverterPhase}`;
    const packageCharges =
      PACKAGE_CHARGES[chargeKey] || EMPTY_PACKAGE_CHARGES;
    const additionalCharges =
      packageCharges.bos +
      packageCharges.installation +
      packageCharges.discom +
      packageCharges.serviceCharge;

    if (
      inverterCapacityWatt <= 0 ||
      panelCapacityWatt <= 0 ||
      !Number.isFinite(perPanelPrice) ||
      !Number.isFinite(inverterPrice)
    ) {
      return {
        exactPanels: 0,
        requiredPanels: 0,
        perPanelPrice: 0,
        solarPanelsPrice: 0,
        inverterPrice: 0,
        packageCharges: EMPTY_PACKAGE_CHARGES,
        additionalCharges: 0,
        totalPlanPrice: 0,
      };
    }

    const exactPanels = inverterCapacityWatt / panelCapacityWatt;
    // .00-.49 goes down and .50-.99 goes up.
    const requiredPanels = Math.floor(exactPanels + 0.5);
    const solarPanelsPrice = requiredPanels * perPanelPrice;

    return {
      exactPanels,
      requiredPanels,
      perPanelPrice,
      solarPanelsPrice,
      inverterPrice,
      packageCharges,
      additionalCharges,
      totalPlanPrice:
        solarPanelsPrice + inverterPrice + additionalCharges,
    };
  }, [selectedInverter, selectedSolarPlan, selectedInverterPhase]);

  const quotationPlan = selectedSolarPlan
    ? {
      ...selectedSolarPlan,
      // Existing print components commonly read plan.price as the final price.
      // The additional fields provide the complete itemized breakup.
      price: String(pricing.totalPlanPrice),
      per_panel_price: pricing.perPanelPrice,
      required_panels: pricing.requiredPanels,
      solar_panels_price: pricing.solarPanelsPrice,
      inverter_price: pricing.inverterPrice,
      bos_price: pricing.packageCharges.bos,
      installation_price: pricing.packageCharges.installation,
      discom_price: pricing.packageCharges.discom,
      service_charge: pricing.packageCharges.serviceCharge,
      additional_charges: pricing.additionalCharges,
      total_plan_price: pricing.totalPlanPrice,
      inverter: selectedInverter,
    }
    : null;

  const inverterCapacityOptions = useMemo(
    () =>
      Array.from(
        new Set(
          inverters
            .map((inverter) => Number(inverter.capacity_kw))
            .filter((capacity) => Number.isFinite(capacity) && capacity > 0),
        ),
      ).sort((first, second) => first - second),
    [inverters],
  );

  const inverterPhaseOptions = useMemo(
    () =>
      Array.from(
        new Set(
          inverters
            .filter(
              (inverter) =>
                String(inverter.capacity_kw) === selectedInverterCapacity,
            )
            .flatMap((inverter) => normalizeInverterPhases(inverter.phases)),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [inverters, selectedInverterCapacity],
  );

  const inverterCompanyOptions = useMemo(
    () =>
      inverters
        .filter(
          (inverter) =>
            String(inverter.capacity_kw) === selectedInverterCapacity &&
            normalizeInverterPhases(inverter.phases).includes(
              selectedInverterPhase,
            ),
        )
        .sort((first, second) => {
          const companyComparison = first.company.localeCompare(second.company);

          if (companyComparison !== 0) return companyComparison;

          return first.model_number.localeCompare(second.model_number);
        }),
    [inverters, selectedInverterCapacity, selectedInverterPhase],
  );

  const panelTypeOptions = useMemo(
    () =>
      Array.from(
        new Set(
          solarPlans
            .map((plan) => plan.panel_type?.trim())
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [solarPlans],
  );

  const capacityOptions = useMemo(
    () =>
      Array.from(
        new Set(
          solarPlans
            .filter((plan) => plan.panel_type?.trim() === selectedPanelType)
            .map((plan) => Number(plan.capacity_watt))
            .filter((capacity) => Number.isFinite(capacity) && capacity > 0),
        ),
      ).sort((first, second) => first - second),
    [solarPlans, selectedPanelType],
  );

  const companyOptions = useMemo(
    () =>
      Array.from(
        new Set(
          solarPlans
            .filter(
              (plan) =>
                plan.panel_type?.trim() === selectedPanelType &&
                String(plan.capacity_watt) === selectedCapacity,
            )
            .map((plan) => plan.company?.trim())
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [solarPlans, selectedPanelType, selectedCapacity],
  );

  // Restore dependent inverter dropdowns when a saved draft contains an ID.
  useEffect(() => {
    if (!selectedInverter) return;

    const availablePhases = normalizeInverterPhases(selectedInverter.phases);
    const savedPhase = formData.inverter_phase?.trim();

    setSelectedInverterCapacity(String(selectedInverter.capacity_kw));

    if (savedPhase && availablePhases.includes(savedPhase)) {
      setSelectedInverterPhase(savedPhase);
    }

  }, [selectedInverter, formData.inverter_phase]);

  // Restore dependent dropdown values when a saved draft contains a plan ID.
  useEffect(() => {
    if (!selectedSolarPlan) return;

    setSelectedPanelType(selectedSolarPlan.panel_type?.trim() || "");
    setSelectedCapacity(String(selectedSolarPlan.capacity_watt));
    setSelectedCompany(selectedSolarPlan.company?.trim() || "");
  }, [selectedSolarPlan]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchInverters = async () => {
      setInvertersLoading(true);
      setInvertersError("");

      try {
        const params = new URLSearchParams({
          page: "1",
          limit: "100",
          status: "1",
          in_stock: "true",
          sortBy: "capacity_kw",
          sortOrder: "ASC",
        });

        const response = await baseapi(`/api/inverter?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });

        const payload = await readResponse<InvertersApiResponse>(response);

        if (!response.ok || !payload.success) {
          throw new Error(payload.message || "Unable to load inverters");
        }

        const availableInverters = (
          Array.isArray(payload.data) ? payload.data : []
        )
          .map((inverter) => ({
            ...inverter,
            phases: normalizeInverterPhases(inverter.phases),
          }))
          .filter(
            (inverter) =>
              Number(inverter.status) === 1 &&
              Number(inverter.stock) > 0 &&
              Number(inverter.capacity_kw) > 0 &&
              normalizeInverterPhases(inverter.phases).length > 0,
          )
          .sort((first, second) => {
            const capacityComparison =
              Number(first.capacity_kw) - Number(second.capacity_kw);

            if (capacityComparison !== 0) return capacityComparison;

            const companyComparison = String(first.company).localeCompare(
              String(second.company),
            );

            if (companyComparison !== 0) return companyComparison;

            return String(first.model_number).localeCompare(
              String(second.model_number),
            );
          });

        setInverters(availableInverters);

        if (availableInverters.length === 0) {
          setInvertersError("No active inverter is currently available in stock");
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        console.error("Inverters loading error:", error);
        setInverters([]);
        setInvertersError(
          error instanceof Error ? error.message : "Unable to load inverters",
        );
      } finally {
        if (!controller.signal.aborted) {
          setInvertersLoading(false);
        }
      }
    };

    void fetchInverters();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSolarPlans = async () => {
      setPlansLoading(true);
      setPlansError("");

      try {
        const params = new URLSearchParams({
          page: "1",
          limit: "100",
          status: "1",
          sortBy: "capacity_watt",
          sortOrder: "ASC",
        });

        const response = await baseapi(`/api/solarplan?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });

        const payload = await readResponse<SolarPlansApiResponse>(response);

        if (!response.ok || !payload.success) {
          throw new Error(payload.message || "Unable to load solar plans");
        }

        const activePlans = (Array.isArray(payload.data) ? payload.data : [])
          .filter((plan) => Number(plan.status) === 1)
          .sort((first, second) => {
            const panelComparison = String(first.panel_type).localeCompare(
              String(second.panel_type),
            );

            if (panelComparison !== 0) return panelComparison;

            const capacityComparison =
              Number(first.capacity_watt) - Number(second.capacity_watt);

            if (capacityComparison !== 0) return capacityComparison;

            return String(first.company).localeCompare(String(second.company));
          });

        setSolarPlans(activePlans);

        if (activePlans.length === 0) {
          setPlansError("No active solar plans are currently available");
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        console.error("Solar plans loading error:", error);
        setSolarPlans([]);
        setPlansError(
          error instanceof Error ? error.message : "Unable to load solar plans",
        );
      } finally {
        if (!controller.signal.aborted) {
          setPlansLoading(false);
        }
      }
    };

    void fetchSolarPlans();

    return () => controller.abort();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files: selectedFiles } = event.target;

    const file = selectedFiles?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG, WEBP and PDF files are allowed");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("File size must be less than 2 MB");
      event.target.value = "";
      return;
    }

    setFiles((previous) => ({
      ...previous,
      [name]: file,
    }));
  };
  useEffect(() => {
    try {
      const userData = localStorage.getItem("user");
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);

      let userId = "";

      if (userData) {
        const user = JSON.parse(userData);
        userId = String(user?.id || "");
      }

      if (savedDraft) {
        const parsedDraft = JSON.parse(savedDraft);

        setFormData((previous) => ({
          ...previous,
          ...parsedDraft,
          user_id: userId || parsedDraft.user_id || "",
        }));

        return;
      }

      setFormData((previous) => ({
        ...previous,
        user_id: userId,
      }));
    } catch (error) {
      console.error("Draft loading error:", error);

      localStorage.removeItem(DRAFT_STORAGE_KEY);
    }
  }, []);
  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          ...formData,
          saved_at: new Date().toISOString(),
        }),
      );

      alert(
        "Draft saved successfully.",
      );
    } catch (error) {
      console.error("Draft save error:", error);
      alert("Unable to save draft");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const target = e.target;
    const { name, value, type } = target;
    const nextValue =
      type === "checkbox"
        ? (target as HTMLInputElement).checked
        : value;

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    /*
     * PAN and income proof are required only for loan applications.
     * Remove previously selected loan documents when the applicant
     * switches loan requirement off.
     */
    if (name === "loan_required" && nextValue === false) {
      setFiles((previous) => {
        const updatedFiles = { ...previous };

        delete updatedFiles.applicant_pan_file;
        delete updatedFiles.applicant_income_file;

        return updatedFiles;
      });
    }
  };

  const handleInverterCapacityChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const capacity = event.target.value;
    const availablePhases = Array.from(
      new Set(
        inverters
          .filter(
            (inverter) => String(inverter.capacity_kw) === String(capacity),
          )
          .flatMap((inverter) => normalizeInverterPhases(inverter.phases)),
      ),
    );
    const automaticallySelectedPhase =
      availablePhases.length === 1 ? availablePhases[0] : "";

    setSelectedInverterCapacity(capacity);
    setSelectedInverterPhase(automaticallySelectedPhase);
    setSelectedPanelType("");
    setSelectedCapacity("");
    setSelectedCompany("");

    setFormData((previous) => ({
      ...previous,
      inverter_id: "",
      inverter_phase: automaticallySelectedPhase,
      solar_plan_id: "",
      capacity_watt: "",
    }));
  };

  const handleInverterPhaseChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const phase = event.target.value;

    setSelectedInverterPhase(phase);
    setSelectedPanelType("");
    setSelectedCapacity("");
    setSelectedCompany("");

    setFormData((previous) => ({
      ...previous,
      inverter_id: "",
      inverter_phase: phase,
      solar_plan_id: "",
      capacity_watt: "",
    }));
  };

  const handleInverterChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const inverterId = event.target.value;
    const inverter = inverters.find(
      (item) => String(item.id) === String(inverterId),
    );

    setSelectedPanelType("");
    setSelectedCompany("");
    setSelectedCapacity("");

    setFormData((previous) => ({
      ...previous,
      inverter_id: inverter ? String(inverter.id) : "",
      inverter_phase: inverter ? selectedInverterPhase : "",
      solar_plan_id: "",
      capacity_watt: "",
    }));
  };

  const handlePanelTypeChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setSelectedPanelType(event.target.value);
    setSelectedCapacity("");
    setSelectedCompany("");

    setFormData((previous) => ({
      ...previous,
      solar_plan_id: "",
      capacity_watt: "",
    }));
  };

  const handleCapacityChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setSelectedCapacity(event.target.value);
    setSelectedCompany("");

    setFormData((previous) => ({
      ...previous,
      solar_plan_id: "",
      capacity_watt: "",
    }));
  };

  const handleCompanyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const company = event.target.value;
    const plan = solarPlans.find(
      (item) =>
        item.panel_type?.trim() === selectedPanelType &&
        String(item.capacity_watt) === selectedCapacity &&
        item.company?.trim() === company,
    );

    setSelectedCompany(company);
    setFormData((previous) => ({
      ...previous,
      solar_plan_id: plan ? String(plan.id) : "",
      capacity_watt: plan ? String(plan.capacity_watt) : "",
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    const validSelectedInverter = inverters.find(
      (inverter) => String(inverter.id) === String(formData.inverter_id),
    );

    if (!validSelectedInverter) {
      alert("Please select a valid inverter");
      return;
    }

    if (
      !selectedInverterPhase ||
      !normalizeInverterPhases(validSelectedInverter.phases).includes(
        selectedInverterPhase,
      )
    ) {
      alert("Please select a valid inverter phase");
      return;
    }

    if (Number(validSelectedInverter.stock) <= 0) {
      alert("Selected inverter is currently out of stock");
      return;
    }

    const validSelectedPlan = solarPlans.find(
      (plan) => String(plan.id) === String(formData.solar_plan_id),
    );

    if (!validSelectedPlan) {
      alert("Please select a valid solar panel");
      return;
    }

    const requiredFiles: FileField[] = [
      "applicant_photo_file",
      "aadhaar_file",
      "electricity_bill_file",
      "property_proof_file",
      "cancelled_cheque_file",
      "commissioning_certificate_file",
      "site_photo_post_installation_file",
      ...(formData.loan_required
        ? ([
          "applicant_pan_file",
          "applicant_income_file",
        ] as FileField[])
        : []),
    ];

    const missingFile = requiredFiles.find(
      (field) => !files[field] && !existingFiles[field]
    );

    if (missingFile) {
      const fieldLabels: Record<FileField, string> = {
        applicant_photo_file: "Applicant passport photo",
        applicant_pan_file: "Applicant PAN photo",
        applicant_income_file: "Applicant income proof",
        aadhaar_file: "Aadhaar identification file",
        electricity_bill_file: "Latest electricity bill",
        property_proof_file: "Property ownership proof / NOC",
        cancelled_cheque_file: "Cancelled cheque / bank passbook",
        commissioning_certificate_file: "Commissioning certificate",
        site_photo_post_installation_file: "Post-installation site photo",
        aggrement_file: "aggrement_file"
      };

      alert(`${fieldLabels[missingFile]} is required`);
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, String(value));
      });

      if (validSelectedInverter) {
        payload.set("inverter_id", String(validSelectedInverter.id));
        payload.set("inverter_phase", selectedInverterPhase);
      }
      if (validSelectedPlan) {
        payload.set("solar_plan_id", String(validSelectedPlan.id));
        payload.set("capacity_watt", String(validSelectedPlan.capacity_watt));
      }

      Object.entries(files).forEach(([fieldName, file]) => {
        if (file) {
          payload.append(fieldName, file);
        }
      });

      // Choose endpoint and method based on whether we are editing or creating
      const endpoint = isEditing ? `/api/pmSuryaGhar/${editId}` : "/api/pmSuryaGhar";
      const method = isEditing ? "PUT" : "POST";

      const response = await baseapi(endpoint, {
        method,
        body: payload,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save application");
      }

      alert(isEditing ? "Application updated successfully" : "Application submitted successfully");

      if (!isEditing) {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }

      // Redirect back to listing page after successful edit/submission
      window.location.href = "/Emitr/Application/PendingApplication";

    } catch (error) {
      console.error("Application Submit/Update Error:", error);
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50   font-sans">
      <div className="  mx-auto bg-white shadow-xl rounded-2xl overflow-hidden border border-slate-100">
        {/* Modern Solar Header Banner */}
        <div className="bg-linear-to-r from-slate-900 via-slate-800 to-sky-950 text-white px-8 py-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-amber-400 opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="relative z-10 flex items-center space-x-4">
            <div className="p-3 bg-amber-500 rounded-xl shadow-lg">
              <svg
                className="w-8 h-8 text-slate-900"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 14.05a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zm-.707-8.485a1 1 0 011.414 0l.707.707a1 1 0 11-1.414 1.414l-.707-.707a1 1 0 010-1.414zM4 11a1 1 0 100-2H3a1 1 0 100 2h1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <span className="text-xs font-semibold tracking-widest uppercase text-amber-400">
                National Portal Scheme
              </span>
              <h1 className="text-3xl font-bold tracking-tight mt-0.5">
                PM Surya Ghar: Muft Bijli Yojana
              </h1>
              <p className="text-slate-300 text-sm mt-1 font-light">
                Apply online for solar rooftop installation subsidies &
                net-metering
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          {/* SECTION 1: Applicant Information */}
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <span className="h-6 w-1.5 bg-amber-500 rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800">
                1. Applicant Personal Details
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Applicant Full Name *
                </label>
                <input
                  type="text"
                  name="applicant_name"
                  required
                  value={formData.applicant_name}
                  onChange={handleChange}
                  placeholder="As per official documents"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Father's / Husband's Name
                </label>
                <input
                  type="text"
                  name="father_name"
                  value={formData.father_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  name="mobile"
                  required
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="10-digit primary number"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@domain.com"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Property Ownership Type
                </label>
                <select
                  name="property_type"
                  value={formData.property_type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 bg-white outline-none transition"
                >
                  <option value="Owned">Owned (Self-Owned Premise)</option>
                  <option value="Rented">Rented Premise</option>
                  <option value="Shared/Apartment">
                    Shared / RWA Apartment Block
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Aadhaar Number (Verification)
                </label>
                <input
                  type="text"
                  name="aadhaar_number"
                  value={formData.aadhaar_number}
                  onChange={handleChange}
                  placeholder="[Aadhaar Redacted/Omitted]"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Address Details */}
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <span className="h-6 w-1.5 bg-amber-500 rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800">
                2. Installation Address
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  District *
                </label>
                <input
                  type="text"
                  name="district"
                  required
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Tehsil
                </label>
                <input
                  type="text"
                  name="tehsil"
                  value={formData.tehsil}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Village / Premise / Street Address
                </label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  value={formData.pincode}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: Electricity Connection & Capacity Planning */}
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <span className="h-6 w-1.5 bg-amber-500 rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800">
                3. Utility Connection & Capacity
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Consumer Service Number *
                </label>
                <input
                  type="text"
                  name="consumer_number"
                  required
                  value={formData.consumer_number}
                  onChange={handleChange}
                  placeholder="Refer to your DISCOM bill"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Electricity Board / DISCOM
                </label>

                <select
                  name="electricity_board"
                  value={formData.electricity_board}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                >
                  <option value="">Select Electricity Board / DISCOM</option>
                  <option value="JVVNL">Jaipur Vidyut Vitran Nigam Ltd. (JVVNL)</option>
                  <option value="AVVNL">Ajmer Vidyut Vitran Nigam Ltd. (AVVNL)</option>
                  <option value="JDVVNL">Jodhpur Vidyut Vitran Nigam Ltd. (JDVVNL)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Sanctioned Load (w)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="sanctioned_load"
                  value={formData.sanctioned_load}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>


              <div className="min-w-0 space-y-5 md:col-span-3">
                {/* Inverter must be selected before opening solar-panel options. */}
                <div className="min-w-0 rounded-2xl border border-sky-200 bg-linear-to-br from-sky-50 to-white p-4 sm:p-5">
                  <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-900 text-xs font-black text-white">
                          1
                        </span>
                        <label className="block text-sm font-bold text-slate-800">
                          Select Inverter *
                        </label>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        First select capacity, then phase and finally company.
                      </p>
                    </div>

                    {selectedInverter && (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        Inverter selected
                      </span>
                    )}
                  </div>

                  <input
                    type="hidden"
                    name="inverter_id"
                    value={formData.inverter_id}
                    readOnly
                  />
                  <input
                    type="hidden"
                    name="inverter_phase"
                    value={formData.inverter_phase}
                    readOnly
                  />

                  <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        1. Capacity
                      </label>
                      <select
                        required
                        value={selectedInverterCapacity}
                        onChange={handleInverterCapacityChange}
                        disabled={
                          invertersLoading ||
                          inverterCapacityOptions.length === 0
                        }
                        className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      >
                        <option value="">
                          {invertersLoading
                            ? "Loading capacities..."
                            : inverterCapacityOptions.length === 0
                              ? "No capacity available"
                              : "Select capacity"}
                        </option>

                        {inverterCapacityOptions.map((capacity) => (
                          <option key={capacity} value={String(capacity)}>
                            {capacity} kW
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        2. Phase
                      </label>
                      <select
                        required
                        value={selectedInverterPhase}
                        onChange={handleInverterPhaseChange}
                        disabled={
                          !selectedInverterCapacity ||
                          inverterPhaseOptions.length === 0
                        }
                        className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      >
                        <option value="">
                          {!selectedInverterCapacity
                            ? "First select capacity"
                            : inverterPhaseOptions.length === 0
                              ? "No phase available"
                              : "Select phase"}
                        </option>

                        {inverterPhaseOptions.map((phase) => (
                          <option key={phase} value={phase}>
                            {phase}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        3. Company
                      </label>
                      <select
                        required
                        value={formData.inverter_id}
                        onChange={handleInverterChange}
                        disabled={
                          !selectedInverterPhase ||
                          inverterCompanyOptions.length === 0
                        }
                        className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      >
                        <option value="">
                          {!selectedInverterPhase
                            ? "First select phase"
                            : inverterCompanyOptions.length === 0
                              ? "No company available"
                              : "Select company"}
                        </option>

                        {inverterCompanyOptions.map((inverter) => (
                          <option key={inverter.id} value={String(inverter.id)}>
                            {inverter.company} — {inverter.model_number}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {invertersError && (
                    <p className="mt-3 text-xs font-medium text-red-600">
                      {invertersError}
                    </p>
                  )}

                  {!invertersLoading &&
                    !invertersError &&
                    !selectedInverter && (
                      <div className="mt-3 rounded-xl border border-dashed border-sky-200 bg-white/70 px-4 py-3 text-center text-xs text-slate-500">
                        Complete all three selections to unlock solar panels.
                      </div>
                    )}

                  {selectedInverter && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-sky-200 bg-white">
                      <div className="flex flex-col gap-2 border-b border-sky-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                            Selected inverter
                          </p>
                          <p className="truncate text-sm font-bold text-slate-900">
                            {selectedInverter.company} ·{" "}
                            {selectedInverter.inverter_name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            Model: {selectedInverter.model_number}
                          </p>
                        </div>

                        {/* <strong className="text-lg font-black text-emerald-700">
                          {formatCurrency(selectedInverter.price)}
                        </strong> */}
                      </div>

                      <div className="grid grid-cols-2 gap-px bg-sky-100 sm:grid-cols-3">
                        <div className="bg-white p-3">
                          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Capacity
                          </span>
                          <strong className="mt-1 block text-sm text-slate-900">
                            {selectedInverter.capacity_kw} kW
                          </strong>
                        </div>
                        <div className="bg-white p-3">
                          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Phase
                          </span>
                          <strong className="mt-1 block truncate text-sm text-slate-900">
                            {selectedInverterPhase}
                          </strong>
                        </div>
                        <div className="bg-white p-3">
                          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Company
                          </span>
                          <strong className="mt-1 block truncate text-sm text-slate-900">
                            {selectedInverter.company}
                          </strong>
                        </div>

                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Required Rooftop Area (Sq. Ft.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="rooftop_area"
                    value={
                      selectedInverter
                        ? Number(selectedInverter.capacity_kw) * 70
                        : ""
                    }
                    readOnly
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                  />
                </div>
                {!selectedInverter ? (
                  <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-lg">
                      🔒
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      Select inverter capacity, phase and company first.
                    </p>
                  </div>
                ) : (
                  <div className="min-w-0 rounded-2xl border border-amber-200 bg-linear-to-br from-amber-50/70 to-white p-4 sm:p-5">
                    <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-xs font-black text-slate-900">
                            2
                          </span>
                          <label className="block text-sm font-bold text-slate-800">
                            Select Solar Panel *
                          </label>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Choose panel technology, capacity and company. All
                          active solar panels are available.
                        </p>
                      </div>

                      {formData.solar_plan_id && (
                        <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-bold text-green-700">
                          Panel selected
                        </span>
                      )}
                    </div>

                    <input
                      type="hidden"
                      name="solar_plan_id"
                      value={formData.solar_plan_id}
                      readOnly
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
                      <div className="min-w-0">
                        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                          1. Panel Type
                        </label>
                        <select
                          required
                          value={selectedPanelType}
                          onChange={handlePanelTypeChange}
                          disabled={
                            plansLoading || panelTypeOptions.length === 0
                          }
                          className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value="">
                            {plansLoading
                              ? "Loading panel types..."
                              : panelTypeOptions.length === 0
                                ? "No panel type available"
                                : "Select panel type"}
                          </option>

                          {panelTypeOptions.map((panelType) => (
                            <option key={panelType} value={panelType}>
                              {panelType}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                          2. Capacity
                        </label>
                        <select
                          required
                          value={selectedCapacity}
                          onChange={handleCapacityChange}
                          disabled={
                            !selectedPanelType || capacityOptions.length === 0
                          }
                          className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value="">
                            {!selectedPanelType
                              ? "First select panel type"
                              : capacityOptions.length === 0
                                ? "No capacity available"
                                : "Select capacity"}
                          </option>

                          {capacityOptions.map((capacity) => (
                            <option key={capacity} value={String(capacity)}>
                              {capacity} kW
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                          3. Company
                        </label>
                        <select
                          required
                          value={selectedCompany}
                          onChange={handleCompanyChange}
                          disabled={
                            !selectedPanelType || companyOptions.length === 0
                          }
                          className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value="">
                            {!selectedPanelType
                              ? "First select panel type"
                              : companyOptions.length === 0
                                ? "No company available"
                                : "Select company"}
                          </option>

                          {companyOptions.map((company) => (
                            <option key={company} value={company}>
                              {company}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {plansError && (
                      <p className="mt-3 text-xs font-medium text-red-600">
                        {plansError}
                      </p>
                    )}
                    {!plansLoading &&
                      !plansError &&
                      solarPlans.length > 0 &&
                      !selectedSolarPlan && (
                        <div className="mt-3 rounded-xl border border-dashed border-amber-200 bg-white/70 px-4 py-3 text-center text-xs text-slate-500">
                          Select panel type, capacity and company to view panel
                          pricing.
                        </div>
                      )}
                    {selectedSolarPlan && (
                      <div className="mt-4 min-w-0 overflow-hidden rounded-2xl border border-amber-200 bg-linear-to-br from-amber-50 to-orange-50">
                        <div className="flex min-w-0 flex-col gap-3 border-b border-amber-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                              Selected solar panel
                            </p>
                            <p
                              className="mt-0.5 truncate text-base font-bold text-slate-900"
                              title={`${selectedSolarPlan.company} · ${selectedSolarPlan.panel_type}`}
                            >
                              {selectedSolarPlan.company} ·{" "}
                              {selectedSolarPlan.panel_type}
                            </p>
                          </div>

                          <div className="shrink-0 sm:text-right">
                            <span className="block text-[11px] font-medium text-slate-500">
                              Total Package Price
                            </span>
                            <strong className="text-xl font-black text-green-700">
                              {formatCurrency(pricing.totalPlanPrice)}
                            </strong>
                          </div>
                        </div>

                        <div className="grid min-w-0 grid-cols-2 gap-px bg-amber-200 sm:grid-cols-4">
                          <div className="min-w-0 bg-white/80 p-3">
                            <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Panel ID
                            </span>
                            <strong className="mt-1 block truncate text-sm text-slate-900">
                              #{selectedSolarPlan.id}
                            </strong>
                          </div>

                          <div className="min-w-0 bg-white/80 p-3">
                            <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Capacity
                            </span>
                            <strong className="mt-1 block truncate text-sm text-slate-900">
                              {selectedSolarPlan.capacity_watt} W
                            </strong>
                          </div>

                          <div className="min-w-0 bg-white/80 p-3">
                            <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Panel Company
                            </span>
                            <strong
                              className="mt-1 block truncate text-sm text-slate-900"
                              title={selectedSolarPlan.company}
                            >
                              {selectedSolarPlan.company}
                            </strong>
                          </div>

                          <div className="min-w-0 bg-white/80 p-3">
                            <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Inverter
                            </span>
                            <strong
                              className="mt-1 block truncate text-sm text-slate-900"
                              title={selectedInverter.company}
                            >
                              {selectedInverter.company}
                            </strong>
                          </div>
                        </div>

                        {selectedSolarPlan.description && (
                          <p
                            className="truncate border-t border-amber-200 px-4 py-3 text-xs text-slate-600"
                            title={selectedSolarPlan.description}
                          >
                            {selectedSolarPlan.description}
                          </p>
                        )}

                        <SolarQuotation
                          applicant={formData}
                          plan={quotationPlan!}
                          provider={{
                            name: "EMIT POWER",
                            tagline:
                              "बिजली रो टेंशन खत्म, सोलर हैं आपनो दोस्त परम",
                            address:
                              "P.No. 17, Sumer Nagar Extension, Near Partrakar Colony Road, Mansarovar, Jaipur-302020",
                            gstNumber: "08AANCM0692A1ZJ",
                            phone: "18001231405",
                            email: "ms@mssolar,in",
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* SECTION 4: Direct Subsidy Bank Credentials & Financing */}
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <span className="h-6 w-1.5 bg-amber-500 rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800">
                4. Subsidy Bank Details & Financing
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  name="account_number"
                  value={formData.account_number}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  IFSC Code
                </label>
                <input
                  type="text"
                  name="ifsc_code"
                  value={formData.ifsc_code}
                  onChange={handleChange}
                  placeholder="11-character alpha-numeric"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none transition"
                />
              </div>
              <div className="md:col-span-3 bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between mt-2">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800">
                    Do you require dynamic loan financing options?
                  </span>
                  <span className="text-xs text-slate-500">
                    Integrated system options matching Public Sector Banks
                    (PSBs).
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="loan_required"
                    checked={formData.loan_required}
                    onChange={handleChange}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 5: Mandatory Document Dossier Uploads */}
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <span className="h-6 w-1.5 bg-amber-500 rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800">
                5. Mandatory Support Documents Dossier
              </h2>
            </div>

            {formData.loan_required && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <strong>Loan documents required:</strong> Please upload the
                applicant&apos;s PAN photo and income proof to continue with
                loan financing.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  label: "Applicant Passport Photo",
                  name: "applicant_photo_file",
                  required: true,
                },
                {
                  label: "Aadhaar Identification File",
                  name: "aadhaar_file",
                  required: true,
                },
                {
                  label: "Latest Electricity Bill Copy",
                  name: "electricity_bill_file",
                  required: true,
                },
                {
                  label: "Property Ownership Proof / NOC",
                  name: "property_proof_file",
                  required: true,
                },
                {
                  label: "Cancelled Cheque Copy / Bank Passbook",
                  name: "cancelled_cheque_file",
                  required: true,
                },
                {
                  label: "Commissioning Certificate File",
                  name: "commissioning_certificate_file",
                  required: true,
                },
                {
                  label: "Site Photo Post Installation File",
                  name: "site_photo_post_installation_file",
                  required: true,
                },
                {
                  label: "Aggrement File",
                  name: "aggrement_file",
                  required: false,
                },
                ...(formData.loan_required
                  ? [
                    {
                      label: "Applicant PAN Photo",
                      name: "applicant_pan_file",
                      required: true,
                    },
                    {
                      label: "Applicant Income Proof",
                      name: "applicant_income_file",
                      required: true,
                    },
                  ]
                  : []),
              ].map((doc) => {
                const selectedFile = files[doc.name as FileField];
                const existingFile = existingFiles[doc.name as FileField];

                const fileToShow = selectedFile?.name || existingFile;

                return (
                  <div
                    key={doc.name}
                    className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 flex items-center justify-between"
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="text-sm font-semibold text-slate-700">
                        {doc.label}
                        {doc.required && (
                          <span className="ml-1 text-red-600">*</span>
                        )}
                      </span>

                      <span className="text-xs text-slate-400">
                        PDF, JPG, PNG or WEBP, maximum 2MB
                      </span>

                      {selectedFile && (
                        <span className="text-xs text-emerald-600 truncate mt-1">
                          {selectedFile.name}
                        </span>
                      )}
                    </div>
                    {fileToShow && (
                      <div className="mt-2 flex items-center gap-2 min-w-0">
                        <span className="text-xs text-emerald-600 truncate">
                          {selectedFile
                            ? selectedFile.name
                            : existingFile
                              ? "Previously uploaded file"
                              : ""}
                        </span>

                        {existingFile && !selectedFile && (
                          <a
                            href={existingFile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 text-xs font-semibold text-sky-600 hover:text-sky-800"
                          >
                            View
                          </a>
                        )}
                      </div>
                    )}
                    {doc.name === "aggrement_file" ? (
                      <div className="flex items-center gap-2">
                        {/* Download Dummy Agreement */}
                        <a
                          href="https://www.icici.bank.in/managed-assets/docs/form-center/rtgs_neft_hindi.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Download Agreement"
                          className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 inline-flex items-center justify-center"
                        >
                          <Download size={14} />
                        </a>

                        {/* Upload Agreement */}
                        <label className="cursor-pointer bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-50">
                          {selectedFile ? "Change" : "Upload"}

                          <input
                            type="file"
                            name={doc.name}
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ) : (
                      <label className="cursor-pointer bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold">
                        {selectedFile ? "Change" : "Upload"}

                        <input
                          type="file"
                          name={doc.name}
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legal Declarations & Action Submission Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400 max-w-md text-center sm:text-left">
              By submitting this form, you verify that the information matched
              against the installation configuration matches national solar
              portal framework requirements.
            </p>
            <div className="flex space-x-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 border border-slate-300 text-sm font-semibold rounded-xl text-slate-700 hover:bg-slate-50 transition shadow-sm disabled:opacity-50"
              >Save Draft
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  invertersLoading ||
                  plansLoading ||
                  !selectedInverter ||
                  !selectedSolarPlan
                }
                className="w-full sm:w-auto px-8 py-3 text-sm font-semibold rounded-xl bg-linear-to-r from-amber-500 to-amber-600 text-slate-900 disabled:opacity-50"
              >
                {submitting
                  ? "Uploading..."
                  : !selectedInverter
                    ? "Select Inverter First"
                    : !selectedSolarPlan
                      ? "Select Solar Plan First"
                      : "Submit Application"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}


export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <NewApplicationContent />
    </Suspense>
  );
}