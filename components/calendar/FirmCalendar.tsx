"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Clock,
  AlertTriangle,
  Building2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
} from "lucide-react";
import type { CalendarEventRecord } from "../../lib/types/lexicore";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";

interface FirmCalendarProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "TIME" | "CASE") => void;
}

const DEFAULT_EVENTS: CalendarEventRecord[] = [
  {
    id: "evt-1",
    title: "Q3 Corporate Estimated Tax Filing (Form 1120-W)",
    caseNumber: "MAT-2026-081",
    clientName: "Apex Horizon Holdings LLC",
    date: "2026-11-12",
    time: "5:00 PM EST",
    eventType: "TAX_DEADLINE",
    urgency: "HIGH",
    location: "IRS e-File Portal",
  },
  {
    id: "evt-2",
    title: "Chancery Court Preliminary Injunction Hearing",
    caseNumber: "MAT-2026-118",
    clientName: "Meridian BioTech Corp",
    date: "2026-11-15",
    time: "10:00 AM EST",
    eventType: "COURT_HEARING",
    urgency: "HIGH",
    location: "Delaware Court of Chancery, Courtroom 4B",
  },
  {
    id: "evt-3",
    title: "Statutory S-Corp Operating Agreement Partner Sign-Off",
    caseNumber: "MAT-2026-104",
    clientName: "Acme Logistics Group",
    date: "2026-11-20",
    time: "2:30 PM EST",
    eventType: "INTERNAL_REVIEW",
    urgency: "NORMAL",
    location: "Firm Conference Room A",
  },
  {
    id: "evt-4",
    title: "Cross-Border Transfer Pricing Advisory Conference",
    caseNumber: "MAT-2026-092",
    clientName: "Sterling Global Ventures LLC",
    date: "2026-11-25",
    time: "11:00 AM EST",
    eventType: "CLIENT_MEETING",
    urgency: "NORMAL",
    location: "Secured Zoom Teleconference",
  },
];

export function FirmCalendar({ onNavigate, onOpenQuickAdd }: FirmCalendarProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");

  const filteredEvents = DEFAULT_EVENTS.filter((evt) => {
    if (selectedFilter === "ALL") return true;
    return evt.eventType === selectedFilter;
  });

  const getEventBadge = (type: CalendarEventRecord["eventType"]) => {
    switch (type) {
      case "TAX_DEADLINE":
        return { label: "Tax Filing Deadline", color: "bg-rose-500/10 text-rose-400 border-rose-500/30" };
      case "COURT_HEARING":
        return { label: "Court Appearance", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
      case "INTERNAL_REVIEW":
        return { label: "Partner Review", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" };
      case "CLIENT_MEETING":
        return { label: "Client Consultation", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" };
      default:
        return { label: type, color: "bg-slate-800 text-slate-400 border-white/10" };
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-amber-400" />
            <span>Statutory Deadlines & Court Calendar</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Central schedule of court dates, IRS statutory filing windows, and client consultations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-medium focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Event Types ({DEFAULT_EVENTS.length})</option>
            <option value="TAX_DEADLINE">Tax Deadlines</option>
            <option value="COURT_HEARING">Court Hearings</option>
            <option value="INTERNAL_REVIEW">Partner Reviews</option>
            <option value="CLIENT_MEETING">Client Meetings</option>
          </select>
        </div>
      </div>

      {/* Events Agenda Feed */}
      <div className="space-y-3">
        {filteredEvents.map((evt) => {
          const badge = getEventBadge(evt.eventType);

          return (
            <div
              key={evt.id}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-white/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 text-center shrink-0 min-w-[70px]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">
                    {new Date(evt.date).toLocaleDateString(undefined, { month: "short" })}
                  </div>
                  <div className="text-lg font-black text-white font-mono">
                    {new Date(evt.date).getDate() + 1}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-white">{evt.title}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                      {badge.label}
                    </span>
                    {evt.urgency === "HIGH" && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" /> CRITICAL
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-400 font-mono flex flex-wrap items-center gap-2">
                    {evt.caseNumber && (
                      <>
                        <span className="text-indigo-400 font-bold">{evt.caseNumber}</span>
                        <span>&bull;</span>
                      </>
                    )}
                    <span>{evt.clientName}</span>
                    <span>&bull;</span>
                    <span className="text-slate-300">{evt.time}</span>
                  </div>

                  {evt.location && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-500" />
                      <span>{evt.location}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center shrink-0">
                <button
                  onClick={() => onNavigate("cases")}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition"
                >
                  View Case
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
