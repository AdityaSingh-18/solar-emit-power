
"use client";

import React, { useEffect, useState } from "react";
import {
    AlertTriangle,
    CheckCircle2,
    FileCheck2,
    IndianRupee,
    Info,
    ShieldCheck,
    UserCheck,
} from "lucide-react";

type UserRole = "emitr" | "beneficiary";

interface TermsAndConditionsModalProps {
    role: UserRole;
    onAccept?: () => void;
    onVerificationChange?: (verified: boolean) => void;
}

export default function TermsAndConditionsModal({
    role,
    onAccept,
    onVerificationChange,
}: TermsAndConditionsModalProps) {
    const [isOpen, setIsOpen] = useState(true);
    const [hasReachedBottom, setHasReachedBottom] = useState(false);

    const [checks, setChecks] = useState({
        terms: false,
        payment: false,
        thirdParty: false,
        information: false,
        government: false,
        refund: false,
        responsibility: false,
        declaration: false,
    });

    const allAccepted = Object.values(checks).every(Boolean);

    const isEmitr = role === "emitr";

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const element = e.currentTarget;

        const reachedBottom =
            element.scrollTop + element.clientHeight >=
            element.scrollHeight - 20;

        if (reachedBottom) {
            setHasReachedBottom(true);
        }
    };

    const handleCheck = (key: keyof typeof checks) => {
        setChecks((previous) => ({
            ...previous,
            [key]: !previous[key],
        }));
    };
    const handleAccept = () => {
        if (!hasReachedBottom || !allAccepted) return;
        setIsOpen(false);
        onVerificationChange?.(true);
        onAccept?.();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5">
            <div className="flex h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl sm:h-[92vh]">

                {/* ================= HEADER ================= */}

                <div className="shrink-0 border-b bg-white px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                            {isEmitr ? (
                                <UserCheck size={23} />
                            ) : (
                                <ShieldCheck size={23} />
                            )}
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                                Important Agreement
                            </p>

                            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                                {isEmitr
                                    ? "E-Mitra / Partner Terms & Conditions"
                                    : "Beneficiary Terms & Conditions"}
                            </h1>
                        </div>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                        {isEmitr
                            ? "Please carefully read and understand the terms applicable to your E-Mitra / Partner registration before continuing."
                            : "Please carefully read and understand the terms applicable to your solar application before continuing."}
                    </p>
                </div>

                {/* ================= SCROLL CONTENT ================= */}

                <div
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
                >
                    {/* IMPORTANT NOTICE */}

                    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div className="flex gap-3">
                            <AlertTriangle className="mt-0.5 shrink-0 text-amber-600" />

                            <div>
                                <h2 className="font-semibold text-amber-900">
                                    Important Notice
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-amber-800">
                                    Do not make any payment to an unknown person, unofficial UPI
                                    ID, personal bank account or third party merely because they
                                    claim to represent our business, E-Mitra network or solar
                                    service.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ================= COMMON ================= */}

                    <Section
                        number="01"
                        title="Nature of the Service"
                        icon={<Info size={20} />}
                    >
                        <p>
                            Our business operates in the solar energy service sector and
                            facilitates rooftop solar application-related services,
                            documentation, coordination and customer assistance.
                        </p>

                        <p>
                            The platform/business is not itself a government department,
                            government authority or government employee merely because it
                            facilitates services related to a government solar scheme.
                        </p>

                        <p>
                            Government schemes, subsidies, approvals, inspections,
                            net-metering and DISCOM-related processes remain subject to the
                            applicable rules and decisions of the concerned authorities.
                        </p>
                    </Section>

                    {/* ================= EMITR ================= */}

                    {isEmitr && (
                        <>
                            <Section
                                number="02"
                                title="E-Mitra / Partner Registration"
                                icon={<UserCheck size={20} />}
                            >
                                <p>
                                    Individuals or businesses wishing to work as E-Mitra/partners
                                    must complete the prescribed registration and verification
                                    process.
                                </p>

                                <p>
                                    Where applicable, a joining, onboarding, registration or
                                    service fee may be charged. The applicable amount and payment
                                    method will be communicated through the authorized process.
                                </p>

                                <p>
                                    Payment of a joining or onboarding fee does not guarantee
                                    government employment, fixed income, customer leads,
                                    commission, application volume or business profit.
                                </p>
                            </Section>

                            <Section
                                number="03"
                                title="E-Mitra / Partner Identity"
                                icon={<ShieldCheck size={20} />}
                                danger
                            >
                                <p>
                                    An E-Mitra/partner must not represent himself/herself as a
                                    government employee, government officer or representative of
                                    any Ministry, DISCOM or government department unless such
                                    representation is legally and officially authorized.
                                </p>

                                <p>The partner must not:</p>

                                <ul className="list-disc space-y-2 pl-5">
                                    <li>Promise guaranteed government subsidy.</li>
                                    <li>Promise guaranteed application approval.</li>
                                    <li>Issue fake government documents or approvals.</li>
                                    <li>Collect unauthorized charges.</li>
                                    <li>Misuse company branding or logo.</li>
                                    <li>Make false government-related claims.</li>
                                </ul>
                            </Section>

                            <Section
                                number="04"
                                title="Partner Account & Login"
                                icon={<UserCheck size={20} />}
                            >
                                <p>
                                    Partner login credentials are personal and confidential.
                                    Partners must not share, sell, transfer, rent or otherwise
                                    provide their account to unauthorized persons.
                                </p>

                                <p>
                                    A partner must not use another partner's account or create
                                    fraudulent/duplicate accounts.
                                </p>
                            </Section>

                            <Section
                                number="05"
                                title="Beneficiary Handling by E-Mitra"
                                icon={<FileCheck2 size={20} />}
                            >
                                <p>
                                    An E-Mitra may assist beneficiaries with application-related
                                    processes according to the authorized workflow.
                                </p>

                                <p>The E-Mitra agrees to:</p>

                                <ul className="list-disc space-y-2 pl-5">
                                    <li>Enter correct beneficiary information.</li>
                                    <li>Upload genuine documents.</li>
                                    <li>Verify information before submission.</li>
                                    <li>Clearly communicate applicable charges.</li>
                                    <li>Provide payment acknowledgement where applicable.</li>
                                    <li>Maintain confidentiality of beneficiary information.</li>
                                </ul>
                            </Section>

                            <Section
                                number="06"
                                title="Unauthorized Charges"
                                icon={<IndianRupee size={20} />}
                                danger
                            >
                                <p>
                                    An E-Mitra/partner must not collect any amount from a
                                    beneficiary that is not officially communicated, authorized
                                    or applicable.
                                </p>

                                <p>
                                    Unauthorized collection, false promises, impersonation or
                                    fraudulent demands may result in suspension or termination of
                                    partner access and may be reported to the appropriate
                                    authority where required.
                                </p>
                            </Section>
                        </>
                    )}

                    {/* ================= BENEFICIARY ================= */}

                    {!isEmitr && (
                        <>
                            <Section
                                number="02"
                                title="Beneficiary Application Process"
                                icon={<FileCheck2 size={20} />}
                            >
                                <p>
                                    A beneficiary may use an authorized E-Mitra, partner or
                                    service point for assistance with the solar application
                                    process.
                                </p>

                                <p>
                                    The beneficiary is responsible for reviewing the information
                                    entered in the application before final submission.
                                </p>
                            </Section>

                            <Section
                                number="03"
                                title="Beneficiary Information & Documents"
                                icon={<UserCheck size={20} />}
                            >
                                <p>
                                    The beneficiary must provide true, accurate, complete and
                                    valid information and documents.
                                </p>

                                <p>
                                    This may include identity information, electricity
                                    connection details, consumer/account number, electricity
                                    bill, bank details, property-related information and other
                                    documents required for the applicable process.
                                </p>

                                <p>
                                    Forged, altered, misleading or fraudulent documents must not
                                    be submitted.
                                </p>
                            </Section>

                            <Section
                                number="04"
                                title="Token Amount / Service Charges"
                                icon={<IndianRupee size={20} />}
                            >
                                <p>
                                    Where a token amount, application service fee, processing fee
                                    or other charge is applicable, the amount and payment process
                                    should be communicated clearly before payment.
                                </p>

                                <p>
                                    Payment of a token/service amount does not guarantee
                                    government subsidy, application approval, technical
                                    feasibility, installation or net-metering approval.
                                </p>

                                <p>
                                    Always retain your payment receipt or transaction reference.
                                </p>
                            </Section>

                            <Section
                                number="05"
                                title="Government Subsidy & Approval"
                                icon={<ShieldCheck size={20} />}
                            >
                                <p>
                                    Government subsidy, eligibility, inspection, approval,
                                    net-metering and other government processes are controlled by
                                    the competent authorities and their prevailing rules.
                                </p>

                                <p>
                                    Submission of an application does not guarantee approval or
                                    release of any subsidy.
                                </p>

                                <p>
                                    Government policies, subsidy structures, eligibility
                                    criteria and procedures may change from time to time.
                                </p>
                            </Section>

                            ,

                            <Section
                                number="06"
                                title="Solar Installation & Technical Feasibility"
                                icon={<Info size={20} />}
                            >
                                <p>
                                    Solar installation may depend on site feasibility, roof
                                    condition, electricity connection, technical assessment,
                                    equipment availability, DISCOM requirements, net-metering and
                                    other approvals.
                                </p>

                                <p>
                                    Therefore, any estimated installation date or timeline should
                                    not be treated as an unconditional guarantee unless
                                    specifically confirmed in writing.
                                </p>
                            </Section>  children={undefined}            </>
                    )}


                    <Section
                        number={isEmitr ? "07" : "07"}
                        title="Third-Party Fraud & Unauthorized Payments"
                        icon={<AlertTriangle size={20} />}
                        danger
                    >
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                            <p className="font-bold text-red-800">
                                DO NOT PAY MONEY TO ANY UNAUTHORIZED PERSON.
                            </p>

                            <p className="mt-2 text-sm leading-6 text-red-700">
                                If any person, website, WhatsApp account, phone number, UPI ID,
                                bank account or social media profile uses our business name,
                                logo or employee name and asks you for money outside the
                                officially communicated process, verify the request before
                                making any payment.
                            </p>
                        </div>

                        <p>
                            Never make a payment merely because someone claims to be an
                            authorized representative.
                        </p>

                        <p>
                            Users should independently verify important payment requests
                            through the official communication channel.
                        </p>
                    </Section>

                    {/* ================= COMMON GOVERNMENT ================= */}

                    <Section
                        number="08"
                        title="Government Portal & Scheme Disclaimer"
                        icon={<ShieldCheck size={20} />}
                    >
                        <p>
                            Registration, payment, application submission or assistance
                            through an E-Mitra/partner does not guarantee government approval,
                            subsidy, installation, inspection or net-metering approval.
                        </p>

                        <p>
                            The final decision regarding eligibility, subsidy and government
                            benefits rests with the competent authority.
                        </p>
                    </Section>

                    {/* ================= REFUND ================= */}

                    <Section
                        number="09"
                        title="Cancellation, Refund & Rejection"
                        icon={<FileCheck2 size={20} />}
                    >
                        <p>
                            Cancellation and refund eligibility depend on the nature of the
                            payment, applicable refund policy, stage of the application or
                            service and reason for cancellation/rejection.
                        </p>

                        <p>
                            Government rejection, incorrect information, failed eligibility,
                            technical infeasibility or document issues may affect the
                            application and refund process.
                        </p>

                        <p>
                            Any applicable refund will be processed according to the
                            applicable refund policy and verified payment records.
                        </p>
                    </Section>

                    {/* ================= USER RESPONSIBILITY ================= */}

                    <Section
                        number="10"
                        title="User Responsibility"
                        icon={<UserCheck size={20} />}
                    >
                        <ul className="list-disc space-y-2 pl-5">
                            <li>Provide accurate and genuine information.</li>
                            <li>Provide valid documents.</li>
                            <li>Review application details before submission.</li>
                            <li>Verify payment details before making payment.</li>
                            <li>Keep payment receipts and transaction references.</li>
                            <li>Keep OTPs and login credentials confidential.</li>
                            <li>Do not misuse the platform.</li>
                            <li>Do not participate in fraudulent activities.</li>
                        </ul>
                    </Section>

                    {/* ================= DATA ================= */}

                    <Section
                        number="11"
                        title="Information & Data Protection"
                        icon={<ShieldCheck size={20} />}
                    >
                        <p>
                            Users should provide only accurate and required information for
                            the applicable service.
                        </p>

                        <p>
                            Users must not share OTPs, passwords, PINs or other confidential
                            credentials with unauthorized persons.
                        </p>

                        <p>
                            Information may be processed for application processing,
                            verification, communication, service delivery, record keeping
                            and other legitimate purposes in accordance with the applicable
                            privacy policy and law.
                        </p>
                    </Section>

                    {/* ================= MISUSE ================= */}

                    <Section
                        number="12"
                        title="Platform Misuse"
                        icon={<AlertTriangle size={20} />}
                    >
                        <p>
                            Fake applications, fraudulent documents, identity misuse,
                            unauthorized money collection, false government representation,
                            misuse of beneficiary data, account sharing or other prohibited
                            activities may result in suspension, termination and/or reporting
                            to the appropriate authority where required.
                        </p>
                    </Section>

                    {/* ================= DECLARATION ================= */}

                    <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                        <h2 className="text-xl font-bold text-slate-900">
                            {isEmitr
                                ? "E-Mitra / Partner Declaration"
                                : "Beneficiary Declaration"}
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Please read each statement carefully and accept every declaration
                            before continuing.
                        </p>

                        <div className="mt-5 space-y-3">

                            <CheckItem
                                checked={checks.terms}
                                onChange={() => handleCheck("terms")}
                            >
                                I have read, understood and agree to these Terms & Conditions.
                            </CheckItem>

                            <CheckItem
                                checked={checks.payment}
                                onChange={() => handleCheck("payment")}
                            >
                                I understand that payments must be made only through the
                                officially communicated and verified payment process.
                            </CheckItem>

                            <CheckItem
                                checked={checks.thirdParty}
                                onChange={() => handleCheck("thirdParty")}
                            >
                                I understand that I must not pay an unauthorized person merely
                                because they claim to represent the business, E-Mitra network
                                or solar service.
                            </CheckItem>

                            <CheckItem
                                checked={checks.information}
                                onChange={() => handleCheck("information")}
                            >
                                I confirm that the information and documents provided by me are
                                true, accurate and genuine.
                            </CheckItem>

                            <CheckItem
                                checked={checks.government}
                                onChange={() => handleCheck("government")}
                            >
                                I understand that government approval, subsidy, inspection,
                                net-metering and other government decisions are subject to the
                                applicable rules and decisions of the concerned authorities.
                            </CheckItem>

                            <CheckItem
                                checked={checks.refund}
                                onChange={() => handleCheck("refund")}
                            >
                                I understand that cancellation and refund, where applicable,
                                will be governed by the applicable refund policy and service
                                conditions.
                            </CheckItem>

                            <CheckItem
                                checked={checks.responsibility}
                                onChange={() => handleCheck("responsibility")}
                            >
                                I understand my responsibility to provide correct information,
                                protect my account and verify payment requests.
                            </CheckItem>

                            {isEmitr && (
                                <CheckItem
                                    checked={checks.declaration}
                                    onChange={() => handleCheck("declaration")}
                                >
                                    I understand that I am joining as an E-Mitra/partner and that
                                    this does not make me a government employee or guarantee
                                    income, customers, commission or government benefits.
                                </CheckItem>
                            )}

                            {!isEmitr && (
                                <CheckItem
                                    checked={checks.declaration}
                                    onChange={() => handleCheck("declaration")}
                                >
                                    I understand that submission of my application does not
                                    guarantee government approval, subsidy, installation or
                                    net-metering approval.
                                </CheckItem>
                            )}
                        </div>

                        <div className="h-8" />
                    </div>
                </div>

                {/* ================= FOOTER ================= */}

                <div className="shrink-0 border-t bg-white p-4 shadow-[0_-4px_15px_rgba(0,0,0,0.05)] sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2
                                size={18}
                                className={
                                    allAccepted
                                        ? "text-emerald-600"
                                        : "text-slate-400"
                                }
                            />

                            <span className="text-slate-600">
                                {allAccepted
                                    ? "All declarations accepted."
                                    : "Please accept all declarations to continue."}
                            </span>
                        </div>

                        <button
                            type="button"
                            disabled={!hasReachedBottom || !allAccepted}
                            onClick={handleAccept}
                            className={`w-full rounded-xl px-6 py-3 text-sm font-semibold transition sm:w-auto ${hasReachedBottom && allAccepted
                                ? "bg-orange-600 text-white shadow-sm hover:bg-orange-700"
                                : "cursor-not-allowed bg-slate-200 text-slate-400"
                                }`}
                        >
                            {isEmitr
                                ? "Accept & Complete Registration"
                                : "Accept & Continue Application"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* =====================================================
   SECTION COMPONENT
===================================================== */

function Section({
    number,
    title,
    icon,
    children,
    danger = false,
}: {
    number: string;
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    danger?: boolean;
}) {
    return (
        <section className="mb-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <div className="mb-4 flex items-start gap-4">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger
                        ? "bg-red-50 text-red-600"
                        : "bg-orange-50 text-orange-600"
                        }`}
                >
                    {icon}
                </div>

                <div>
                    <div className="text-xs font-semibold tracking-wider text-slate-400">
                        SECTION {number}
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                        {title}
                    </h3>
                </div>
            </div>

            <div className="space-y-3 text-sm leading-6 text-slate-600">
                {children}
            </div>
        </section>
    );
}

/* =====================================================
   CHECKBOX
===================================================== */

function CheckItem({
    checked,
    onChange,
    children,
}: {
    checked: boolean;
    onChange: () => void;
    children: React.ReactNode;
}) {
    return (
        <label
            className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${checked
                ? "border-orange-300 bg-orange-50"
                : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
        >
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="mt-1 h-4 w-4 shrink-0 accent-orange-600"
            />

            <span className="text-sm leading-6 text-slate-700">
                {children}
            </span>
        </label>
    );
} 
