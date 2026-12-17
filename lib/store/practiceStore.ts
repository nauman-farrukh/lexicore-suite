"use client";

/**
 * Lexicore practice data store.
 *
 * One shared, persistent source of truth for matters, contacts, calendar events,
 * documents, time entries and the activity feed. Every screen reads from here and
 * every button writes here, so what you add in one place shows up everywhere.
 *
 * Data is saved in the browser (localStorage) so the app works on Vercel without
 * a database. It is per browser/device. Swap the persist() / load() functions for
 * API calls if you later want a shared cloud database.
 */

import { useSyncExternalStore } from "react";
import type {
  CaseRecord,
  ContactRecord,
  CalendarEventRecord,
  MatterStatus,
  PracticeArea,
} from "../types/lexicore";

// ---------------------------------------------------------------- types

export type DocStatus = "VERIFIED" | "WARNING" | "REJECTED" | "PENDING_REVIEW";

export interface DocumentRecord {
  id: string;
  name: string;
  matter: string;
  caseNumber: string;
  category: string;
  uploadedBy: string;
  date: string; // ISO date
  status: DocStatus;
  detectedType: string;
  confidence: number | null;
  maskedTaxId: string | null;
  notes: string;
  sizeBytes?: number;
  mimeType?: string;
  hasFile?: boolean;
}

export interface TimeEntryRecord {
  id: string;
  caseId: string;
  caseNumber: string;
  matterTitle: string;
  hours: number;
  rate: number;
  description: string;
  date: string; // ISO date
  createdBy: string;
}

export type ActivityType = "TRUST" | "AI" | "BILLING" | "HARDWARE" | "MATTER" | "CONTACT" | "CALENDAR" | "DOCUMENT";

export interface ActivityRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string; // ISO timestamp
  type: ActivityType;
}

export interface PracticeState {
  cases: CaseRecord[];
  contacts: ContactRecord[];
  events: CalendarEventRecord[];
  documents: DocumentRecord[];
  timeEntries: TimeEntryRecord[];
  activity: ActivityRecord[];
}

// ---------------------------------------------------------------- helpers

const STORAGE_KEY = "lexicore_practice_v1";
const FILE_KEY_PREFIX = "lexicore_docfile_";
/** Largest file kept in the browser so it can be downloaded again later. */
export const MAX_STORED_FILE_BYTES = 700 * 1024;

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Local calendar date as YYYY-MM-DD (no timezone drift). */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Parse a YYYY-MM-DD string as a LOCAL date (new Date("2026-11-12") is UTC and shifts a day). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function daysUntil(iso: string): number {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Math.round((parseISODate(iso).getTime() - start.getTime()) / 86400000);
}

export function formatLongDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || "";
  return parseISODate(iso.slice(0, 10)).toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

// ---------------------------------------------------------------- seed data

function buildSeed(): PracticeState {
  const now = new Date();
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();

  const cases: CaseRecord[] = [
    {
      id: "case-1", caseNumber: "MAT-2026-081",
      title: "Series B Corporate Restructuring & Q3 Tax Filings",
      clientName: "Apex Horizon Holdings LLC", clientEmail: "cfo@apexhorizon.com",
      practiceArea: "TAX", stage: "UNDER_REVIEW", leadAttorney: "Eleanor Vance, Esq., CPA",
      unbilledHours: 11.0, trustBalance: 4200.0, openTasksCount: 2,
      nextDeadline: addDays(1), createdAt: "2026-09-01",
    },
    {
      id: "case-2", caseNumber: "MAT-2026-092",
      title: "FY2026 International Tax Restructuring & Transfer Pricing",
      clientName: "Sterling Global Ventures LLC", clientEmail: "cfo@sterlingventures.com",
      practiceArea: "TAX", stage: "DRAFTING", leadAttorney: "Eleanor Vance, Esq., CPA",
      unbilledHours: 8.0, trustBalance: 5000.0, openTasksCount: 4,
      nextDeadline: addDays(4), createdAt: "2026-09-15",
    },
    {
      id: "case-3", caseNumber: "MAT-2026-104",
      title: "2025 Corporate Tax Filing & Operating Agreement Review",
      clientName: "Acme Logistics LLC", clientEmail: "john@acmecorp.com",
      practiceArea: "ACCOUNTING", stage: "INTAKE_PENDING", leadAttorney: "Rachel Adams",
      unbilledHours: 4.5, trustBalance: 2500.0, openTasksCount: 3,
      nextDeadline: addDays(9), createdAt: "2026-09-20",
    },
    {
      id: "case-4", caseNumber: "MAT-2026-118",
      title: "Chancery Court Shareholder Derivative Defense",
      clientName: "Meridian BioTech Corp", clientEmail: "gc@meridianbio.com",
      practiceArea: "LITIGATION", stage: "PARTNER_SIGNOFF", leadAttorney: "David Ross, Esq.",
      unbilledHours: 17.5, trustBalance: 15000.0, openTasksCount: 1,
      nextDeadline: addDays(14), createdAt: "2026-08-10",
    },
    {
      id: "case-5", caseNumber: "MAT-2026-135",
      title: "Cross-Border IP Holding Restructure & Cayman Election",
      clientName: "Nexus Ventures Europe", clientEmail: "tax@nexusventures.eu",
      practiceArea: "CORPORATE", stage: "COMPLETED", leadAttorney: "Eleanor Vance, Esq., CPA",
      unbilledHours: 0.0, trustBalance: 0.0, openTasksCount: 0,
      nextDeadline: "", createdAt: "2026-07-04",
    },
  ];

  const contacts: ContactRecord[] = [
    { id: "cnt-1", name: "Marcus Sterling", company: "Apex Horizon Holdings LLC", email: "cfo@apexhorizon.com", phone: "+1 (212) 555-0192", contactType: "CLIENT", activeCasesCount: 2, trustBalance: 4200.0, cityState: "New York, NY", status: "ACTIVE" },
    { id: "cnt-2", name: "Helena Rostova", company: "Sterling Global Ventures LLC", email: "cfo@sterlingventures.com", phone: "+1 (302) 555-0144", contactType: "CLIENT", activeCasesCount: 1, trustBalance: 5000.0, cityState: "Wilmington, DE", status: "ACTIVE" },
    { id: "cnt-3", name: "Johnathan Miller", company: "Acme Logistics Group", email: "john@acmecorp.com", phone: "+1 (312) 555-0188", contactType: "CLIENT", activeCasesCount: 1, trustBalance: 2500.0, cityState: "Chicago, IL", status: "ACTIVE" },
    { id: "cnt-4", name: "Sarah Jenkins, Esq.", company: "Cravath & Associates LLP", email: "sjenkins@cravathmock.com", phone: "+1 (212) 555-0177", contactType: "OPPOSING_COUNSEL", activeCasesCount: 1, trustBalance: 0.0, cityState: "New York, NY", status: "ACTIVE" },
    { id: "cnt-5", name: "Hon. Robert King (Clerk Office)", company: "Delaware Court of Chancery", email: "clerk@courts.delaware.gov", phone: "+1 (302) 555-0111", contactType: "COURT_CLERK", activeCasesCount: 3, trustBalance: 0.0, cityState: "Dover, DE", status: "ACTIVE" },
    { id: "cnt-6", name: "Alexander Hayes", company: "Vanguard Tech Seed Fund", email: "alex@vanguardseed.io", phone: "+1 (415) 555-0133", contactType: "PROSPECT", activeCasesCount: 0, trustBalance: 0.0, cityState: "San Francisco, CA", status: "ACTIVE" },
  ];

  const events: CalendarEventRecord[] = [
    { id: "evt-1", title: "Q3 Corporate Estimated Tax Filing (Form 1120-W)", caseNumber: "MAT-2026-081", clientName: "Apex Horizon Holdings LLC", date: addDays(1), time: "5:00 PM EST", eventType: "TAX_DEADLINE", urgency: "HIGH", location: "IRS e-File Portal" },
    { id: "evt-2", title: "Chancery Court Preliminary Injunction Hearing", caseNumber: "MAT-2026-118", clientName: "Meridian BioTech Corp", date: addDays(4), time: "10:00 AM EST", eventType: "COURT_HEARING", urgency: "HIGH", location: "Delaware Court of Chancery, Courtroom 4B" },
    { id: "evt-3", title: "Statutory S-Corp Operating Agreement Partner Sign-Off", caseNumber: "MAT-2026-104", clientName: "Acme Logistics Group", date: addDays(9), time: "2:30 PM EST", eventType: "INTERNAL_REVIEW", urgency: "NORMAL", location: "Firm Conference Room A" },
    { id: "evt-4", title: "Cross-Border Transfer Pricing Advisory Conference", caseNumber: "MAT-2026-092", clientName: "Sterling Global Ventures LLC", date: addDays(14), time: "11:00 AM EST", eventType: "CLIENT_MEETING", urgency: "NORMAL", location: "Secured Zoom Teleconference" },
  ];

  const documents: DocumentRecord[] = [
    { id: "doc-1", name: "FY2025_Consolidated_Financial_Audit.pdf", matter: "Apex Horizon Holdings LLC", caseNumber: "MAT-2026-081", category: "TAX", uploadedBy: "Client Portal (Marcus Sterling)", date: addDays(-15), status: "VERIFIED", detectedType: "Certified Balance Sheet & GAAP P&L", confidence: 0.98, maskedTaxId: "***-**-4912", notes: "Audited reconciliation verified; officer signatures intact" },
    { id: "doc-2", name: "Delaware_Chancery_Motion_for_Injunction.pdf", matter: "Meridian BioTech Corp", caseNumber: "MAT-2026-118", category: "LITIGATION", uploadedBy: "David Ross, Esq.", date: addDays(-9), status: "VERIFIED", detectedType: "Chancery Court Pleading & Motion", confidence: 0.99, maskedTaxId: null, notes: "Bar formatting verified; caption aligned with local rules" },
    { id: "doc-3", name: "Form_W2_Summary_2025.pdf", matter: "Apex Horizon Holdings LLC", caseNumber: "MAT-2026-081", category: "TAX", uploadedBy: "Pending Verification", date: addDays(-7), status: "REJECTED", detectedType: "Personal Auto Insurance Card (Geico)", confidence: 0.99, maskedTaxId: "***-**-1234", notes: "Mismatch Flagged: Client uploaded auto insurance binder instead of Form W-2." },
    { id: "doc-4", name: "Articles_of_Incorporation_Restated.pdf", matter: "Sterling Global Ventures LLC", caseNumber: "MAT-2026-092", category: "CORPORATE", uploadedBy: "Eleanor Vance, Esq.", date: addDays(-20), status: "VERIFIED", detectedType: "Delaware Certificate of Incorporation", confidence: 0.97, maskedTaxId: "***-**-8801", notes: "State stamp verified" },
  ];

  const activity: ActivityRecord[] = [
    { id: "act-1", actor: "Eleanor Vance, Esq., CPA", action: "Applied $3,000 IOLTA Retainer", target: "Invoice INV-2026-8781 (Apex Horizon)", at: minutesAgo(25), type: "TRUST" },
    { id: "act-2", actor: "Gemini 2.5 Flash", action: "Flagged Mismatched Upload", target: "Personal Auto Card instead of Form W-2", at: minutesAgo(60), type: "AI" },
    { id: "act-3", actor: "Rachel Adams", action: "Logged 2.4h Billable Units (0.1h increment)", target: "Transfer Pricing Schedule", at: minutesAgo(120), type: "BILLING" },
    { id: "act-4", actor: "Tauri Hardware Spooler", action: "Silently Dispatched 65 Invoices", target: "HP OfficeJet Pro (Tray 1: Letter)", at: minutesAgo(180), type: "HARDWARE" },
  ];

  return { cases, contacts, events, documents, timeEntries: [], activity };
}

const SERVER_SEED: PracticeState = buildSeed();

// ---------------------------------------------------------------- store core

let state: PracticeState | null = null;
const listeners = new Set<() => void>();

function load(): PracticeState {
  if (typeof window === "undefined") return SERVER_SEED;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PracticeState>;
      const seed = buildSeed();
      return {
        cases: Array.isArray(parsed.cases) ? parsed.cases : seed.cases,
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : seed.contacts,
        events: Array.isArray(parsed.events) ? parsed.events : seed.events,
        documents: Array.isArray(parsed.documents) ? parsed.documents : seed.documents,
        timeEntries: Array.isArray(parsed.timeEntries) ? parsed.timeEntries : [],
        activity: Array.isArray(parsed.activity) ? parsed.activity : seed.activity,
      };
    }
  } catch {
    /* corrupted or blocked storage: fall through to seed */
  }
  return buildSeed();
}

function persist(next: PracticeState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: keep working in memory */
  }
}

function getSnapshot(): PracticeState {
  if (state === null) state = load();
  return state;
}

function getServerSnapshot(): PracticeState {
  return SERVER_SEED;
}

function commit(updater: (s: PracticeState) => PracticeState) {
  const next = updater(getSnapshot());
  state = next;
  persist(next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** React hook: returns the live practice data and re-renders on every change. */
export function usePracticeData(): PracticeState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// ---------------------------------------------------------------- activity

function pushActivity(s: PracticeState, entry: Omit<ActivityRecord, "id" | "at">): PracticeState {
  const rec: ActivityRecord = { ...entry, id: uid("act"), at: new Date().toISOString() };
  return { ...s, activity: [rec, ...s.activity].slice(0, 50) };
}

export const CURRENT_ACTOR_KEY = "lexicore_active_user_session";
function currentActor(): string {
  if (typeof window === "undefined") return "Firm User";
  try {
    const raw = localStorage.getItem(CURRENT_ACTOR_KEY);
    if (raw) return JSON.parse(raw).fullName || "Firm User";
  } catch {
    /* ignore */
  }
  return "Firm User";
}

// ---------------------------------------------------------------- actions

export interface NewCaseInput {
  title: string;
  clientName: string;
  clientEmail?: string;
  practiceArea: PracticeArea;
  leadAttorney: string;
  stage?: MatterStatus;
  nextDeadline?: string;
}

export interface NewContactInput {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  contactType: ContactRecord["contactType"];
  cityState?: string;
}

export interface NewEventInput {
  title: string;
  date: string;
  time: string;
  eventType: CalendarEventRecord["eventType"];
  urgency: CalendarEventRecord["urgency"];
  caseNumber?: string;
  clientName?: string;
  location?: string;
}

export interface NewDocumentInput {
  name: string;
  caseNumber: string;
  matter: string;
  category: string;
  status?: DocStatus;
  detectedType?: string;
  confidence?: number | null;
  maskedTaxId?: string | null;
  notes?: string;
  uploadedBy?: string;
  sizeBytes?: number;
  mimeType?: string;
  fileDataUrl?: string | null;
}

export interface NewTimeEntryInput {
  caseId: string;
  hours: number;
  rate: number;
  description: string;
  date?: string;
}

function nextCaseNumber(cases: CaseRecord[]): string {
  const year = new Date().getFullYear();
  const max = cases.reduce((m, c) => {
    const n = parseInt(c.caseNumber.split("-").pop() || "0", 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 100);
  return `MAT-${year}-${String(max + 1).padStart(3, "0")}`;
}

export const practice = {
  // ---- matters
  addCase(input: NewCaseInput): CaseRecord {
    const created: CaseRecord = {
      id: uid("case"),
      caseNumber: nextCaseNumber(getSnapshot().cases),
      title: input.title.trim(),
      clientName: input.clientName.trim(),
      clientEmail: (input.clientEmail || "").trim(),
      practiceArea: input.practiceArea,
      stage: input.stage || "INTAKE_PENDING",
      leadAttorney: input.leadAttorney.trim() || "Unassigned",
      unbilledHours: 0,
      trustBalance: 0,
      openTasksCount: 0,
      nextDeadline: input.nextDeadline || "",
      createdAt: todayISO(),
    };
    commit((s) => {
      let next: PracticeState = { ...s, cases: [created, ...s.cases] };
      // Make sure the client exists in the address book.
      const email = created.clientEmail.toLowerCase();
      const known = next.contacts.some(
        (c) => (email && c.email.toLowerCase() === email) || c.company.toLowerCase() === created.clientName.toLowerCase()
      );
      if (!known) {
        const contact: ContactRecord = {
          id: uid("cnt"), name: created.clientName, company: created.clientName,
          email: created.clientEmail, phone: "", contactType: "CLIENT",
          activeCasesCount: 1, trustBalance: 0, cityState: "", status: "ACTIVE",
        };
        next = { ...next, contacts: [contact, ...next.contacts] };
      }
      return pushActivity(next, { actor: currentActor(), action: "Opened new matter", target: `${created.caseNumber} — ${created.title}`, type: "MATTER" });
    });
    return created;
  },

  updateCase(id: string, patch: Partial<CaseRecord>) {
    commit((s) => {
      const before = s.cases.find((c) => c.id === id);
      const next = { ...s, cases: s.cases.map((c) => (c.id === id ? { ...c, ...patch } : c)) };
      return before && patch.stage && patch.stage !== before.stage
        ? pushActivity(next, { actor: currentActor(), action: `Moved matter to ${patch.stage.replace(/_/g, " ").toLowerCase()}`, target: `${before.caseNumber} — ${before.title}`, type: "MATTER" })
        : next;
    });
  },

  deleteCase(id: string) {
    commit((s) => {
      const target = s.cases.find((c) => c.id === id);
      const next = { ...s, cases: s.cases.filter((c) => c.id !== id) };
      return target
        ? pushActivity(next, { actor: currentActor(), action: "Deleted matter", target: `${target.caseNumber} — ${target.title}`, type: "MATTER" })
        : next;
    });
  },

  // ---- contacts
  addContact(input: NewContactInput): ContactRecord {
    const created: ContactRecord = {
      id: uid("cnt"),
      name: input.name.trim(),
      company: (input.company || "").trim(),
      email: input.email.trim(),
      phone: (input.phone || "").trim(),
      contactType: input.contactType,
      activeCasesCount: 0,
      trustBalance: 0,
      cityState: (input.cityState || "").trim(),
      status: "ACTIVE",
    };
    commit((s) =>
      pushActivity({ ...s, contacts: [created, ...s.contacts] }, { actor: currentActor(), action: "Added contact", target: created.name, type: "CONTACT" })
    );
    return created;
  },

  updateContact(id: string, patch: Partial<ContactRecord>) {
    commit((s) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  },

  deleteContact(id: string) {
    commit((s) => {
      const target = s.contacts.find((c) => c.id === id);
      const next = { ...s, contacts: s.contacts.filter((c) => c.id !== id) };
      return target ? pushActivity(next, { actor: currentActor(), action: "Removed contact", target: target.name, type: "CONTACT" }) : next;
    });
  },

  // ---- calendar
  addEvent(input: NewEventInput): CalendarEventRecord {
    const created: CalendarEventRecord = {
      id: uid("evt"),
      title: input.title.trim(),
      date: input.date,
      time: input.time.trim() || "9:00 AM",
      eventType: input.eventType,
      urgency: input.urgency,
      caseNumber: input.caseNumber || undefined,
      clientName: input.clientName || undefined,
      location: input.location?.trim() || undefined,
    };
    commit((s) =>
      pushActivity({ ...s, events: [...s.events, created] }, { actor: currentActor(), action: "Scheduled calendar event", target: created.title, type: "CALENDAR" })
    );
    return created;
  },

  updateEvent(id: string, patch: Partial<CalendarEventRecord>) {
    commit((s) => ({ ...s, events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  },

  deleteEvent(id: string) {
    commit((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
  },

  // ---- documents
  addDocument(input: NewDocumentInput): DocumentRecord {
    const id = uid("doc");
    let hasFile = false;
    if (input.fileDataUrl && typeof window !== "undefined") {
      try {
        localStorage.setItem(FILE_KEY_PREFIX + id, input.fileDataUrl);
        hasFile = true;
      } catch {
        hasFile = false; // storage full: keep the record, not the bytes
      }
    }
    const created: DocumentRecord = {
      id,
      name: input.name,
      matter: input.matter,
      caseNumber: input.caseNumber,
      category: input.category,
      uploadedBy: input.uploadedBy || currentActor(),
      date: todayISO(),
      status: input.status || "PENDING_REVIEW",
      detectedType: input.detectedType || "Awaiting review",
      confidence: input.confidence ?? null,
      maskedTaxId: input.maskedTaxId ?? null,
      notes: input.notes || "",
      sizeBytes: input.sizeBytes,
      mimeType: input.mimeType,
      hasFile,
    };
    commit((s) =>
      pushActivity({ ...s, documents: [created, ...s.documents] }, { actor: currentActor(), action: "Uploaded document", target: created.name, type: "DOCUMENT" })
    );
    return created;
  },

  updateDocument(id: string, patch: Partial<DocumentRecord>) {
    commit((s) => ({ ...s, documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
  },

  deleteDocument(id: string) {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(FILE_KEY_PREFIX + id);
      } catch {
        /* ignore */
      }
    }
    commit((s) => ({ ...s, documents: s.documents.filter((d) => d.id !== id) }));
  },

  getDocumentFile(id: string): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(FILE_KEY_PREFIX + id);
    } catch {
      return null;
    }
  },

  // ---- time
  addTimeEntry(input: NewTimeEntryInput): TimeEntryRecord | null {
    const target = getSnapshot().cases.find((c) => c.id === input.caseId);
    if (!target) return null;
    const created: TimeEntryRecord = {
      id: uid("time"),
      caseId: target.id,
      caseNumber: target.caseNumber,
      matterTitle: target.title,
      hours: Number(input.hours.toFixed(1)),
      rate: input.rate,
      description: input.description.trim(),
      date: input.date || todayISO(),
      createdBy: currentActor(),
    };
    commit((s) => {
      const next: PracticeState = {
        ...s,
        timeEntries: [created, ...s.timeEntries],
        cases: s.cases.map((c) =>
          c.id === target.id ? { ...c, unbilledHours: Number((c.unbilledHours + created.hours).toFixed(1)) } : c
        ),
      };
      return pushActivity(next, {
        actor: created.createdBy,
        action: `Logged ${created.hours.toFixed(1)}h billable (0.1h increments)`,
        target: `${target.caseNumber} — ${created.description.slice(0, 60)}`,
        type: "BILLING",
      });
    });
    return created;
  },

  deleteTimeEntry(id: string) {
    commit((s) => {
      const entry = s.timeEntries.find((t) => t.id === id);
      if (!entry) return s;
      return {
        ...s,
        timeEntries: s.timeEntries.filter((t) => t.id !== id),
        cases: s.cases.map((c) =>
          c.id === entry.caseId ? { ...c, unbilledHours: Math.max(0, Number((c.unbilledHours - entry.hours).toFixed(1))) } : c
        ),
      };
    });
  },

  logActivity(entry: Omit<ActivityRecord, "id" | "at">) {
    commit((s) => pushActivity(s, entry));
  },

  /** Restore the original sample data and wipe everything you added. */
  resetAll() {
    if (typeof window !== "undefined") {
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith(FILE_KEY_PREFIX))
          .forEach((k) => localStorage.removeItem(k));
      } catch {
        /* ignore */
      }
    }
    commit(() => buildSeed());
  },
};

// ---------------------------------------------------------------- derived helpers

/** Matters that are still open (not completed or archived). */
export function isOpenCase(c: CaseRecord): boolean {
  return c.stage !== "COMPLETED" && c.stage !== "ARCHIVED";
}

/** Case count + escrow total for a client, derived from real matters. */
export function clientRollup(contact: ContactRecord, cases: CaseRecord[]) {
  if (contact.contactType !== "CLIENT") {
    return { activeCases: contact.activeCasesCount, trust: contact.trustBalance };
  }
  const email = contact.email.toLowerCase();
  const company = contact.company.toLowerCase();
  const mine = cases.filter(
    (c) => (email && c.clientEmail.toLowerCase() === email) || (company && c.clientName.toLowerCase() === company)
  );
  return {
    activeCases: mine.filter(isOpenCase).length,
    trust: mine.reduce((sum, c) => sum + c.trustBalance, 0),
  };
}
