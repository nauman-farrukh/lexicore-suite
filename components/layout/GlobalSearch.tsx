"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Briefcase, Users, FileText, CalendarDays, X } from "lucide-react";
import type { MyCaseNavTab } from "./MyCaseSidebar";
import { usePracticeData, formatLongDate } from "../../lib/store/practiceStore";

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: MyCaseNavTab) => void;
  isClientRole?: boolean;
}

interface Hit {
  key: string;
  group: "Matters" | "Contacts" | "Documents" | "Calendar";
  title: string;
  subtitle: string;
  tab: MyCaseNavTab;
  /** Text handed to the Cases screen so it opens already filtered. */
  caseSearch?: string;
}

const ICONS = {
  Matters: Briefcase,
  Contacts: Users,
  Documents: FileText,
  Calendar: CalendarDays,
} as const;

export function GlobalSearch({ isOpen, onClose, onNavigate, isClientRole = false }: GlobalSearchProps) {
  const { cases, contacts, documents, events } = usePracticeData();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const hits = useMemo<Hit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const has = (...parts: (string | undefined)[]) => parts.some((p) => (p || "").toLowerCase().includes(q));
    const out: Hit[] = [];
    cases.forEach((c) => {
      if (has(c.title, c.caseNumber, c.clientName, c.leadAttorney))
        out.push({ key: c.id, group: "Matters", title: c.title, subtitle: `${c.caseNumber} • ${c.clientName}`, tab: "cases", caseSearch: c.caseNumber });
    });
    if (!isClientRole) {
      contacts.forEach((c) => {
        if (has(c.name, c.company, c.email, c.cityState))
          out.push({ key: c.id, group: "Contacts", title: c.name, subtitle: `${c.company || "—"} • ${c.email}`, tab: "contacts" });
      });
      events.forEach((e) => {
        if (has(e.title, e.caseNumber, e.clientName, e.location))
          out.push({ key: e.id, group: "Calendar", title: e.title, subtitle: `${formatLongDate(e.date)} • ${e.time}`, tab: "calendar" });
      });
    }
    documents.forEach((d) => {
      if (has(d.name, d.caseNumber, d.matter, d.detectedType))
        out.push({ key: d.id, group: "Documents", title: d.name, subtitle: `${d.caseNumber} • ${d.matter}`, tab: "documents" });
    });
    return out.slice(0, 30);
  }, [query, cases, contacts, documents, events, isClientRole]);

  if (!isOpen) return null;

  const choose = (hit: Hit) => {
    try {
      if (hit.caseSearch) sessionStorage.setItem("lexicore_case_search", hit.caseSearch);
    } catch {
      /* ignore */
    }
    onNavigate(hit.tab);
    onClose();
  };

  const groups = (["Matters", "Contacts", "Documents", "Calendar"] as const)
    .map((g) => ({ name: g, items: hits.filter((h) => h.group === g) }))
    .filter((g) => g.items.length > 0);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh] bg-slate-950/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className="w-full max-w-xl bg-slate-900 border border-white/15 rounded-2xl shadow-2xl ring-1 ring-white/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && hits[0]) choose(hits[0]);
            }}
            placeholder="Search matters, clients, documents, deadlines..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button onClick={onClose} aria-label="Close search" className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2 text-xs">
          {!query.trim() && <div className="p-6 text-center text-slate-500">Type to search everything in the firm. Press Enter to open the first result.</div>}
          {query.trim() && hits.length === 0 && <div className="p-6 text-center text-slate-400">Nothing found for “{query}”.</div>}
          {groups.map((g) => {
            const Icon = ICONS[g.name];
            return (
              <div key={g.name} className="mb-2">
                <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-500">{g.name}</div>
                {g.items.map((hit) => (
                  <button
                    key={hit.key}
                    onClick={() => choose(hit)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-white/5 transition"
                  >
                    <Icon className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-semibold text-white truncate">{hit.title}</span>
                      <span className="block text-[11px] text-slate-400 truncate">{hit.subtitle}</span>
                    </span>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
