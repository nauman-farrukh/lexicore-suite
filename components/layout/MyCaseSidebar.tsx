"use client";

import React from "react";
import { usePracticeData, isOpenCase } from "../../lib/store/practiceStore";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  CalendarDays,
  Receipt,
  FolderLock,
  MessageSquare,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Scale,
  Sparkles,
  ShieldCheck,
  Lock,
} from "lucide-react";

export type MyCaseNavTab =
  | "dashboard"
  | "cases"
  | "contacts"
  | "calendar"
  | "billing"
  | "documents"
  | "messages"
  | "diagnostics";

interface MyCaseSidebarProps {
  activeTab: MyCaseNavTab;
  onTabChange: (tab: MyCaseNavTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isClientRole?: boolean;
}

interface NavItem {
  id: MyCaseNavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  alert?: boolean;
}

export function MyCaseSidebar({
  activeTab,
  onTabChange,
  isCollapsed,
  onToggleCollapse,
  isClientRole = false,
}: MyCaseSidebarProps) {
  const { cases, contacts, events } = usePracticeData();
  const openCount = cases.filter(isOpenCase).length;
  const trustTotal = cases.reduce((sum, c) => sum + c.trustBalance, 0);
  const hasUrgentEvent = events.some((e) => !e.completed && e.urgency === "HIGH");

  const staffNavItems: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "cases", label: "Cases & Matters", icon: Briefcase, count: openCount },
    { id: "contacts", label: "Contacts & Clients", icon: Users, count: contacts.length },
    { id: "calendar", label: "Calendar & Deadlines", icon: CalendarDays, alert: hasUrgentEvent },
    { id: "billing", label: "Billing & Trust (IOLTA)", icon: Receipt },
    { id: "documents", label: "Documents & Vault", icon: FolderLock },
    { id: "messages", label: "Client Portal & Comms", icon: MessageSquare },
    { id: "diagnostics", label: "System Stack", icon: Cpu },
  ];

  const clientNavItems: NavItem[] = [
    { id: "cases", label: "My Active Case", icon: Briefcase },
    { id: "documents", label: "Document Checklist", icon: FolderLock },
    { id: "billing", label: "Invoices & Retainer", icon: Receipt },
    { id: "messages", label: "Privileged Chat", icon: MessageSquare },
  ];

  const navItems = isClientRole ? clientNavItems : staffNavItems;

  return (
    <aside
      className={`bg-slate-950/95 backdrop-blur-2xl border-r border-white/10 flex flex-col justify-between transition-all duration-300 z-30 select-none ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Top Branding Section */}
      <div>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 rounded-xl shadow-lg shadow-indigo-500/20 border border-white/20 shrink-0">
              <Scale className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <div className="leading-tight truncate animate-fadeIn">
                <div className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
                  <span>LEXICORE</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    PRACTICE
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate">Legal & Accounting OS</div>
              </div>
            )}
          </div>

          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items List */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/30 border border-white/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-cyan-300"
                  }`}
                />

                {!isCollapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}

                {!isCollapsed && item.count !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-800 text-slate-400 border border-white/5"
                    }`}
                  >
                    {item.count}
                  </span>
                )}

                {item.alert && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Telemetry & Trust Escrow Status */}
      <div className="p-3 border-t border-white/10 space-y-2">
        {!isCollapsed ? (
          <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 space-y-2 text-[11px] animate-fadeIn">
            <div className="flex items-center justify-between text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>IOLTA ESCROW</span>
              </span>
              <span className="text-emerald-400 font-bold">${trustTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>DOUBLE-ENTRY:</span>
              <span className="text-slate-300">LOCKED</span>
            </div>
            <div className="pt-1.5 border-t border-white/5 flex items-center gap-1 text-[10px] text-cyan-400">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Gemini 2.5 Pre-Flight: Ready</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2" title="IOLTA Escrow: Active">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
        )}
      </div>
    </aside>
  );
}
