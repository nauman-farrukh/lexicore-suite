"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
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
  Upload,
} from "lucide-react";
import type { PracticeArea, CasePriority, ContactRecord } from "../../lib/types/lexicore";
import {
  practice,
  usePracticeData,
  isOpenCase,
  MAX_STORED_FILE_BYTES,
  type DocStatus,
} from "../../lib/store/practiceStore";

export type QuickAddType = "TIME" | "CASE" | "INVOICE" | "DOCUMENT" | "CONTACT";

type NavTab = "dashboard" | "cases" | "contacts" | "calendar" | "billing" | "documents" | "messages" | "diagnostics";

/** Optional values to pre-fill the form (e.g. hours from the running timer). */
export interface QuickAddPrefill {
  caseId?: string;
  hours?: number;
  description?: string;
}

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: QuickAddType;
  prefill?: QuickAddPrefill | null;
  onNavigateTab: (tab: NavTab) => void;
  /** Called after a time entry has been saved (e.g. to reset the stopwatch). */
  onTimeLogged?: (hours: number, description: string, matter: string) => void;
}

const inputCls =
  "w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500";
const labelCls = "block text-slate-300 font-semibold mb-1.5";

const DOC_TYPE_TO_CATEGORY: Record<string, string> = {
  TAX_RETURN: "TAX",
  W2_1099: "TAX",
  LEGAL_PLEADING: "LITIGATION",
  BANK_STATEMENT: "CORPORATE",
  GOVERNMENT_ID: "CORPORATE",
};

/** Largest file we will send to the AI route (Vercel request bodies cap at ~4.5 MB). */
const MAX_AI_BYTES = 3 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function QuickAddModal({
  isOpen,
  onClose,
  initialType = "TIME",
  prefill = null,
  onNavigateTab,
  onTimeLogged,
}: QuickAddModalProps) {
  const { cases } = usePracticeData();
  const openCases = useMemo(() => cases.filter(isOpenCase), [cases]);

  const [activeType, setActiveType] = useState<QuickAddType>(initialType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Time Entry
  const [timeCaseId, setTimeCaseId] = useState("");
  const [timeHours, setTimeHours] = useState("0.5");
  const [timeRate, setTimeRate] = useState("450");
  const [timeDescription, setTimeDescription] = useState("");

  // Case
  const [caseTitle, setCaseTitle] = useState("");
  const [caseClient, setCaseClient] = useState("");
  const [caseClientEmail, setCaseClientEmail] = useState("");
  const [caseArea, setCaseArea] = useState<PracticeArea>("TAX");
  const [caseLead, setCaseLead] = useState("Eleanor Vance, Esq., CPA");
  const [casePriority, setCasePriority] = useState<CasePriority>("HIGH");
  const [caseDeadline, setCaseDeadline] = useState("");

  // Contact
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCompany, setContactCompany] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactCity, setContactCity] = useState("");
  const [contactRole, setContactRole] = useState<ContactRecord["contactType"]>("CLIENT");

  // Document
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("TAX_RETURN");
  const [docCaseId, setDocCaseId] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset / pre-fill every time the modal opens.
  useEffect(() => {
    if (!isOpen) return;
    setActiveType(initialType);
    setSuccessMessage(null);
    setErrorMessage(null);
    setIsSubmitting(false);

    const firstCase = prefill?.caseId || openCases[0]?.id || "";
    setTimeCaseId(firstCase);
    setDocCaseId(prefill?.caseId || openCases[0]?.id || "");
    setTimeHours(prefill?.hours ? String(prefill.hours) : "0.5");
    setTimeDescription(prefill?.description || "");
    setCaseTitle("");
    setCaseClient("");
    setCaseClientEmail("");
    setCaseDeadline("");
    setContactName("");
    setContactEmail("");
    setContactCompany("");
    setContactPhone("");
    setContactCity("");
    setDocTitle("");
    setDocFile(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialType, prefill]);

  // Keep the selected matter valid if the list changes.
  useEffect(() => {
    if (isOpen && !openCases.some((c) => c.id === timeCaseId)) setTimeCaseId(openCases[0]?.id || "");
    if (isOpen && !openCases.some((c) => c.id === docCaseId)) setDocCaseId(openCases[0]?.id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCases, isOpen]);

  if (!isOpen) return null;

  const finish = (message: string, goTo?: NavTab) => {
    setSuccessMessage(message);
    setTimeout(() => {
      onClose();
      if (goTo) onNavigateTab(goTo);
    }, 900);
  };

  /** Ask the AI route to inspect an uploaded file. Never marks a file VERIFIED unless the AI really did. */
  const runPreFlight = async (docId: string, dataUrl: string, mimeType: string) => {
    try {
      const res = await fetch("/api/documents/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileBase64: dataUrl, mimeType, expectedType: docType }),
      });
      if (!res.ok) throw new Error(`AI unavailable (${res.status})`);
      const result = await res.json();
      const status: DocStatus =
        result.complianceStatus === "PASS" ? "VERIFIED" : result.complianceStatus === "WARNING" ? "WARNING" : "REJECTED";
      practice.updateDocument(docId, {
        status,
        detectedType: result.detectedType || "Unknown",
        confidence: typeof result.confidenceScore === "number" ? result.confidenceScore : null,
        maskedTaxId: result.extractedMetadata?.maskedTaxId || null,
        notes:
          (result.mismatches && result.mismatches.length > 0 ? result.mismatches.join(" ") : "") ||
          "AI pre-flight completed. Staff should still confirm before relying on this file.",
      });
      practice.logActivity({
        actor: "Gemini 2.5 Flash",
        action: status === "VERIFIED" ? "Pre-flight passed" : "Pre-flight flagged an upload",
        target: docTitle || "Uploaded document",
        type: "AI",
      });
    } catch {
      practice.updateDocument(docId, {
        status: "PENDING_REVIEW",
        notes: "AI pre-flight was not available. Needs manual review by staff.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (activeType === "TIME") {
      const hours = parseFloat(timeHours);
      const rate = parseFloat(timeRate);
      if (!timeCaseId) return setErrorMessage("Choose a matter first. If there are none, create one on the Matter tab.");
      if (!Number.isFinite(hours) || hours < 0.1) return setErrorMessage("Hours must be at least 0.1.");
      if (!Number.isFinite(rate) || rate < 0) return setErrorMessage("Enter a valid hourly rate.");
      if (!timeDescription.trim()) return setErrorMessage("Describe the work performed.");
      const entry = practice.addTimeEntry({ caseId: timeCaseId, hours, rate, description: timeDescription });
      if (!entry) return setErrorMessage("That matter no longer exists.");
      onTimeLogged?.(entry.hours, entry.description, entry.caseNumber);
      return finish(`Logged ${entry.hours.toFixed(1)}h to ${entry.caseNumber} ($${(entry.hours * entry.rate).toFixed(2)}).`);
    }

    if (activeType === "CASE") {
      if (!caseTitle.trim() || !caseClient.trim()) return setErrorMessage("Matter title and client name are required.");
      const created = practice.addCase({
        title: caseTitle,
        clientName: caseClient,
        clientEmail: caseClientEmail,
        practiceArea: caseArea,
        leadAttorney: caseLead,
        stage: "INTAKE_PENDING",
        nextDeadline: caseDeadline,
      });
      if (caseDeadline) {
        practice.addEvent({
          title: `Deadline: ${created.title}`,
          date: caseDeadline,
          time: "5:00 PM",
          eventType: "STATUTORY_FILING",
          urgency: casePriority === "URGENT" || casePriority === "HIGH" ? "HIGH" : "NORMAL",
          caseNumber: created.caseNumber,
          clientName: created.clientName,
        });
      }
      return finish(`Matter ${created.caseNumber} created.`, "cases");
    }

    if (activeType === "CONTACT") {
      if (!contactName.trim() || !contactEmail.trim()) return setErrorMessage("Name and email are required.");
      const created = practice.addContact({
        name: contactName,
        company: contactCompany,
        email: contactEmail,
        phone: contactPhone,
        cityState: contactCity,
        contactType: contactRole,
      });
      return finish(`Contact "${created.name}" added to the address book.`, "contacts");
    }

    if (activeType === "DOCUMENT") {
      if (!docFile && !docTitle.trim()) return setErrorMessage("Choose a file to upload (or at least enter a title).");
      const target = cases.find((c) => c.id === docCaseId);
      if (!target) return setErrorMessage("Choose the matter this document belongs to.");

      setIsSubmitting(true);
      try {
        let dataUrl: string | null = null;
        if (docFile) dataUrl = await readAsDataUrl(docFile);
        const name = docTitle.trim() ? (docFile && !/\.[a-z0-9]{2,5}$/i.test(docTitle.trim()) ? `${docTitle.trim()}${docFile.name.includes(".") ? "." + docFile.name.split(".").pop() : ""}` : docTitle.trim()) : docFile!.name;
        const storeBytes = docFile && docFile.size <= MAX_STORED_FILE_BYTES ? dataUrl : null;

        const created = practice.addDocument({
          name,
          caseNumber: target.caseNumber,
          matter: target.clientName,
          category: DOC_TYPE_TO_CATEGORY[docType] || "TAX",
          status: "PENDING_REVIEW",
          detectedType: "Awaiting AI pre-flight",
          notes: docFile
            ? docFile.size <= MAX_AI_BYTES
              ? "Queued for AI pre-flight inspection."
              : "File is over 3 MB, so AI pre-flight was skipped. Needs manual review."
            : "Record created without a file. Attach the file when it arrives.",
          sizeBytes: docFile?.size,
          mimeType: docFile?.type,
          fileDataUrl: storeBytes,
        });

        // Run the AI check in the background so the form closes right away.
        const canInspect = docFile && dataUrl && docFile.size <= MAX_AI_BYTES && (docFile.type === "application/pdf" || docFile.type.startsWith("image/"));
        if (canInspect && dataUrl && docFile) {
          void runPreFlight(created.id, dataUrl, docFile.type);
        } else if (docFile) {
          practice.updateDocument(created.id, {
            notes:
              docFile.size > MAX_AI_BYTES
                ? "File is over 3 MB, so AI pre-flight was skipped. Needs manual review."
                : "AI pre-flight supports PDF and image files only. Needs manual review.",
          });
        }
        setIsSubmitting(false);
        return finish(`"${created.name}" saved to the Document Vault.`, "documents");
      } catch {
        setIsSubmitting(false);
        return setErrorMessage("Could not read that file. Please try again.");
      }
    }
  };

  const noCases = openCases.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-white/15 rounded-3xl shadow-2xl text-slate-100 ring-1 ring-white/10">
        {/* Header */}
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
            type="button"
            onClick={onClose}
            aria-label="Close"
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
                  setErrorMessage(null);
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

        {successMessage && (
          <div className="mx-5 mt-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div role="alert" className="mx-5 mt-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs" noValidate>
          {activeType === "TIME" && (
            <>
              <div>
                <label className={labelCls}>Select Matter / Case</label>
                {noCases ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                    There are no open matters yet.{" "}
                    <button type="button" onClick={() => setActiveType("CASE")} className="underline font-semibold">
                      Create one first
                    </button>
                    .
                  </div>
                ) : (
                  <select value={timeCaseId} onChange={(e) => setTimeCaseId(e.target.value)} className={inputCls}>
                    {openCases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.caseNumber} — {c.title} ({c.clientName})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Hours (6-Min / 0.1h Units)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={timeHours}
                    onChange={(e) => setTimeHours(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {(parseFloat(timeHours) * 60 || 6).toFixed(0)} elapsed minutes
                  </span>
                </div>
                <div>
                  <label className={labelCls}>Hourly Rate ($/hr)</label>
                  <div className="relative">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="number"
                      min="0"
                      value={timeRate}
                      onChange={(e) => setTimeRate(e.target.value)}
                      className={`${inputCls} pl-8 font-mono`}
                    />
                  </div>
                  <span className="text-[10px] text-emerald-400 mt-1 block font-mono">
                    Total Value: ${((parseFloat(timeHours) || 0) * (parseFloat(timeRate) || 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <div>
                <label className={labelCls}>Activity Description</label>
                <textarea
                  value={timeDescription}
                  onChange={(e) => setTimeDescription(e.target.value)}
                  rows={3}
                  className={`${inputCls} resize-none leading-relaxed`}
                  placeholder="Detail work performed for statutory auditing & client transparency..."
                />
              </div>
            </>
          )}

          {activeType === "CASE" && (
            <>
              <div>
                <label className={labelCls}>Matter Title</label>
                <input type="text" value={caseTitle} onChange={(e) => setCaseTitle(e.target.value)} placeholder="e.g. Nexus Global Tax Restructuring" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Primary Client Name</label>
                  <input type="text" value={caseClient} onChange={(e) => setCaseClient(e.target.value)} placeholder="e.g. Nexus Global Holdings LLC" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Client Email</label>
                  <input type="email" value={caseClientEmail} onChange={(e) => setCaseClientEmail(e.target.value)} placeholder="cfo@nexusglobal.com" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Practice Area</label>
                  <select value={caseArea} onChange={(e) => setCaseArea(e.target.value as PracticeArea)} className={inputCls}>
                    <option value="TAX">Tax Controversy & IRS</option>
                    <option value="ACCOUNTING">GAAP Accounting</option>
                    <option value="CORPORATE">Corporate & M&A</option>
                    <option value="LITIGATION">Commercial Litigation</option>
                    <option value="IP">Intellectual Property</option>
                    <option value="ESTATE">Estate & Trust</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Responsible Lead Attorney</label>
                  <input type="text" value={caseLead} onChange={(e) => setCaseLead(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Initial Priority</label>
                  <select value={casePriority} onChange={(e) => setCasePriority(e.target.value as CasePriority)} className={inputCls}>
                    <option value="URGENT">Urgent (Statute Deadline &lt; 14d)</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Standard</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Next Deadline (optional)</label>
                  <input type="date" value={caseDeadline} onChange={(e) => setCaseDeadline(e.target.value)} className={inputCls} />
                  <span className="text-[10px] text-slate-500 mt-1 block">Adds an entry to the firm calendar.</span>
                </div>
              </div>
            </>
          )}

          {activeType === "CONTACT" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="e.g. Jonathan Davis" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Company / Entity</label>
                  <input type="text" value={contactCompany} onChange={(e) => setContactCompany(e.target.value)} placeholder="e.g. Davis Capital Partners" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="jonathan@daviscap.com" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Direct Phone</label>
                  <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="(555) 234-8900" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>City, State</label>
                  <input type="text" value={contactCity} onChange={(e) => setContactCity(e.target.value)} placeholder="Chicago, IL" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Contact Classification</label>
                  <select value={contactRole} onChange={(e) => setContactRole(e.target.value as ContactRecord["contactType"])} className={inputCls}>
                    <option value="CLIENT">Client (Retainer / Corporate Entity)</option>
                    <option value="PROSPECT">Prospect / Lead</option>
                    <option value="OPPOSING_COUNSEL">Opposing Counsel</option>
                    <option value="COURT_CLERK">Court Clerk / IRS Revenue Agent</option>
                    <option value="VENDOR">Vendor / Expert Witness / Forensic CPA</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {activeType === "DOCUMENT" && (
            <>
              <div>
                <label className={labelCls}>File</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,image/*,.doc,.docx,.xls,.xlsx,.csv,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setDocFile(f);
                    if (f && !docTitle) setDocTitle(f.name);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-4 rounded-xl border border-dashed border-white/20 bg-slate-950/60 text-slate-300 hover:border-indigo-400 hover:text-white transition"
                >
                  <Upload className="w-4 h-4 text-cyan-400" />
                  <span className="truncate">
                    {docFile ? `${docFile.name} (${(docFile.size / 1024).toFixed(0)} KB)` : "Choose a file from your computer"}
                  </span>
                </button>
              </div>
              <div>
                <label className={labelCls}>Document Title / Label</label>
                <input type="text" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="e.g. 2025 Schedule K-1 Partnership Return" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Matter</label>
                  {noCases ? (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">Create a matter first.</div>
                  ) : (
                    <select value={docCaseId} onChange={(e) => setDocCaseId(e.target.value)} className={inputCls}>
                      {openCases.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.caseNumber} — {c.clientName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className={labelCls}>Expected Document Type</label>
                  <select value={docType} onChange={(e) => setDocType(e.target.value)} className={inputCls}>
                    <option value="TAX_RETURN">Tax Return (1040, 1065, 1120-S)</option>
                    <option value="W2_1099">W-2 / 1099 Wage & Income</option>
                    <option value="LEGAL_PLEADING">Legal Pleading / Complaint</option>
                    <option value="BANK_STATEMENT">Bank Statement / Retainer Proof</option>
                    <option value="GOVERNMENT_ID">Government Photo ID</option>
                  </select>
                </div>
              </div>
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[11px] text-indigo-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  PDFs and images up to 3 MB are checked by Gemini pre-flight when an API key is configured. If the AI is unavailable the file is saved as <b>Pending review</b> and is never marked verified automatically.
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
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition">
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !!successMessage}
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
