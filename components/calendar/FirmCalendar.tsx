"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  AlertTriangle,
  Building2,
  Plus,
  CheckCircle2,
  Trash2,
  X,
  Undo2,
} from "lucide-react";
import type { CalendarEventRecord } from "../../lib/types/lexicore";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";
import { practice, usePracticeData, parseISODate, daysUntil, todayISO } from "../../lib/store/practiceStore";

interface FirmCalendarProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "TIME" | "CASE") => void;
}

const inputCls =
  "w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500";

export function FirmCalendar({ onNavigate }: FirmCalendarProps) {
  const { events, cases } = usePracticeData();
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // New-event form
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("9:00 AM");
  const [eventType, setEventType] = useState<CalendarEventRecord["eventType"]>("CLIENT_MEETING");
  const [urgency, setUrgency] = useState<CalendarEventRecord["urgency"]>("NORMAL");
  const [caseId, setCaseId] = useState("");
  const [location, setLocation] = useState("");

  const visibleEvents = useMemo(() => {
    return events
      .filter((evt) => (selectedFilter === "ALL" ? true : evt.eventType === selectedFilter))
      .filter((evt) => (showCompleted ? true : !evt.completed))
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, selectedFilter, showCompleted]);

  const completedCount = events.filter((e) => e.completed).length;

  const getEventBadge = (type: CalendarEventRecord["eventType"]) => {
    switch (type) {
      case "TAX_DEADLINE":
        return { label: "Tax Filing Deadline", color: "bg-rose-500/10 text-rose-400 border-rose-500/30" };
      case "STATUTORY_FILING":
        return { label: "Statutory Filing", color: "bg-orange-500/10 text-orange-400 border-orange-500/30" };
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

  const openForm = () => {
    setTitle("");
    setDate(todayISO());
    setTime("9:00 AM");
    setEventType("CLIENT_MEETING");
    setUrgency("NORMAL");
    setCaseId("");
    setLocation("");
    setFormError(null);
    setShowForm(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setFormError("Give the event a title.");
    if (!date) return setFormError("Pick a date.");
    const linked = cases.find((c) => c.id === caseId);
    practice.addEvent({
      title,
      date,
      time,
      eventType,
      urgency,
      location,
      caseNumber: linked?.caseNumber,
      clientName: linked?.clientName,
    });
    setShowForm(false);
  };

  const viewCase = (evt: CalendarEventRecord) => {
    try {
      if (evt.caseNumber) sessionStorage.setItem("lexicore_case_search", evt.caseNumber);
    } catch {
      /* ignore */
    }
    onNavigate("cases");
  };

  const dueLabel = (iso: string) => {
    const d = daysUntil(iso);
    if (d < 0) return { text: `${Math.abs(d)}d overdue`, cls: "text-rose-400" };
    if (d === 0) return { text: "Due today", cls: "text-amber-400" };
    if (d === 1) return { text: "Due tomorrow", cls: "text-amber-300" };
    return { text: `In ${d} days`, cls: "text-slate-400" };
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

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 font-medium focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Event Types ({events.length})</option>
            <option value="TAX_DEADLINE">Tax Deadlines</option>
            <option value="STATUTORY_FILING">Statutory Filings</option>
            <option value="COURT_HEARING">Court Hearings</option>
            <option value="INTERNAL_REVIEW">Partner Reviews</option>
            <option value="CLIENT_MEETING">Client Meetings</option>
          </select>
          {completedCount > 0 && (
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 transition"
            >
              {showCompleted ? "Hide" : "Show"} completed ({completedCount})
            </button>
          )}
          <button
            onClick={openForm}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-lg shadow-amber-600/30 transition border border-white/20"
          >
            <Plus className="w-4 h-4" />
            <span>New Event</span>
          </button>
        </div>
      </div>

      {/* Events Agenda Feed */}
      <div className="space-y-3">
        {visibleEvents.length === 0 && (
          <div className="glass-panel p-10 rounded-2xl border border-white/10 text-center text-xs text-slate-400">
            Nothing scheduled{selectedFilter !== "ALL" ? " for this event type" : ""}.{" "}
            <button onClick={openForm} className="underline text-amber-300 hover:text-white">Add an event</button>
          </div>
        )}
        {visibleEvents.map((evt) => {
          const badge = getEventBadge(evt.eventType);
          const when = parseISODate(evt.date);
          const due = dueLabel(evt.date);

          return (
            <div
              key={evt.id}
              className={`glass-panel p-5 rounded-2xl border border-white/10 hover:border-white/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                evt.completed ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 text-center shrink-0 min-w-[70px]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">
                    {when.toLocaleDateString(undefined, { month: "short" })}
                  </div>
                  <div className="text-lg font-black text-white font-mono">{when.getDate()}</div>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-bold text-sm text-white ${evt.completed ? "line-through" : ""}`}>{evt.title}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                      {badge.label}
                    </span>
                    {evt.urgency === "HIGH" && !evt.completed && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" /> CRITICAL
                      </span>
                    )}
                    {evt.completed ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        DONE
                      </span>
                    ) : (
                      <span className={`text-[10px] font-mono font-bold ${due.cls}`}>{due.text}</span>
                    )}
                  </div>

                  <div className="text-xs text-slate-400 font-mono flex flex-wrap items-center gap-2">
                    {evt.caseNumber && (
                      <>
                        <span className="text-indigo-400 font-bold">{evt.caseNumber}</span>
                        <span>&bull;</span>
                      </>
                    )}
                    {evt.clientName && (
                      <>
                        <span>{evt.clientName}</span>
                        <span>&bull;</span>
                      </>
                    )}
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
                  onClick={() => practice.updateEvent(evt.id, { completed: !evt.completed })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 transition"
                  title={evt.completed ? "Mark as not done" : "Mark as done"}
                >
                  {evt.completed ? <Undo2 className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{evt.completed ? "Reopen" : "Done"}</span>
                </button>
                {evt.caseNumber && (
                  <button
                    onClick={() => viewCase(evt)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition"
                  >
                    View Case
                  </button>
                )}
                <button
                  onClick={() => practice.deleteEvent(evt.id)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition"
                  title="Delete event"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Event modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <form
            onSubmit={handleCreate}
            noValidate
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-slate-900 border border-white/15 rounded-3xl shadow-2xl ring-1 ring-white/10 text-xs text-slate-100"
          >
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">New Calendar Event</h3>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {formError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-semibold">{formError}</div>
              )}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Form 1065 filing deadline" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Time</label>
                  <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="9:00 AM EST" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Type</label>
                  <select value={eventType} onChange={(e) => setEventType(e.target.value as CalendarEventRecord["eventType"])} className={inputCls}>
                    <option value="CLIENT_MEETING">Client Meeting</option>
                    <option value="COURT_HEARING">Court Hearing</option>
                    <option value="TAX_DEADLINE">Tax Deadline</option>
                    <option value="STATUTORY_FILING">Statutory Filing</option>
                    <option value="INTERNAL_REVIEW">Partner Review</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Urgency</label>
                  <select value={urgency} onChange={(e) => setUrgency(e.target.value as CalendarEventRecord["urgency"])} className={inputCls}>
                    <option value="NORMAL">Normal</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Linked Matter (optional)</label>
                <select value={caseId} onChange={(e) => setCaseId(e.target.value)} className={inputCls}>
                  <option value="">None</option>
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>{c.caseNumber} — {c.clientName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Location (optional)</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Courtroom, office or video link" className={inputCls} />
              </div>
              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold shadow-lg shadow-amber-600/30 transition">Add to Calendar</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
