"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Printer,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCheck,
  Zap,
  ArrowRight,
  HardDrive,
  Eye,
  EyeOff,
  Layers,
  Smartphone,
  Lock,
  Cpu,
  Sliders,
  DollarSign,
  Scale,
} from "lucide-react";

interface PillarsComparisonMatrixProps {
  onNavigateTab?: (tab: "billing" | "portal" | "diagnostics") => void;
}

export function PillarsComparisonMatrix({ onNavigateTab }: PillarsComparisonMatrixProps) {
  const [activePillar, setActivePillar] = useState<"ALL" | "A" | "B" | "C">("ALL");
  const [showPiiDemo, setShowPiiDemo] = useState(false);
  const [traySelection, setTraySelection] = useState<"Tray1" | "Tray2">("Tray1");
  const [simulatedBatchStatus, setSimulatedBatchStatus] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState(0);

  // Trigger high-volume batch spooling demo
  const handleRunBatchSpoolDemo = () => {
    setSimulatedBatchStatus("Initializing Driverless Batch Spooler (100 Documents)...");
    setBatchProgress(5);

    setTimeout(() => {
      setSimulatedBatchStatus("GDI/CUPS Hardware Rasterization: Routing 65 Letter to Tray 1, 35 Legal to Tray 2...");
      setBatchProgress(45);
    }, 800);

    setTimeout(() => {
      setSimulatedBatchStatus("Silent Hardware Dispatch: 100/100 documents spooled with 0 OS window interruptions.");
      setBatchProgress(100);
      setTimeout(() => setSimulatedBatchStatus(null), 4000);
    }, 1800);
  };

  return (
    <div className="w-full space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-white/10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>COMPETITIVE BENCHMARK & ARCHITECTURE MATRIX</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Generic Practice Management vs. Lexicore Suite
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Why industry leaders switch from legacy tools (Clio, PracticePanther, Canopy) to Lexicore’s autonomous multimodal ingestion, driverless hardware spooling, and mathematical IOLTA double-entry ledger.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "A", "B", "C"] as const).map((pillar) => (
              <button
                key={pillar}
                onClick={() => setActivePillar(pillar)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all ${
                  activePillar === pillar
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30"
                    : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
                }`}
              >
                {pillar === "ALL" ? "All Features" : `Pillar ${pillar}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Head-to-Head Comparison Matrix Table */}
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="p-5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 font-mono uppercase tracking-wider">
            <Scale className="w-4 h-4 text-indigo-400" />
            <span>Practice Requirement Benchmark Table</span>
          </h2>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            HHDS.INC CERTIFIED SUPERIORITY
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase bg-slate-950/60">
                <th className="py-3.5 px-4 w-44">Practice Requirement</th>
                <th className="py-3.5 px-4 w-1/3 text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                    <span>Generic Practice Management</span>
                  </div>
                  <div className="text-[10px] text-slate-500 normal-case font-sans">
                    (Clio / PracticePanther / Canopy)
                  </div>
                </th>
                <th className="py-3.5 px-4 text-cyan-300 bg-indigo-950/30 border-l border-indigo-500/20">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-white">Lexicore Suite</span>
                    <span className="text-[10px] text-cyan-400 font-mono">(HHDS.INC)</span>
                  </div>
                  <div className="text-[10px] text-slate-400 normal-case font-sans">
                    Autonomous AI + Native Hardware Workstation
                  </div>
                </th>
                <th className="py-3.5 px-4 text-right w-28">Live Demo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {/* Document Intake */}
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-white font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Document Intake</span>
                </td>
                <td className="py-4 px-4 text-slate-400 leading-relaxed">
                  <div className="text-rose-300 font-semibold mb-1">Passive drag-and-drop storage</div>
                  Staff must manually inspect every file for errors, mismatched uploads, or illegible scans weeks after intake.
                </td>
                <td className="py-4 px-4 bg-indigo-950/20 border-l border-indigo-500/20 text-slate-200 leading-relaxed">
                  <div className="text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Automated AI Pre-Flight Validation</span>
                  </div>
                  Instantly identifies mismatched uploads (e.g., flags an auto insurance card when a Form W-2 was requested) with zero staff intervention.
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => onNavigateTab?.("portal")}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition"
                  >
                    Open Intake
                  </button>
                </td>
              </tr>

              {/* Trust Accounting */}
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-white font-mono flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Trust Accounting</span>
                </td>
                <td className="py-4 px-4 text-slate-400 leading-relaxed">
                  <div className="text-rose-300 font-semibold mb-1">Standard ledger tracking</div>
                  Vulnerable to manual entry errors, trust fund commingling, and negative account overdrafts during client billing.
                </td>
                <td className="py-4 px-4 bg-indigo-950/20 border-l border-indigo-500/20 text-slate-200 leading-relaxed">
                  <div className="text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Strict IOLTA/Escrow Double-Entry Ledger</span>
                  </div>
                  Mathematical safeguards prevent commingling or negative account balances; automated trust debits strictly bounded by earned fees.
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => onNavigateTab?.("billing")}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition"
                  >
                    View Ledger
                  </button>
                </td>
              </tr>

              {/* Office Hardware */}
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-white font-mono flex items-center gap-2">
                  <Printer className="w-4 h-4 text-indigo-400" />
                  <span>Office Hardware</span>
                </td>
                <td className="py-4 px-4 text-slate-400 leading-relaxed">
                  <div className="text-rose-300 font-semibold mb-1">Slow browser print dialogs</div>
                  Relies entirely on multi-click browser print popups with zero hardware tray control or batch dispatch capabilities.
                </td>
                <td className="py-4 px-4 bg-indigo-950/20 border-l border-indigo-500/20 text-slate-200 leading-relaxed">
                  <div className="text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Direct Native Hardware Spooling</span>
                  </div>
                  Built-in desktop print engine routes large batches of tax filings or court briefs silently to specific paper trays (Letter vs. Legal).
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => onNavigateTab?.("billing")}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition"
                  >
                    Hardware
                  </button>
                </td>
              </tr>

              {/* Client Portal */}
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-white font-mono flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  <span>Client Portal</span>
                </td>
                <td className="py-4 px-4 text-slate-400 leading-relaxed">
                  <div className="text-rose-300 font-semibold mb-1">Cluttered legacy portals</div>
                  Requires complex software installation, app store downloads, or confusing multi-step account activations.
                </td>
                <td className="py-4 px-4 bg-indigo-950/20 border-l border-indigo-500/20 text-slate-200 leading-relaxed">
                  <div className="text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Frictionless Mobile-First Web Portal</span>
                  </div>
                  Interactive progress pipelines with direct statutory checklist tracking and instant mobile photo/document capture.
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => onNavigateTab?.("portal")}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition"
                  >
                    Open Portal
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. The Three Key Value Pillars Deep Dive */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>The 3 Core Value Pillars to Pitch</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Key Differentiators for Managing Partners & CFOs
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pillar A: Automated Pre-Flight Ingestion & Pre-Screening */}
          {(activePillar === "ALL" || activePillar === "A") && (
            <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    PILLAR A
                  </span>
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </div>

                <h3 className="text-base font-bold text-white">
                  Automated Pre-Flight Ingestion & Pre-Screening
                </h3>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Eliminate File-Chasing:</strong> Multimodal engine automatically parses headers and statutory metadata upon client upload.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Instant Discrepancy Alerts:</strong> Flags blurry pages, missing W-2s, or expired IDs immediately—preventing errors discovered weeks into an engagement.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Automatic PII Redaction:</strong> High-liability identifiers (SSNs, EINs, bank accounts) are masked by default (<code>***-**-1234</code>).
                    </div>
                  </li>
                </ul>

                {/* Interactive PII Masking Preview */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-slate-400">IRS PII Redaction Guard:</span>
                    <button
                      onClick={() => setShowPiiDemo(!showPiiDemo)}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono"
                    >
                      {showPiiDemo ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showPiiDemo ? "Mask PII" : "Audit Reveal"}</span>
                    </button>
                  </div>
                  <div className="font-mono text-xs text-slate-200 bg-slate-950/60 p-2 rounded border border-white/5 flex justify-between items-center">
                    <span>Taxpayer SSN / EIN:</span>
                    <span className="font-bold text-cyan-300">
                      {showPiiDemo ? "12-3456789 (Logged #401)" : "***-**-1234"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab?.("portal")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 transition mt-2"
              >
                <span>Launch Document Pre-Flight Pipeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Pillar B: Dedicated Native Desktop Integration */}
          {(activePillar === "ALL" || activePillar === "B") && (
            <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                    PILLAR B
                  </span>
                  <HardDrive className="w-4 h-4 text-indigo-400" />
                </div>

                <h3 className="text-base font-bold text-white">
                  Dedicated Native Desktop Integration
                </h3>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">High-Volume Workstation:</strong> In addition to web browser access, employees can use a lightweight native desktop workstation.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <Printer className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Driverless Batch Printing:</strong> Direct hardware integration allows silent dispatch of 100+ invoices or court briefs without OS dialog popups.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <Layers className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Tray & Format Awareness:</strong> Switches between Tray 1 (8.5x11 Letter) and Tray 2 (8.5x14 Legal) directly from the invoice screen.
                    </div>
                  </li>
                </ul>

                {/* Interactive Tray Selector Demonstration */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Hardware Spooler Routing:</span>
                    <span className="text-indigo-400 font-bold">GDI / CUPS</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTraySelection("Tray1")}
                      className={`p-2 rounded-lg text-left text-xs transition border ${
                        traySelection === "Tray1"
                          ? "bg-indigo-600/30 border-indigo-400 text-white font-bold"
                          : "bg-slate-950/60 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      <div className="font-mono text-[10px] text-indigo-300">TRAY 1</div>
                      <div className="text-[11px]">8.5x11 Letter</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTraySelection("Tray2")}
                      className={`p-2 rounded-lg text-left text-xs transition border ${
                        traySelection === "Tray2"
                          ? "bg-indigo-600/30 border-indigo-400 text-white font-bold"
                          : "bg-slate-950/60 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      <div className="font-mono text-[10px] text-indigo-300">TRAY 2</div>
                      <div className="text-[11px]">8.5x14 Legal</div>
                    </button>
                  </div>
                </div>

                {simulatedBatchStatus && (
                  <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-[11px] text-indigo-300 font-mono space-y-1 animate-fadeIn">
                    <div className="flex justify-between items-center">
                      <span>{simulatedBatchStatus}</span>
                      <span>{batchProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-400 transition-all duration-300"
                        style={{ width: `${batchProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={handleRunBatchSpoolDemo}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Batch Spool 100+</span>
                </button>
                <button
                  onClick={() => onNavigateTab?.("billing")}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 transition"
                >
                  <span>Invoice Spooler</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Pillar C: Bulletproof Billing & Trust Accounting */}
          {(activePillar === "ALL" || activePillar === "C") && (
            <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    PILLAR C
                  </span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>

                <h3 className="text-base font-bold text-white">
                  Bulletproof Billing & Trust Accounting
                </h3>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Six-Minute Increment Tracking:</strong> Captures billable time via passive background activity monitoring and active 0.1h timers, stopping revenue leakage.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">One-Click Retainer Applications:</strong> Automatically debits available IOLTA retainer balances against billed amounts upon partner approval.
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Mathematical Escrow Safeguards:</strong> Hard mathematical bounds guarantee zero trust commingling and prevent negative account balances.
                    </div>
                  </li>
                </ul>

                {/* Mathematical Safeguards Summary Box */}
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">IOLTA Escrow Status:</span>
                    <span className="text-emerald-400 font-bold">DOUBLE-ENTRY VERIFIED</span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex items-center justify-between">
                    <span>Overdraft Risk:</span>
                    <span className="text-emerald-300 font-mono font-bold">0.00% (Hard-Locked)</span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex items-center justify-between">
                    <span>Increment Resolution:</span>
                    <span className="text-cyan-300 font-mono font-bold">6-Minute (0.1h) Standard</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab?.("billing")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition mt-2"
              >
                <span>Open IOLTA Billing Terminal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
