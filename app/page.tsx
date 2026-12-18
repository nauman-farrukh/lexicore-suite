"use client";

import React, { useState, useEffect } from "react";
import { MyCaseSidebar, MyCaseNavTab } from "../components/layout/MyCaseSidebar";
import { MyCaseTopBar } from "../components/layout/MyCaseTopBar";
import { ExecutiveDashboard } from "../components/dashboard/ExecutiveDashboard";
import { CaseDirectory } from "../components/cases/CaseDirectory";
import { ContactDirectory } from "../components/contacts/ContactDirectory";
import { FirmCalendar } from "../components/calendar/FirmCalendar";
import { DocumentVault } from "../components/documents/DocumentVault";
import { InvoiceGenerator } from "../components/billing/InvoiceGenerator";
import { ClientStatusTracker } from "../components/portal/ClientStatusTracker";
import { QuickAddModal, QuickAddType, QuickAddPrefill } from "../components/modals/QuickAddModal";
import { GlobalSearch } from "../components/layout/GlobalSearch";
import { LicenseGate } from "../components/auth/LicenseGate";
import { MultiUserAuthModal } from "../components/auth/MultiUserAuthModal";
import {
  UserAccount,
  getActiveUserSession,
  setActiveUserSession,
} from "../lib/auth/authStore";
import type { LicenseInfo } from "../lib/license/licenseValidator";
import {
  HardDrive,
  Sparkles,
  ShieldCheck,
  Terminal,
  Cpu,
  Layers,
  Database,
  Printer,
  FileCheck,
} from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<MyCaseNavTab>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeLicense, setActiveLicense] = useState<LicenseInfo | null>(null);

  // Multi-User State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "register">("signin");

  // Quick Add Modal State
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<QuickAddType>("TIME");
  const [quickAddPrefill, setQuickAddPrefill] = useState<QuickAddPrefill | null>(null);
  const [quickAddFromTimer, setQuickAddFromTimer] = useState(false);

  // Global search (button in the top bar, or Ctrl/Cmd + K)
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Persistent 6-Minute Increment Active Stopwatch State
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Active Timer Tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  // Ctrl/Cmd + K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Initial user session load
  useEffect(() => {
    const user = getActiveUserSession();
    if (user) {
      setCurrentUser(user);
      if (user.role.startsWith("CLIENT_")) {
        setActiveTab("cases");
      }
    }
  }, []);

  const handleUserChange = (user: UserAccount | null) => {
    setCurrentUser(user);
    if (user && user.role.startsWith("CLIENT_")) {
      setActiveTab("cases");
    }
  };

  const handleOpenAuthModal = (mode: "signin" | "register") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleOpenQuickAdd = (type: QuickAddType, prefill?: QuickAddPrefill) => {
    setQuickAddType(type);
    setQuickAddPrefill(prefill ?? null);
    setQuickAddFromTimer(false);
    setIsQuickAddOpen(true);
  };

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(0);
  };

  const handleLogTimer = () => {
    setIsTimerRunning(false);
    // Same 6-minute rounding the stopwatch displays: every started 6 minutes = 0.1h
    const hours = Number((Math.max(1, Math.ceil(timerSeconds / 360)) * 0.1).toFixed(1));
    setQuickAddType("TIME");
    setQuickAddPrefill({ hours });
    setQuickAddFromTimer(true);
    setIsQuickAddOpen(true);
  };

  const isClientRole = currentUser?.role.startsWith("CLIENT_");

  return (
    <LicenseGate activeLicense={activeLicense} onLicenseUpdate={setActiveLicense}>
      <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white">
        {/* Main Application Shell: Sidebar + Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* MyCase Collapsible Left Sidebar */}
          <MyCaseSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            isClientRole={isClientRole}
          />

          {/* Right Main Body: TopBar + Tab Body + Status Footer */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            {/* MyCase Universal Top Bar */}
            <MyCaseTopBar
              currentUser={currentUser}
              onUserChange={handleUserChange}
              onOpenAuthModal={handleOpenAuthModal}
              timerSeconds={timerSeconds}
              isTimerRunning={isTimerRunning}
              onToggleTimer={handleToggleTimer}
              onResetTimer={handleResetTimer}
              onLogTimer={handleLogTimer}
              onQuickAdd={handleOpenQuickAdd}
              onOpenSearch={() => setIsSearchOpen(true)}
            />

            {/* Active Workspace Module Container */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
              {/* Tab 1: Executive Dashboard */}
              {activeTab === "dashboard" && !isClientRole && (
                <ExecutiveDashboard
                  onNavigate={setActiveTab}
                  onOpenQuickAdd={handleOpenQuickAdd}
                />
              )}

              {/* Tab 2: Cases & Matters Directory */}
              {activeTab === "cases" && (
                <CaseDirectory
                  onNavigate={setActiveTab}
                  onOpenQuickAdd={handleOpenQuickAdd}
                />
              )}

              {/* Tab 3: Contacts & Clients Directory */}
              {activeTab === "contacts" && !isClientRole && (
                <ContactDirectory
                  onNavigate={setActiveTab}
                  onOpenQuickAdd={handleOpenQuickAdd}
                />
              )}

              {/* Tab 4: Statutory & Court Calendar */}
              {activeTab === "calendar" && !isClientRole && (
                <FirmCalendar
                  onNavigate={setActiveTab}
                  onOpenQuickAdd={handleOpenQuickAdd}
                />
              )}

              {/* Tab 5: Billing & IOLTA Trust Accounting */}
              {activeTab === "billing" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div>
                      <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                        <span>Billing & IOLTA Trust Accounting</span>
                        <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          Double-Entry Protected
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        6-minute increment LEDES-compliant billing, automated IOLTA trust escrow disbursements, and hardware tray routing.
                      </p>
                    </div>
                  </div>
                  <InvoiceGenerator />
                </div>
              )}

              {/* Tab 6: Document Vault & Pre-Flight Ingestion */}
              {activeTab === "documents" && (
                <DocumentVault
                  onNavigate={setActiveTab}
                  onOpenQuickAdd={handleOpenQuickAdd}
                />
              )}

              {/* Tab 7: Client Portal & Privileged Communications */}
              {activeTab === "messages" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div>
                      <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                        <span>Client Portal & Matter Pipeline</span>
                        <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                          Real-Time Sync
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Frictionless mobile-first tracking, automated document checklists, and encrypted client messaging.
                      </p>
                    </div>
                  </div>
                  <ClientStatusTracker />
                </div>
              )}

              {/* Tab 8: System Stack & Diagnostics */}
              {activeTab === "diagnostics" && !isClientRole && (
                <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
                  <div className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-white/10">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
                          <Terminal className="w-5 h-5 text-indigo-400" />
                          <span>Lexicore System Architecture & Cloud Runtime</span>
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Enterprise infrastructure powered by Next.js 15, Neon Serverless PostgreSQL, Prisma ORM, and Gemini 2.5 Flash.
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                        PRODUCTION ACTIVE
                      </span>
                    </div>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5 space-y-3 glass-panel-hover">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <HardDrive className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-sm text-white">Native Hardware Spooler</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Tauri 2.0 native Rust backend executing GDI rasterization and CUPS commands. Supports silent batch dispatch with Tray 1 (Letter) and Tray 2 (Legal) automatic routing.
                        </p>
                        <div className="pt-2 text-[10px] font-mono text-indigo-400">
                          DRIVER: GDI / CUPS DUAL RASTER
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5 space-y-3 glass-panel-hover">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-sm text-white">Gemini 2.5 Flash Multimodal</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Automated pre-flight document inspection. Identifies mismatched uploads, extracts confidence scores, and masks PII numbers (***-**-1234) automatically.
                        </p>
                        <div className="pt-2 text-[10px] font-mono text-cyan-400">
                          ENGINE: GEMINI-2.5-FLASH
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/5 space-y-3 glass-panel-hover">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-sm text-white">Double-Entry IOLTA Ledger</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Immutable double-entry schema in Prisma with <code>Decimal(12, 2)</code> precision. Mathematical safeguards prevent negative escrow balances and illegal fund commingling.
                        </p>
                        <div className="pt-2 text-[10px] font-mono text-emerald-400">
                          LEDGER: NEON SERVERLESS POSTGRES
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>

            {/* Bottom Status Ribbon */}
            <footer className="border-t border-white/10 bg-slate-950/80 backdrop-blur-md py-3.5 px-6 text-xs text-slate-500">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400">LEXICORE PRACTICE OS</span>
                  <span>&bull;</span>
                  <span>Enterprise Legal & Tax Practice Management</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    DATA SAVED IN THIS BROWSER
                  </span>
                  <span className="text-slate-700">|</span>
                  <span className="text-indigo-400">ENTERPRISE SAAS MASTER LICENSE</span>
                  <span className="text-slate-700">|</span>
                  <span className="text-cyan-400">EXP: DEC 27, 2026</span>
                </div>
              </div>
            </footer>
          </div>
        </div>

        {/* Quick Add Modal */}
        <QuickAddModal
          isOpen={isQuickAddOpen}
          onClose={() => setIsQuickAddOpen(false)}
          initialType={quickAddType}
          prefill={quickAddPrefill}
          onNavigateTab={setActiveTab}
          onTimeLogged={() => {
            if (quickAddFromTimer) handleResetTimer();
          }}
        />

        {/* Global Search */}
        <GlobalSearch
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onNavigate={setActiveTab}
          isClientRole={!!isClientRole}
        />

        {/* Multi-User Authentication & Registration Modal */}
        <MultiUserAuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleUserChange}
        />
      </div>
    </LicenseGate>
  );
}
