"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Clock,
  Briefcase,
  Receipt,
  FolderLock,
  UserPlus,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  DollarSign,
  Scale,
} from "lucide-react";
import type { PracticeArea, CasePriority } from "../../lib/types/lexicore";

export type QuickAddType = "TIME" | "CASE" | "INVOICE" | "DOCUMENT" | "CONTACT";

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: QuickAddType;
  onNavigateTab: (tab: "dashboard" | "cases" | "contacts" | "calendar" | "billing" | "documents" | "messages" | "diagnostics") => void;
  onTimeLogged?: (hours: number, description: string, matter: string) => void;
}

export function QuickAddModal({
  isOpen,
  onClose,
  initialType = "TIME",
  onNavigateTab,
  onTimeLogged,
}: QuickAddModalProps) {
  const [activeType, setActiveType] = useState<QuickAddType>(initialType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Time Entry Form State
  const [timeMatter, setTimeMatter] = useState("Vance v. Meridian Capital (Matter #2026-TX-09)");
  const [timeHours, setTimeHours] = useState("0.5");
  const [timeRate, setTimeRate] = useState("450");
  const [timeDescription, setTimeDescription] = useState("Privileged client conference regarding 2026 IRS audit exposure & revised statutory documentation.");

  // Case Form State
  const [caseTitle, setCaseTitle] = useState("");
  const [caseClient, setCaseClient] = useState("");
  const [caseArea, setCaseArea] = useState<PracticeArea>("TAX");
  const [caseLead, setCaseLead] = useState("A. Vance, Esq.");
  const [casePriority, setCasePriority] = useState<CasePriority>("HIGH");

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCompany, setContactCompany] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactRole, setContactRole] = useState("CLIENT");

  // Document Form State
  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] = useState("TAX_RETURN");

  useEffect(() => {
    setActiveType(initialType);
    setSuccessMessage(null);
  }, [initialType, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      if (activeType === "TIME") {
        if (onTimeLogged) {
          onTimeLogged(parseFloat(timeHours) || 0.1, timeDescription, timeMatter);
        }
        setSuccessMessage(`Logged ${timeHours} billable hours to ${timeMatter}`);
      } else if (activeType === "CASE") {
        setSuccessMessage(`Matter "${caseTitle || 'New Engagement'}" created successfully.`);
      } else if (activeType === "CONTACT") {
        setSuccessMessage(`Contact "${contactName}" added to firm address book.`);
      } else if (activeType === "DOCUMENT") {
        setSuccessMessage(`Document "${docTitle || 'Client Upload'}" queued for Gemini 2.5 Flash pre-flight analysis.`);
      } else if (activeType === "INVOICE") {
        onNavigateTab("billing");
        onClose();
        return;
      }

      setTimeout(() => {
        onClose();
        setSuccessMessage(null);
      }, 1200);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden text-slate-100 ring-1 ring-white/10">
        {/* Header Tabs */}
        <div className="p-5 border-b border-white/10 bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Quick Action Creator</h3>
              <p className="text-xs text-slate-400">Add operational records with automatic practice sync</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Type Selector */}
        <div className="p-3 bg-slate-950/40 border-b border-white/5 flex gap-1.5 overflow-x-auto text-xs">
          {[
            { id: "TIME" as QuickAddType, label: "Time (0.1h)", icon: Clock },
            { id: "CASE" as QuickAddType, label: "Matter", icon: Briefcase },
            { id: "CONTACT" as QuickAddType, label: "Contact", icon: UserPlus },
            { id: "DOCUMENT" as QuickAddType, label: "Document", icon: FolderLock },
            { id: "INVOICE" as QuickAddType, label: "Invoice", icon: Receipt },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveType(item.id);
                  setSuccessMessage(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Message */}
        {successMessage && (
          <div className="m-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {activeType === "TIME" && (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Select Matter / Case</label>
                <select
                  value={timeMatter}
                  onChange={(e) => setTimeMatter(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option>Vance v. Meridian Capital (Matter #2026-TX-09)</option>
                  <option>Aura Dynamics IRS Appeal (Matter #2026-TX-14)</option>
                  <option>Atlas Logistics Acquisition (Matter #2026-CORP-02)</option>
                  <option>Helios Tech Trademark Defense (Matter #2026-IP-05)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Hours (6-Min / 0.1h Units)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={timeHours}
                    onChange={(e) => setTimeHours(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {(parseFloat(timeHours) * 60 || 6).toFixed(0)} elapsed minutes
                  </span>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Hourly Rate ($/hr)</label>
                  <div className="relative">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="number"
                      value={timeRate}
                      onChange={(e) => setTimeRate(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <span className="text-[10px] text-emerald-400 mt-1 block font-mono">
                    Total Value: ${((parseFloat(timeHours) || 0) * (parseFloat(timeRate) || 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Activity Description</label>
                <textarea
                  value={timeDescription}
                  onChange={(e) => setTimeDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
                  placeholder="Detail work performed for statutory auditing & client transparency..."
                  required
                />
              </div>
            </>
          )}

          {activeType === "CASE" && (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Matter Title</label>
                <input
                  type="text"
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  placeholder="e.g. Nexus Global Tax Restructuring"
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Primary Client Name</label>
                  <input
                    type="text"
                    value={caseClient}
                    onChange={(e) => setCaseClient(e.target.value)}
                    placeholder="e.g. Nexus Global Holdings LLC"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Practice Area</label>
                  <select
                    value={caseArea}
                    onChange={(e) => setCaseArea(e.target.value as PracticeArea)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="TAX">Tax Controversy & IRS</option>
                    <option value="CORPORATE">Corporate & M&A</option>
                    <option value="LITIGATION">Commercial Litigation</option>
                    <option value="IP">Intellectual Property</option>
                    <option value="ESTATE">Estate & Trust</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Responsible Lead Attorney</label>
                  <input
                    type="text"
                    value={caseLead}
                    onChange={(e) => setCaseLead(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Initial Priority</label>
                  <select
                    value={casePriority}
                    onChange={(e) => setCasePriority(e.target.value as CasePriority)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="URGENT">Urgent (Statute Deadline &lt; 14d)</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Standard</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {activeType === "CONTACT" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Jonathan Davis"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Company / Entity</label>
                  <input
                    type="text"
                    value={contactCompany}
                    onChange={(e) => setContactCompany(e.target.value)}
                    placeholder="e.g. Davis Capital Partners"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="jonathan@daviscap.com"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Direct Phone</label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="(555) 234-8900"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Contact Classification</label>
                <select
                  value={contactRole}
                  onChange={(e) => setContactRole(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="CLIENT">Client (Retainer / Corporate Entity)</option>
                  <option value="OPPOSING_COUNSEL">Opposing Counsel</option>
                  <option value="COURT_CLERK">Court Clerk / IRS Revenue Agent</option>
                  <option value="EXPERT_WITNESS">Expert Witness / Forensic CPA</option>
                </select>
              </div>
            </>
          )}

          {activeType === "DOCUMENT" && (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Document Title / Label</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. 2025 Schedule K-1 Partnership Return"
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Target Document Category</label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="TAX_RETURN">Tax Return (Form 1040, 1065, 1120-S)</option>
                  <option value="W2_1099">W-2 / 1099 Wage & Income Statement</option>
                  <option value="LEGAL_PLEADING">Legal Pleading / Complaint</option>
                  <option value="BANK_STATEMENT">Bank Statement / Retainer Proof</option>
                  <option value="GOVERNMENT_ID">Government Photo ID</option>
                </select>
              </div>
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[11px] text-indigo-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Automated Gemini 2.5 Flash pre-flight will parse the header, verify requested format, and apply automatic PII redaction (***-**-1234) upon saving.
                </span>
              </div>
            </>
          )}

          {activeType === "INVOICE" && (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
                <Receipt className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Launch Comprehensive Invoice Engine</h4>
                <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
                  Generate compliant legal invoices with 6-minute increment logs, IOLTA escrow trust retainers, and native hardware tray routing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab("billing");
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition"
              >
                <span>Open Invoice & Trust Studio</span>
              </button>
            </div>
          )}

          {activeType !== "INVOICE" && (
            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save & Sync"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
