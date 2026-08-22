import React from 'react';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Scale, 
  ShieldAlert, 
  HelpCircle 
} from 'lucide-react';

export default function TermsAndConditionsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 bg-slate-50 text-slate-800 font-sans space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-block bg-blue-100 text-blue-900 font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider">
          Legal Agreement & Guidelines
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-blue-950 tracking-tight">
          Terms & Conditions
        </h2>
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
          Please read these terms and conditions carefully before accessing or utilizing the PM Surya Ghar authorized partner portal services, beneficiary registration, and subsidy processing tools.
        </p>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-8">
        
        {/* Section 1 */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h3>
              <p className="text-xs text-slate-500">Binding agreement for all portal users and authorized partners</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            By accessing, browsing, or registering as an authorized e-Mitra, CSC kiosk operator, vendor, or consumer beneficiary on this portal, you agree to comply with and be bound by these Terms and Conditions. If you disagree with any part of these terms, you must immediately discontinue use of the portal services.
          </p>
        </div>

        {/* Section 2 */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">2. Eligibility & Partner Responsibilities</h3>
              <p className="text-xs text-slate-500">Obligations regarding beneficiary registration forms</p>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
            <p>
              Authorized partners and operators processing consumer beneficiary forms must ensure absolute authenticity and accuracy of all uploaded documents, including electricity consumer numbers, identity credentials, and property roof specifications.
            </p>
            <ul className="space-y-2 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Partners are strictly prohibited from charging unlawful excess fees to consumers beyond authorized government processing schedules.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Account credentials must remain confidential; partners are fully responsible for all file submissions originating from their login session.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">3. Subsidy Disbursal & Verification Disclaimer</h3>
              <p className="text-xs text-slate-500">Conditions governing Direct Benefit Transfers (DBT)</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All Central Financial Assistance (CFA) subsidies and bank financing options are subject to rigorous verification, physical inspection of net meters, and final technical clearance by the respective state distribution companies (DISCOMs) and central ministry authorities. Portal administrators do not guarantee instant approval if statutory utility guidelines are unfulfilled.
          </p>
        </div>

        {/* Section 4 */}
        <div className="bg-blue-950 text-white rounded-xl p-6 sm:p-8 shadow-md border border-blue-900 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
            <h4 className="font-bold text-base">4. Modification of Terms</h4>
          </div>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed border-t border-blue-900 pt-4">
            The portal management reserves the right to amend, update, or modify these Terms and Conditions at any time without prior notice. Continued use of the platform following any modifications constitutes formal acceptance of the revised terms.
          </p>
        </div>

      </div>

    </div>
  );
}