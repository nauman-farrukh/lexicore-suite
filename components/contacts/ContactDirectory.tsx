"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  Plus,
  Mail,
  Phone,
  Building2,
  ShieldCheck,
  Briefcase,
  MapPin,
  ExternalLink,
  MessageSquare,
  Trash2,
} from "lucide-react";
import type { ContactRecord } from "../../lib/types/lexicore";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";
import { practice, usePracticeData, clientRollup } from "../../lib/store/practiceStore";

interface ContactDirectoryProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "CONTACT" | "CASE" | "TIME") => void;
}

export function ContactDirectory({ onNavigate, onOpenQuickAdd }: ContactDirectoryProps) {
  const { contacts, cases } = usePracticeData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const openMatters = (contact: ContactRecord) => {
    try {
      sessionStorage.setItem("lexicore_case_search", contact.company || contact.name);
    } catch {
      /* ignore */
    }
    onNavigate("cases");
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.cityState.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === "ALL" || c.contactType === selectedType;

      return matchesSearch && matchesType;
    });
  }, [contacts, searchTerm, selectedType]);

  const getTypeBadge = (type: ContactRecord["contactType"]) => {
    switch (type) {
      case "CLIENT":
        return { label: "Client", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" };
      case "PROSPECT":
        return { label: "Prospect / Lead", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" };
      case "OPPOSING_COUNSEL":
        return { label: "Opposing Counsel", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
      case "COURT_CLERK":
        return { label: "Court Clerk", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" };
      case "VENDOR":
        return { label: "Vendor / Expert", color: "bg-blue-500/10 text-blue-400 border-blue-500/30" };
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
            <Users className="w-6 h-6 text-purple-400" />
            <span>Contacts & Clients Directory</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Universal address book for corporate clients, prospects, opposing counsel, and court clerks.
          </p>
        </div>

        <button
          onClick={() => onOpenQuickAdd("CONTACT")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 transition border border-white/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ New Contact</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, company, email, city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-slate-300 font-medium focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All Contact Types ({contacts.length})</option>
            <option value="CLIENT">Clients Only</option>
            <option value="PROSPECT">Prospects & Leads</option>
            <option value="OPPOSING_COUNSEL">Opposing Counsel</option>
            <option value="COURT_CLERK">Court Clerks</option>
            <option value="VENDOR">Vendors & Experts</option>
          </select>
        </div>
      </div>

      {/* Contacts Grid */}
      {filteredContacts.length === 0 && (
        <div className="glass-panel p-10 rounded-2xl border border-white/10 text-center text-xs text-slate-400">
          No contacts match your search.{" "}
          <button onClick={() => { setSearchTerm(""); setSelectedType("ALL"); }} className="underline text-purple-300 hover:text-white">
            Clear filters
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map((contact) => {
          const typeBadge = getTypeBadge(contact.contactType);
          const rollup = clientRollup(contact, cases);

          return (
            <div
              key={contact.id}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-white/20 transition space-y-4 group relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-white group-hover:text-purple-300 transition">
                    {contact.name}
                  </h3>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{contact.company}</span>
                  </div>
                </div>

                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${typeBadge.color}`}>
                  {typeBadge.label}
                </span>
              </div>

              {/* Details & Location */}
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  {contact.email ? (
                    <a href={`mailto:${contact.email}`} className="truncate hover:text-white hover:underline">{contact.email}</a>
                  ) : (
                    <span className="truncate text-slate-600">No email</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  {contact.phone ? (
                    <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="hover:text-white hover:underline">{contact.phone}</a>
                  ) : (
                    <span className="text-slate-600">No phone</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{contact.cityState || <span className="text-slate-600">No location</span>}</span>
                </div>
              </div>

              {/* Account Standing */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] font-mono text-slate-500">IOLTA ESCROW</div>
                  <div className="font-mono font-bold text-emerald-400 text-xs">
                    ${rollup.trust.toFixed(2)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono text-slate-500">ACTIVE CASES</div>
                  <div className="font-mono font-bold text-white text-xs">
                    {rollup.activeCases} {rollup.activeCases === 1 ? "Matter" : "Matters"}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openMatters(contact)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                    title="View Client Matters"
                  >
                    <Briefcase className="w-4 h-4" />
                  </button>
                  {pendingDeleteId === contact.id ? (
                    <button
                      onClick={() => {
                        practice.deleteContact(contact.id);
                        setPendingDeleteId(null);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition"
                      title="Click to permanently remove this contact"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => setPendingDeleteId(contact.id)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition"
                      title="Remove contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
