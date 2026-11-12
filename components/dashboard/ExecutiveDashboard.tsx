"use client";

import React from "react";
import {
  DollarSign,
  ShieldCheck,
  Briefcase,
  Clock,
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  FileCheck,
  Printer,
  Sparkles,
  Users,
  CheckCircle2,
  Lock,
} from "lucide-react";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";

interface ExecutiveDashboardProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "TIME" | "CASE" | "INVOICE" | "DOCUMENT") => void;
}

export function ExecutiveDashboard({ onNavigate, onOpenQuickAdd }: ExecutiveDashboardProps) {
  const statutoryDeadlines = [
    {
      id: "dl-1",
      title: "Q3 Corporate Estimated Tax Filing (Form 1120-W)",
      caseNumber: "MAT-2026-081",
      client: "Apex Horizon Holdings LLC",
      dueDate: "Tomorrow (5:00 PM EST)",
      urgency: "CRITICAL",
      daysLeft: 1,
    },
    {
      id: "dl-2",
      title: "Delaware Chancery Court Preliminary Injunction Motion",
      caseNumber: "MAT-2026-092",
      client: "Sterling Global Ventures",
      dueDate: "Nov 15, 2026",
      urgency: "HIGH",
      daysLeft: 4,
    },
    {
      id: "dl-3",
      title: "Statutory S-Corp Operating Agreement Final Review",
      caseNumber: "MAT-2026-104",
      client: "Acme Logistics Group",
      dueDate: "Nov 20, 2026",
      urgency: "NORMAL",
      daysLeft: 9,
    },
  ];

  const recentActivities = [
    {
      id: "act-1",
      actor: "Eleanor Vance, Esq., CPA",
      action: "Applied $3,000 IOLTA Retainer",
      target: "Invoice INV-2026-8781 (Apex Horizon)",
      time: "25 mins ago",
      type: "TRUST",
    },
    {
      id: "act-2",
      actor: "Gemini 2.5 Flash",
      action: "Flagged Mismatched Upload",
      target: "Personal Auto Card instead of Form W-2",
      time: "1 hour ago",
      type: "AI",
    },
    {
      id: "act-3",
      actor: "Rachel Adams",
      action: "Logged 2.4h Billable Units (0.1h increment)",
      target: "Transfer Pricing Schedule",
      time: "2 hours ago",
      type: "BILLING",
    },
    {
      id: "act-4",
      actor: "Tauri Hardware Spooler",
      action: "Silently Dispatched 65 Invoices",
      target: "HP OfficeJet Pro (Tray 1: Letter)",
      time: "3 hours ago",
      type: "HARDWARE",
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Welcome & Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Firm Executive Overview</span>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              MYCASE PRO
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time practice metrics, IOLTA double-entry trust balances, and upcoming court/statutory deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenQuickAdd("TIME")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>+ Log Billable Time</span>
          </button>
          <button
            onClick={() => onNavigate("billing")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/10 transition"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Billing Terminal</span>
          </button>
        </div>
      </div>

      {/* 4 Financial & Operational KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Unbilled WIP Hours */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2 relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>UNBILLED WORK-IN-PROGRESS</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">$18,450.00</div>
          <div className="text-[11px] text-cyan-300 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>41.0 hrs logged (0.1h increments)</span>
          </div>
        </div>

        {/* IOLTA Client Trust Escrow */}
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-2 relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-mono font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>IOLTA TRUST ESCROW</span>
            </span>
            <Lock className="w-3 h-3 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-300 font-mono">$124,500.00</div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
            <span>Strict Double-Entry Locked</span>
            <span>&bull;</span>
            <span>12 Accounts</span>
          </div>
        </div>

        {/* Invoiced & Accounts Receivable Due */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2 relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ACCOUNTS RECEIVABLE DUE</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">$32,180.00</div>
          <div className="text-[11px] text-indigo-300 flex items-center gap-1">
            <span>5 invoices awaiting client payment</span>
          </div>
        </div>

        {/* Active Matters */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2 relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ACTIVE CASES & MATTERS</span>
            <Briefcase className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">14 Cases</div>
          <div className="text-[11px] text-amber-300 flex items-center gap-1">
            <span>3 pending Partner Sign-Off</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Statutory Deadlines & Activity Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* Urgent Statutory Deadlines & Court Dates */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>Urgent Statutory Deadlines & Court Dates</span>
              </div>
              <button
                onClick={() => onNavigate("calendar")}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition"
              >
                <span>View Full Calendar</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {statutoryDeadlines.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs">{item.title}</span>
                      {item.urgency === "CRITICAL" && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-mono font-bold flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> {item.daysLeft} DAY LEFT
                        </span>
                      )}
                      {item.urgency === "HIGH" && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold">
                          {item.daysLeft} DAYS
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                      <span className="text-indigo-400 font-bold">{item.caseNumber}</span>
                      <span>&bull;</span>
                      <span>{item.client}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs text-slate-200 font-semibold">{item.dueDate}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Practice Activity Feed */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Recent Firm Activity & Ledger Audit</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                AUDIT HASH: SYNCD
              </span>
            </div>

            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/40 border border-white/5 text-xs"
                >
                  <div
                    className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                      act.type === "TRUST"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : act.type === "AI"
                        ? "bg-cyan-500/10 text-cyan-400"
                        : act.type === "HARDWARE"
                        ? "bg-indigo-500/10 text-indigo-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {act.type === "TRUST" ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : act.type === "AI" ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : act.type === "HARDWARE" ? (
                      <Printer className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-200 truncate">{act.actor}</span>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">{act.time}</span>
                    </div>
                    <div className="text-slate-300 mt-0.5">
                      <span className="font-semibold text-white">{act.action}</span> &bull; {act.target}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Quick Launchpad & Practice Breakdown */}
        <div className="space-y-6">
          {/* Quick Action Launchpad */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Action Launchpad
            </h3>

            <div className="space-y-2">
              <button
                onClick={() => onNavigate("cases")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 hover:border-indigo-500/30 text-xs text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white group-hover:text-indigo-300">Open Cases Ledger</div>
                    <div className="text-[11px] text-slate-400">14 Active Matter Workspaces</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
              </button>

              <button
                onClick={() => onNavigate("billing")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 hover:border-emerald-500/30 text-xs text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white group-hover:text-emerald-300">Generate IOLTA Invoice</div>
                    <div className="text-[11px] text-slate-400">Apply retainer with 0 overdraft</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
              </button>

              <button
                onClick={() => onNavigate("documents")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 hover:border-cyan-500/30 text-xs text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white group-hover:text-cyan-300">AI Pre-Flight Audit</div>
                    <div className="text-[11px] text-slate-400">Catch mismatches & blur before review</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
              </button>

              <button
                onClick={() => onNavigate("contacts")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/5 hover:border-purple-500/30 text-xs text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white group-hover:text-purple-300">Client Directory</div>
                    <div className="text-[11px] text-slate-400">48 Corporate & Individual Profiles</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
              </button>
            </div>
          </div>

          {/* Practice Area Distribution */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              Practice Area Workload
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>Corporate Tax & Restructuring</span>
                <span className="font-mono font-bold text-white">45%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-[45%]" />
              </div>

              <div className="flex justify-between items-center text-slate-300 pt-1">
                <span>GAAP Accounting & Audit</span>
                <span className="font-mono font-bold text-white">30%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 w-[30%]" />
              </div>

              <div className="flex justify-between items-center text-slate-300 pt-1">
                <span>Commercial Litigation</span>
                <span className="font-mono font-bold text-white">25%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 w-[25%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
