"use client";

import React, { useState, useMemo } from "react";
import {
  Briefcase,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ShieldCheck,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  User,
  ChevronRight,
} from "lucide-react";
import type { CaseRecord, MatterStatus } from "../../lib/types/lexicore";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";

interface CaseDirectoryProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "TIME" | "CASE" | "INVOICE") => void;
  onSelectCase?: (caseItem: CaseRecord) => void;
}

const DEFAULT_CASES: CaseRecord[] = [
  {
    id: "case-1",
    caseNumber: "MAT-2026-081",
    title: "Series B Corporate Restructuring & Q3 Tax Filings",
    clientName: "Apex Horizon Holdings LLC",
    clientEmail: "cfo@apexhorizon.com",
    practiceArea: "TAX",
    stage: "UNDER_REVIEW",
    leadAttorney: "Eleanor Vance, Esq., CPA",
    unbilledHours: 11.0,
    trustBalance: 4200.0,
    openTasksCount: 2,
    nextDeadline: "Nov 12, 2026",
    createdAt: "2026-09-01",
  },
  {
    id: "case-2",
    caseNumber: "MAT-2026-092",
    title: "FY2026 International Tax Restructuring & Transfer Pricing",
    clientName: "Sterling Global Ventures LLC",
    clientEmail: "cfo@sterlingventures.com",
    practiceArea: "TAX",
    stage: "DRAFTING",
    leadAttorney: "Eleanor Vance, Esq., CPA",
    unbilledHours: 8.0,
    trustBalance: 5000.0,
    openTasksCount: 4,
    nextDeadline: "Nov 15, 2026",
    createdAt: "2026-09-15",
  },
  {
    id: "case-3",
    caseNumber: "MAT-2026-104",
    title: "2025 Corporate Tax Filing & Operating Agreement Review",
    clientName: "Acme Logistics LLC",
    clientEmail: "john@acmecorp.com",
    practiceArea: "ACCOUNTING",
    stage: "INTAKE_PENDING",
    leadAttorney: "Rachel Adams",
    unbilledHours: 4.5,
    trustBalance: 2500.0,
    openTasksCount: 3,
    nextDeadline: "Nov 20, 2026",
    createdAt: "2026-09-20",
  },
  {
    id: "case-4",
    caseNumber: "MAT-2026-118",
    title: "Chancery Court Shareholder Derivative Defense",
    clientName: "Meridian BioTech Corp",
    clientEmail: "gc@meridianbio.com",
    practiceArea: "LITIGATION",
    stage: "PARTNER_SIGNOFF",
    leadAttorney: "David Ross, Esq.",
    unbilledHours: 17.5,
    trustBalance: 15000.0,
    openTasksCount: 1,
    nextDeadline: "Nov 28, 2026",
    createdAt: "2026-08-10",
  },
  {
    id: "case-5",
    caseNumber: "MAT-2026-135",
    title: "Cross-Border IP Holding Restructure & Cayman Election",
    clientName: "Nexus Ventures Europe",
    clientEmail: "tax@nexusventures.eu",
    practiceArea: "CORPORATE",
    stage: "COMPLETED",
    leadAttorney: "Eleanor Vance, Esq., CPA",
    unbilledHours: 0.0,
    trustBalance: 0.0,
    openTasksCount: 0,
    nextDeadline: "Concluded",
    createdAt: "2026-07-04",
  },
];

export function CaseDirectory({ onNavigate, onOpenQuickAdd, onSelectCase }: CaseDirectoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");
  const [selectedPracticeArea, setSelectedPracticeArea] = useState<string>("ALL");
  const [selectedCaseDetail, setSelectedCaseDetail] = useState<CaseRecord | null>(null);

  const filteredCases = useMemo(() => {
    return DEFAULT_CASES.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.leadAttorney.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStage = selectedStage === "ALL" || c.stage === selectedStage;
      const matchesPractice = selectedPracticeArea === "ALL" || c.practiceArea === selectedPracticeArea;

      return matchesSearch && matchesStage && matchesPractice;
    });
  }, [searchTerm, selectedStage, selectedPracticeArea]);

  const getStageBadge = (stage: MatterStatus) => {
    switch (stage) {
      case "INTAKE_PENDING":
        return { label: "Intake & Docs", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
      case "UNDER_REVIEW":
        return { label: "Review & Audit", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" };
      case "DRAFTING":
        return { label: "Preparation", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30" };
      case "PARTNER_SIGNOFF":
        return { label: "Partner Sign-Off", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" };
      case "COMPLETED":
        return { label: "Concluded", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" };
      default:
        return { label: stage, color: "bg-slate-800 text-slate-400 border-white/10" };
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            <span>Cases & Matters Workspace</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized matter management with practice area partitioning and automated IOLTA trust balances.
          </p>
        </div>

        <button
          onClick={() => onOpenQuickAdd("CASE")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-600/30 transition border border-white/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ New Matter</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by case #, matter name, client, or attorney..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Stage Filters */}
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-300 font-medium focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Stages ({DEFAULT_CASES.length})</option>
            <option value="INTAKE_PENDING">Intake & Docs</option>
            <option value="UNDER_REVIEW">Review & Audit</option>
            <option value="DRAFTING">Preparation & Drafting</option>
            <option value="PARTNER_SIGNOFF">Partner Sign-Off</option>
            <option value="COMPLETED">Completed</option>
          </select>

          {/* Practice Area Filter */}
          <select
            value={selectedPracticeArea}
            onChange={(e) => setSelectedPracticeArea(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-300 font-medium focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Practice Areas</option>
            <option value="TAX">Corporate Tax & Audit</option>
            <option value="ACCOUNTING">GAAP Accounting</option>
            <option value="LITIGATION">Commercial Litigation</option>
            <option value="CORPORATE">Corporate M&A</option>
          </select>
        </div>
      </div>

      {/* Cases Ledger Table */}
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase bg-slate-950/60">
                <th className="py-3 px-4 w-32">Case #</th>
                <th className="py-3 px-4">Matter Name & Client</th>
                <th className="py-3 px-4 w-32">Practice Area</th>
                <th className="py-3 px-4 w-36">Stage</th>
                <th className="py-3 px-4 w-36">Lead Attorney</th>
                <th className="py-3 px-4 text-right w-28">Unbilled WIP</th>
                <th className="py-3 px-4 text-right w-32">Trust Balance</th>
                <th className="py-3 px-4 text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCases.map((c) => {
                const stageBadge = getStageBadge(c.stage);
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCaseDetail(c)}
                    className="hover:bg-slate-800/40 transition cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">
                      {c.caseNumber}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white group-hover:text-cyan-300 transition text-xs">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{c.clientName}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                        {c.practiceArea}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${stageBadge.color}`}>
                        {stageBadge.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 text-xs">
                      {c.leadAttorney}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono text-cyan-300 font-semibold">
                      {c.unbilledHours > 0 ? `${c.unbilledHours}h` : "—"}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                      ${c.trustBalance.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          onSelectCase?.(c);
                          onNavigate("messages");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition"
                      >
                        Pipeline
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case Details Drawer / Modal */}
      {selectedCaseDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-white/20 max-w-2xl w-full shadow-2xl space-y-6 bg-slate-900/95 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-indigo-400">{selectedCaseDetail.caseNumber}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10">
                    {selectedCaseDetail.practiceArea}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">{selectedCaseDetail.title}</h2>
                <div className="text-xs text-slate-400 mt-0.5">Client: {selectedCaseDetail.clientName}</div>
              </div>

              <button
                onClick={() => setSelectedCaseDetail(null)}
                className="text-slate-400 hover:text-white text-xs font-mono px-2.5 py-1 rounded-lg bg-white/5"
              >
                ✕ Close
              </button>
            </div>

            {/* Matter Snapshot Cards */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-slate-400 font-mono text-[10px]">IOLTA TRUST BALANCE</div>
                <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                  ${selectedCaseDetail.trustBalance.toFixed(2)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-slate-400 font-mono text-[10px]">UNBILLED WORK</div>
                <div className="text-base font-bold text-cyan-300 font-mono mt-0.5">
                  {selectedCaseDetail.unbilledHours} hours
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10">
                <div className="text-slate-400 font-mono text-[10px]">LEAD ATTORNEY</div>
                <div className="text-xs font-bold text-white mt-1 truncate">
                  {selectedCaseDetail.leadAttorney}
                </div>
              </div>
            </div>

            {/* Action Bar inside Drawer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => {
                  onSelectCase?.(selectedCaseDetail);
                  onNavigate("messages");
                  setSelectedCaseDetail(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Open Matter Neural Pipeline</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onNavigate("billing");
                    setSelectedCaseDetail(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition"
                >
                  Generate Invoice
                </button>
                <button
                  onClick={() => {
                    onOpenQuickAdd("TIME");
                    setSelectedCaseDetail(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition"
                >
                  Log Time
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
