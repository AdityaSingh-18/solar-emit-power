import React from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Lock, 
  CheckCircle, 
  AlertTriangle, 
  BookOpen, 
  Server,
  Scale,
  Globe
} from 'lucide-react';

export default function ProfessionalPolicyPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10  text-slate-800 font-sans space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-block bg-blue-100 text-blue-900 font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider">
          Legal & Regulatory Framework
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-blue-950 tracking-tight">
          Terms, Privacy & Governance Policy
        </h2>
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
          This policy document outlines the terms of service, data privacy protocols, hyperlinking standards, and regulatory compliance guidelines governing the PM Surya Ghar: Muft Bijli Yojana authorized portal.
        </p>
      </div>

      {/* Main Content Layout */}
      <div className="space-y-8">
        
        {/* Section 1: Privacy & Data Protection */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">1. Privacy & Data Protection Policy</h3>
              <p className="text-xs text-slate-500">Handling of consumer beneficiary records and partner credentials</p>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              The PM Surya Ghar authorized portal is committed to maintaining the highest standards of data privacy and information security. All personal data, electricity consumer numbers, banking details for Direct Benefit Transfer (DBT), and uploaded documents are handled in strict compliance with national information security standards.
            </p>
            <ul className="space-y-2 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Data Collection:</strong> Information collected is strictly limited to what is required for DISCOM verification, technical feasibility review, and subsidy disbursement.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Encryption Standards:</strong> All data transmissions are secured using enterprise-grade SSL/TLS encryption protocols.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Non-Disclosure:</strong> Consumer and partner data is never sold, leased, or shared with unauthorized commercial third parties.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Section 2: Hyperlinking Policy */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">2. Hyperlinking Policy</h3>
              <p className="text-xs text-slate-500">External links and portal referencing guidelines</p>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              Prior written permission or formal partner alignment is required before establishing external hyperlinks directing traffic to this portal. Authorized e-Mitra, CSC kiosks, and vendors may integrate approved portal links solely for application assistance purposes.
            </p>
            <ul className="space-y-2 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Links to the portal must open in a separate browser window and must not be loaded inside frames or proprietary software wrappers.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Misrepresentation of government affiliation or charging unauthorized service fees under the guise of official portal branding will result in immediate termination of partner credentials.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Section 3: Terms & Conditions for Partners */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">3. Terms & Conditions for Authorized Partners</h3>
              <p className="text-xs text-slate-500">Obligations of e-Mitra, CSC and VLE operators</p>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              By accessing the partner dashboard and submitting consumer beneficiary forms, operators agree to adhere strictly to the operational guidelines established by the Ministry of New and Renewable Energy (MNRE).
            </p>
            <ol className="list-decimal list-inside space-y-2 pl-1">
              <li>Operators must verify the authenticity of consumer electricity bills and identity proofs prior to form submission.</li>
              <li>Wallet balances and commission settlements are processed subject to successful technical clearance by state distribution utilities (DISCOMs).</li>
              <li>Any fraudulent file submissions or misrepresentation of installation statuses will invite legal action under applicable IT and administrative acts.</li>
            </ol>
          </div>
        </div>

        {/* Section 4: Legal Disclaimer */}
        <div className="bg-blue-950 text-white rounded-xl p-6 sm:p-8 shadow-md border border-blue-900 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
            <h4 className="font-bold text-base">4. Legal Disclaimer</h4>
          </div>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed border-t border-blue-900 pt-4">
            The content, subsidy calculations, and policy guidelines hosted on this portal are for general facilitation and administrative guidance. While utmost care is taken to ensure accuracy, final approvals, net metering clearances, and Direct Benefit Transfer (DBT) credit timelines are governed exclusively by respective state DISCOMs and central ministry oversight.
          </p>
        </div>

      </div>

    </div>
  );
}