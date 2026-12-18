"use client";

import React, { useState } from "react";
import {
  FolderLock,
  Search,
  Upload,
  FileCheck,
  Sparkles,
  Shield,
  Eye,
  EyeOff,
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle2,
  Lock,
  FileText,
  Download,
  Trash2,
  ArrowRight,
} from "lucide-react";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";
import { practice, usePracticeData, formatLongDate, type DocumentRecord } from "../../lib/store/practiceStore";

interface DocumentVaultProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "DOCUMENT") => void;
}

export function DocumentVault({ onNavigate, onOpenQuickAdd }: DocumentVaultProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [maskPii, setMaskPii] = useState(true);
  const [auditLogNotice, setAuditLogNotice] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  const { documents, cases } = usePracticeData();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleTogglePii = () => {
    if (maskPii) {
      setMaskPii(false);
      setAuditLogNotice("Audit log entry recorded: taxpayer SSN/EIN fields were unmasked in the Document Vault.");
      practice.logActivity({ actor: "Document Vault", action: "Unmasked taxpayer identifiers (audit logged)", target: "Document Vault", type: "DOCUMENT" });
      setTimeout(() => setAuditLogNotice(null), 4500);
    } else {
      setMaskPii(true);
    }
  };

  const pickCase = (preferred: string) => cases.find((c) => c.caseNumber === preferred) || cases[0];

  // Demo scenarios: add clearly-labelled sample files so you can see how each pre-flight result looks.
  const handleRunTestScenario = (type: "MISMATCH" | "BLURRY" | "VALID") => {
    if (type === "MISMATCH") {
      const c = pickCase("MAT-2026-092");
      practice.addDocument({
        name: "DEMO_Auto_Insurance_Uploaded_Instead_Of_W2.pdf",
        matter: c?.clientName || "Sample Client", caseNumber: c?.caseNumber || "DEMO", category: "TAX",
        uploadedBy: "Client Portal (demo)", status: "REJECTED",
        detectedType: "Personal Auto Insurance Card", confidence: 0.99, maskedTaxId: "***-**-1234",
        notes: "DEMO — Mismatch Flagged: Client uploaded auto insurance card, but Form W-2 Wage Summary was requested.",
      });
    } else if (type === "BLURRY") {
      const c = pickCase("MAT-2026-104");
      practice.addDocument({
        name: "DEMO_Low_Res_Scanned_Operating_Agreement.pdf",
        matter: c?.clientName || "Sample Client", caseNumber: c?.caseNumber || "DEMO", category: "CORPORATE",
        uploadedBy: "Client Mobile Upload (demo)", status: "WARNING",
        detectedType: "Low-Resolution Document Scan (84 DPI)", confidence: 0.91, maskedTaxId: "***-**-9012",
        notes: "DEMO — Blurry Scan Alert: text below 150-DPI statutory minimum. Signature block obscured.",
      });
    } else {
      const c = pickCase("MAT-2026-081");
      practice.addDocument({
        name: "DEMO_Form_1120S_U.S._Income_Tax_Return.pdf",
        matter: c?.clientName || "Sample Client", caseNumber: c?.caseNumber || "DEMO", category: "TAX",
        uploadedBy: "Eleanor Vance, Esq., CPA (demo)", status: "VERIFIED",
        detectedType: "Form 1120-S S-Corporation Federal Return", confidence: 0.99, maskedTaxId: "***-**-4912",
        notes: "DEMO — sample of a passing pre-flight inspection.",
      });
    }
  };

  const triggerDownload = (filename: string, blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /** Download the real file when it is stored here, otherwise an audit report for that record. */
  const handleDownload = async (doc: DocumentRecord) => {
    const dataUrl = doc.hasFile ? practice.getDocumentFile(doc.id) : null;
    if (dataUrl) {
      const blob = await (await fetch(dataUrl)).blob();
      return triggerDownload(doc.name, blob);
    }
    const report = [
      "LEXICORE DOCUMENT PRE-FLIGHT REPORT",
      "===================================",
      `File:           ${doc.name}`,
      `Matter:         ${doc.caseNumber} — ${doc.matter}`,
      `Category:       ${doc.category}`,
      `Uploaded by:    ${doc.uploadedBy}`,
      `Uploaded on:    ${formatLongDate(doc.date)}`,
      `Status:         ${doc.status}`,
      `Detected type:  ${doc.detectedType}`,
      `Confidence:     ${doc.confidence == null ? "n/a" : Math.round(doc.confidence * 100) + "%"}`,
      `Masked tax ID:  ${doc.maskedTaxId || "none"}`,
      `Notes:          ${doc.notes}`,
      "",
      "The original file is not stored in this browser (it was larger than 700 KB, or this is a sample record).",
    ].join("\n");
    triggerDownload(`${doc.name.replace(/\.[^.]+$/, "")}_report.txt`, new Blob([report], { type: "text/plain" }));
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.matter.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.caseNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = activeCategory === "ALL" || doc.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <FolderLock className="w-6 h-6 text-cyan-400" />
            <span>Document Management & Pre-Flight Vault</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multimodal AI document pre-screening with automatic PII redaction and statutory compliance auditing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTogglePii}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 transition shadow-sm"
          >
            {maskPii ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{maskPii ? "Audit Reveal PII" : "Enforce Mask (***-**-1234)"}</span>
          </button>

          <button
            onClick={() => onOpenQuickAdd("DOCUMENT")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-lg shadow-cyan-600/30 transition border border-white/20"
          >
            <Upload className="w-4 h-4" />
            <span>+ Upload Document</span>
          </button>
        </div>
      </div>

      {auditLogNotice && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-300 flex items-center gap-2 animate-fadeIn">
          <Shield className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{auditLogNotice}</span>
        </div>
      )}

      {/* AI Pre-Flight Inspection Sandbox Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 space-y-3 bg-slate-950/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold font-mono text-white">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Gemini 2.5 Flash Pre-Flight Ingestion Inspector</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
            AUTO-VALIDATION ENGINE
          </span>
        </div>

        <div className="text-[11px] text-slate-400">
          Test how incoming client files are audited upon upload to flag mismatched files, unreadable scans, and unmasked identifiers before staff review:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => handleRunTestScenario("MISMATCH")}
            className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-left text-xs transition space-y-0.5"
          >
            <div className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>Mismatch: Auto Insurance vs. W-2</span>
            </div>
            <div className="text-[10px] text-slate-400">Instantly catches wrong file types</div>
          </button>

          <button
            onClick={() => handleRunTestScenario("BLURRY")}
            className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-left text-xs transition space-y-0.5"
          >
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Blurry Scan (&lt;150 DPI)</span>
            </div>
            <div className="text-[10px] text-slate-400">Flags illegible text & obscured signatures</div>
          </button>

          <button
            onClick={() => handleRunTestScenario("VALID")}
            className="p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-left text-xs transition space-y-0.5"
          >
            <div className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Compliant Form 1120-S</span>
            </div>
            <div className="text-[10px] text-slate-400">Passes audit with 99% confidence</div>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search documents, file names, case #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {["ALL", "TAX", "LITIGATION", "CORPORATE"].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition ${
                activeCategory === cat
                  ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-white/5"
              }`}
            >
              {cat === "ALL" ? "All Files" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Document Records Table */}
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase bg-slate-950/60">
                <th className="py-3 px-4">Document File Name</th>
                <th className="py-3 px-4 w-44">Case / Matter</th>
                <th className="py-3 px-4 w-32">Pre-Flight Audit</th>
                <th className="py-3 px-4 w-36">Masked Tax ID</th>
                <th className="py-3 px-4 w-32">Uploaded Date</th>
                <th className="py-3 px-4 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No documents match. Use <b>+ Upload Document</b> to add one.
                  </td>
                </tr>
              )}
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div>
                        <div className="font-bold text-white text-xs">{doc.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{doc.notes}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono">
                    <div className="text-indigo-400 font-bold">{doc.caseNumber}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{doc.matter}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    {doc.status === "VERIFIED" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" /> VERIFIED
                      </span>
                    )}
                    {doc.status === "WARNING" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <AlertTriangle className="w-3 h-3" /> LOW-DPI
                      </span>
                    )}
                    {doc.status === "PENDING_REVIEW" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-full border border-slate-500/30">
                        <Clock className="w-3 h-3" /> PENDING REVIEW
                      </span>
                    )}
                    {doc.status === "REJECTED" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                        <AlertCircle className="w-3 h-3" /> MISMATCH
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-300">
                    {doc.maskedTaxId ? (
                      maskPii ? (
                        doc.maskedTaxId
                      ) : (
                        <span className="text-cyan-300 font-bold">12-3456789</span>
                      )
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-slate-400 text-xs">
                    {formatLongDate(doc.date)}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => handleDownload(doc)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                        title={doc.hasFile ? "Download file" : "Download pre-flight report"}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onNavigate("messages")}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                        title="Inspect File in Matter Pipeline"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {pendingDeleteId === doc.id ? (
                        <button
                          onClick={() => {
                            practice.deleteDocument(doc.id);
                            setPendingDeleteId(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          onClick={() => setPendingDeleteId(doc.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
