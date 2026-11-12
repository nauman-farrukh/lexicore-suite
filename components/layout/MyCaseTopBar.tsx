"use client";

import React, { useState } from "react";
import {
  Search,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Building2,
  ChevronDown,
  Briefcase,
  Receipt,
  FolderLock,
  UserPlus,
  Clock,
  Command,
} from "lucide-react";
import { UserNav } from "../auth/UserNav";
import type { UserAccount } from "../../lib/auth/authStore";

interface MyCaseTopBarProps {
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  onOpenAuthModal: (mode: "signin" | "register") => void;
  timerSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onLogTimer: () => void;
  onQuickAdd: (type: "TIME" | "CASE" | "INVOICE" | "DOCUMENT" | "CONTACT") => void;
  onOpenSearch: () => void;
}

export function MyCaseTopBar({
  currentUser,
  onUserChange,
  onOpenAuthModal,
  timerSeconds,
  isTimerRunning,
  onToggleTimer,
  onResetTimer,
  onLogTimer,
  onQuickAdd,
  onOpenSearch,
}: MyCaseTopBarProps) {
  const [showQuickAddMenu, setShowQuickAddMenu] = useState(false);

  // Billable increment: 6 minutes = 0.1h increment
  const billableUnits = timerSeconds === 0 ? 0.1 : Number((Math.max(1, Math.ceil(timerSeconds / 360)) * 0.1).toFixed(1));
  const estimatedEarned = (billableUnits * 450).toFixed(0);

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs > 0 ? `${hrs}:` : ""}${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <header className="h-16 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Firm Branding / Current Workspace */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-300 font-medium">
          <Building2 className="w-4 h-4 text-cyan-400" />
          <span className="font-bold text-white hidden sm:inline">
            {currentUser?.organizationName || "Vance Legal & Tax LLP"}
          </span>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
            ACTIVE FIRM
          </span>
        </div>

        {/* Global Search Input */}
        <div className="relative hidden md:block w-64 lg:w-80">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/60 border border-white/10 text-xs text-slate-400 hover:border-white/20 transition"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search cases, clients, docs...</span>
            </span>
            <span className="font-mono text-[10px] bg-white/5 px-1.5 py-0.5 rounded border border-white/10 flex items-center gap-0.5 text-slate-400">
              <Command className="w-2.5 h-2.5" /> K
            </span>
          </button>
        </div>
      </div>

      {/* Right: Persistent 6-Min Stopwatch + Quick Add + User Nav */}
      <div className="flex items-center gap-3">
        {/* Persistent 6-Minute Increment Active Stopwatch Widget */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-900 border border-white/10 shadow-inner">
          <div className="flex items-center gap-2 px-2 py-0.5 font-mono text-xs">
            <Timer className={`w-3.5 h-3.5 ${isTimerRunning ? "text-cyan-400 animate-pulse" : "text-slate-400"}`} />
            <span className="font-bold text-white tracking-wider">{formatTime(timerSeconds)}</span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <span className="text-emerald-400 font-bold hidden sm:inline">{billableUnits}h</span>
            <span className="text-[10px] text-slate-400 hidden lg:inline">(${estimatedEarned})</span>
          </div>

          <button
            onClick={onToggleTimer}
            className={`p-1.5 rounded-lg transition ${
              isTimerRunning
                ? "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/30"
            }`}
            title={isTimerRunning ? "Pause Billable Timer" : "Start 6-Minute Timer"}
          >
            {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>

          {timerSeconds > 0 && (
            <>
              <button
                onClick={onResetTimer}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
                title="Reset Timer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <button
                onClick={onLogTimer}
                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold font-mono transition shadow-sm hidden sm:inline-flex"
                title="Log tracked time to billing"
              >
                Log {billableUnits}h
              </button>
            </>
          )}
        </div>

        {/* Quick Add Button & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowQuickAddMenu(!showQuickAddMenu)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-600/25 border border-white/20 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {showQuickAddMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowQuickAddMenu(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-white/15 rounded-2xl shadow-2xl p-2 z-50 space-y-1 text-xs backdrop-blur-2xl ring-1 ring-white/10 animate-fadeIn">
                <div className="px-2.5 py-1.5 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-white/5 font-semibold">
                  Quick Create
                </div>
                <button
                  onClick={() => {
                    onQuickAdd("TIME");
                    setShowQuickAddMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition text-left"
                >
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Time Entry (0.1h)</span>
                </button>
                <button
                  onClick={() => {
                    onQuickAdd("CASE");
                    setShowQuickAddMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition text-left"
                >
                  <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                  <span>New Case / Matter</span>
                </button>
                <button
                  onClick={() => {
                    onQuickAdd("INVOICE");
                    setShowQuickAddMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition text-left"
                >
                  <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                  <span>New Invoice</span>
                </button>
                <button
                  onClick={() => {
                    onQuickAdd("DOCUMENT");
                    setShowQuickAddMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition text-left"
                >
                  <FolderLock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upload Document</span>
                </button>
                <button
                  onClick={() => {
                    onQuickAdd("CONTACT");
                    setShowQuickAddMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition text-left"
                >
                  <UserPlus className="w-3.5 h-3.5 text-purple-400" />
                  <span>New Contact / Client</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* User Profile Navigation */}
        <UserNav
          currentUser={currentUser}
          onUserChange={onUserChange}
          onOpenAuthModal={onOpenAuthModal}
        />
      </div>
    </header>
  );
}
