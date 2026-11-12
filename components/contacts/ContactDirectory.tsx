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
} from "lucide-react";
import type { ContactRecord } from "../../lib/types/lexicore";
import type { MyCaseNavTab } from "../layout/MyCaseSidebar";

interface ContactDirectoryProps {
  onNavigate: (tab: MyCaseNavTab) => void;
  onOpenQuickAdd: (type: "CONTACT" | "CASE" | "TIME") => void;
}

const DEFAULT_CONTACTS: ContactRecord[] = [
  {
    id: "cnt-1",
    name: "Marcus Sterling",
    company: "Apex Horizon Holdings LLC",
    email: "cfo@apexhorizon.com",
    phone: "+1 (212) 555-0192",
    contactType: "CLIENT",
    activeCasesCount: 2,
    trustBalance: 4200.0,
    cityState: "New York, NY",
    status: "ACTIVE",
  },
  {
    id: "cnt-2",
    name: "Helena Rostova",
    company: "Sterling Global Ventures LLC",
    email: "cfo@sterlingventures.com",
    phone: "+1 (302) 555-0144",
    contactType: "CLIENT",
    activeCasesCount: 1,
    trustBalance: 5000.0,
    cityState: "Wilmington, DE",
    status: "ACTIVE",
  },
  {
    id: "cnt-3",
    name: "Johnathan Miller",
    company: "Acme Logistics Group",
    email: "john@acmecorp.com",
    phone: "+1 (312) 555-0188",
    contactType: "CLIENT",
    activeCasesCount: 1,
    trustBalance: 2500.0,
    cityState: "Chicago, IL",
    status: "ACTIVE",
  },
  {
    id: "cnt-4",
    name: "Sarah Jenkins, Esq.",
    company: "Cravath & Associates LLP",
    email: "sjenkins@cravathmock.com",
    phone: "+1 (212) 555-0177",
    contactType: "OPPOSING_COUNSEL",
    activeCasesCount: 1,
    trustBalance: 0.0,
    cityState: "New York, NY",
    status: "ACTIVE",
  },
  {
    id: "cnt-5",
    name: "Hon. Robert King (Clerk Office)",
    company: "Delaware Court of Chancery",
    email: "clerk@courts.delaware.gov",
    phone: "+1 (302) 555-0111",
    contactType: "COURT_CLERK",
    activeCasesCount: 3,
    trustBalance: 0.0,
    cityState: "Dover, DE",
    status: "ACTIVE",
  },
  {
    id: "cnt-6",
    name: "Alexander Hayes",
    company: "Vanguard Tech Seed Fund",
    email: "alex@vanguardseed.io",
    phone: "+1 (415) 555-0133",
    contactType: "PROSPECT",
    activeCasesCount: 0,
    trustBalance: 0.0,
    cityState: "San Francisco, CA",
    status: "ACTIVE",
  },
];

export function ContactDirectory({ onNavigate, onOpenQuickAdd }: ContactDirectoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const filteredContacts = useMemo(() => {
    return DEFAULT_CONTACTS.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.cityState.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === "ALL" || c.contactType === selectedType;

      return matchesSearch && matchesType;
    });
  }, [searchTerm, selectedType]);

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
            <option value="ALL">All Contact Types ({DEFAULT_CONTACTS.length})</option>
            <option value="CLIENT">Clients Only</option>
            <option value="PROSPECT">Prospects & Leads</option>
            <option value="OPPOSING_COUNSEL">Opposing Counsel</option>
            <option value="COURT_CLERK">Court Clerks</option>
          </select>
        </div>
      </div>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map((contact) => {
          const typeBadge = getTypeBadge(contact.contactType);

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
                  <span className="truncate">{contact.email}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{contact.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{contact.cityState}</span>
                </div>
              </div>

              {/* Account Standing */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] font-mono text-slate-500">IOLTA ESCROW</div>
                  <div className="font-mono font-bold text-emerald-400 text-xs">
                    ${contact.trustBalance.toFixed(2)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono text-slate-500">ACTIVE CASES</div>
                  <div className="font-mono font-bold text-white text-xs">
                    {contact.activeCasesCount} {contact.activeCasesCount === 1 ? "Matter" : "Matters"}
                  </div>
                </div>

                <button
                  onClick={() => onNavigate("cases")}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                  title="View Client Matters"
                >
                  <Briefcase className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
