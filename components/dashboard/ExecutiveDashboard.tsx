"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { usePracticeData, isOpenCase, daysUntil, formatLongDate, timeAgo } from "../../lib/store/practiceStore";

const DEFAULT_RATE = 450; // $/hr used to value unbilled hours

interface ExecutiveDashboardProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "TIME" | "CASE" | "INVOICE" | "DOCUMENT") => void;
}

export function ExecutiveDashboard({ onNavigate, onOpenQuickAdd }: ExecutiveDashboardProps) {
  const { cases, contacts, events, activity } = usePracticeData();

  // Invoices saved from the Billing screen (stored in this browser).
  const [savedInvoices, setSavedInvoices] = useState<{ totalDue?: number; status?: string }[]>([]);
  useEffect(() => {
    const load = () => {
      try {
        const list = JSON.parse(localStorage.getItem("lexicore_saved_clients") || "[]");
        setSavedInvoices(Array.isArray(list) ? list : []);
      } catch {
        setSavedInvoices([]);
      }
    };
    load();
    window.addEventListener("lexicore:client-updated", load);
    return () => window.removeEventListener("lexicore:client-updated", load);
  }, []);

  const stats = useMemo(() => {
    const open = cases.filter(isOpenCase);
    const unbilledHours = cases.reduce((sum, c) => sum + c.unbilledHours, 0);
    const trustTotal = cases.reduce((sum, c) => sum + c.trustBalance, 0);
    const trustAccounts = cases.filter((c) => c.trustBalance > 0).length;
    const awaiting = savedInvoices.filter((i) => (i.status || "DRAFT") !== "PAID");
    const receivable = awaiting.reduce((sum, i) => sum + (Number(i.totalDue) || 0), 0);
    const signoff = open.filter((c) => c.stage === "PARTNER_SIGNOFF").length;

    const groups = [
      { label: "Corporate Tax & Restructuring", color: "bg-indigo-500", match: ["TAX"] },
      { label: "GAAP Accounting & Audit", color: "bg-cyan-400", match: ["ACCOUNTING"] },
      { label: "Commercial Litigation", color: "bg-emerald-400", match: ["LITIGATION", "LEGAL"] },
      { label: "Corporate, IP & Estate", color: "bg-amber-400", match: ["CORPORATE", "IP", "ESTATE"] },
    ].map((g) => ({ ...g, count: open.filter((c) => g.match.includes(c.practiceArea)).length }));
    const totalOpen = groups.reduce((n, g) => n + g.count, 0);

    return {
      openCount: open.length,
      signoff,
      unbilledHours,
      wipValue: unbilledHours * DEFAULT_RATE,
      trustTotal,
      trustAccounts,
      awaitingCount: awaiting.length,
      receivable,
      groups: groups.map((g) => ({ ...g, pct: totalOpen ? Math.round((g.count / totalOpen) * 100) : 0 })),
    };
  }, [cases, savedInvoices]);

  const upcoming = useMemo(
    () =>
      events
        .filter((e) => !e.completed)
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4),
    [events]
  );

  const money = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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
          <div className="text-2xl font-black text-white font-mono">{money(stats.wipValue)}</div>
          <div className="text-[11px] text-cyan-300 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{stats.unbilledHours.toFixed(1)} hrs logged (0.1h increments)</span>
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
          <div className="text-2xl font-black text-emerald-300 font-mono">{money(stats.trustTotal)}</div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
            <span>Strict Double-Entry Locked</span>
            <span>&bull;</span>
            <span>{stats.trustAccounts} {stats.trustAccounts === 1 ? "Account" : "Accounts"}</span>
          </div>
        </div>

        {/* Invoiced & Accounts Receivable Due */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2 relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ACCOUNTS RECEIVABLE DUE</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{money(stats.receivable)}</div>
          <div className="text-[11px] text-indigo-300 flex items-center gap-1">
            <span>{stats.awaitingCount} saved {stats.awaitingCount === 1 ? "invoice" : "invoices"} awaiting payment</span>
          </div>
        </div>

        {/* Active Matters */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-2 relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ACTIVE CASES & MATTERS</span>
            <Briefcase className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{stats.openCount} {stats.openCount === 1 ? "Case" : "Cases"}</div>
          <div className="text-[11px] text-amber-300 flex items-center gap-1">
            <span>{stats.signoff} pending Partner Sign-Off</span>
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
              {upcoming.length === 0 && (
                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-400 text-center">
                  No upcoming deadlines. Add one from the calendar.
                </div>
              )}
              {upcoming.map((item) => {
                const left = daysUntil(item.date);
                const critical = left <= 1 || item.urgency === "HIGH";
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-xs">{item.title}</span>
                        {left < 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-mono font-bold flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" /> {Math.abs(left)}D OVERDUE
                          </span>
                        ) : critical ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-mono font-bold flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" /> {left === 0 ? "DUE TODAY" : `${left} ${left === 1 ? "DAY" : "DAYS"} LEFT`}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold">
                            {left} DAYS
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                        {item.caseNumber && (
                          <>
                            <span className="text-indigo-400 font-bold">{item.caseNumber}</span>
                            <span>&bull;</span>
                          </>
                        )}
                        <span>{item.clientName || "Firm"}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs text-slate-200 font-semibold">
                        {formatLongDate(item.date)} &bull; {item.time}
                      </div>
                    </div>
                  </div>
                );
              })}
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
              {activity.slice(0, 6).map((act) => (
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
                        : act.type === "HARDWARE" || act.type === "MATTER"
                        ? "bg-indigo-500/10 text-indigo-400"
                        : act.type === "CONTACT"
                        ? "bg-purple-500/10 text-purple-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {act.type === "TRUST" ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : act.type === "AI" ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : act.type === "HARDWARE" ? (
                      <Printer className="w-3.5 h-3.5" />
                    ) : act.type === "MATTER" ? (
                      <Briefcase className="w-3.5 h-3.5" />
                    ) : act.type === "CONTACT" ? (
                      <Users className="w-3.5 h-3.5" />
                    ) : act.type === "DOCUMENT" ? (
                      <FileCheck className="w-3.5 h-3.5" />
                    ) : act.type === "CALENDAR" ? (
                      <Calendar className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-200 truncate">{act.actor}</span>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">{timeAgo(act.at)}</span>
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
                    <div className="text-[11px] text-slate-400">{stats.openCount} Active Matter Workspaces</div>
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
                    <div className="text-[11px] text-slate-400">{contacts.length} Corporate & Individual Profiles</div>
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
              {stats.groups.map((g) => (
                <div key={g.label} className="space-y-1">
                  <div className="flex justify-between items-center text-slate-300 pt-1">
                    <span>{g.label}</span>
                    <span className="font-mono font-bold text-white">{g.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${g.color}`} style={{ width: `${g.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
