"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  Calculator,
  Droplet,
  FlaskConical,
  Sparkles,
  TrendingDown,
  ArrowRight,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";

const AVG_GLUCOSE_PRESETS = [110, 140, 154, 185, 220];
const TIR_PRESETS = [85, 70, 55, 40];

// Standard clinical ADAG formula: eA1c = (eAG + 46.7) / 28.7
const calculateFromGlucose = (avgGlucose) => {
  const eA1c = (avgGlucose + 46.7) / 28.7;
  // Approximate Time-in-Range (70-180 mg/dL) from eA1c
  const approxTir = Math.max(
    18,
    Math.min(96, Math.round((12.1 - eA1c) / 0.073))
  );
  return {
    eA1c: Number(eA1c.toFixed(1)),
    avgGlucose: Math.round(avgGlucose),
    tir: approxTir
  };
};

// Published linear TIR-to-A1C correlation (~10% TIR ≈ 0.73% A1C shift)
const calculateFromTir = (tirPercent) => {
  const eA1c = Math.max(5.0, Math.min(11.5, 12.1 - 0.073 * tirPercent));
  const approxGlucose = Math.round(28.7 * eA1c - 46.7);
  return {
    eA1c: Number(eA1c.toFixed(1)),
    avgGlucose: approxGlucose,
    tir: Math.round(tirPercent)
  };
};

const getZoneDetails = (a1c) => {
  if (a1c < 5.7) {
    return {
      label: "Normal / Optimal Range",
      advice:
        "Your readings sit in the non-diabetic optimal zone. Keep tracking meal responses to sustain metabolic health.",
      ringColor: "#10b981",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      textClass: "text-emerald-600",
      icon: CheckCircle2
    };
  }
  if (a1c < 7.0) {
    return {
      label: "Good Control Target",
      advice:
        "Under 7.0% meets standard adult glycemic goals. A 14-day CGM can help smooth any remaining post-meal spikes.",
      ringColor: "#3d3f96",
      badgeClass: "bg-indigo-50 text-[#3d3f96] border-indigo-200",
      textClass: "text-[#3d3f96]",
      icon: CheckCircle2
    };
  }
  if (a1c < 8.5) {
    return {
      label: "Needs Attention (Above Target)",
      advice:
        "Small post-meal spikes add up quickly. Pairing a CGM sensor with a Diabetes Coach helps lift Time-in-Range above 70%.",
      ringColor: "#f59e0b",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      textClass: "text-amber-600",
      icon: Activity
    };
  }
  return {
    label: "High Priority Control Zone",
    advice:
      "Elevated average glucose increases fatigue and complication risk. We strongly advise a lab HbA1c test, CGM tracking, and specialist review.",
    ringColor: "#ef4444",
    badgeClass: "bg-red-50 text-red-600 border-red-200",
    textClass: "text-red-500",
    icon: AlertTriangle
  };
};

function HbA1cCalculator() {
  const [mode, setMode] = useState("glucose"); // "glucose" | "tir"
  const [avgGlucose, setAvgGlucose] = useState(165);
  const [tirPercent, setTirPercent] = useState(62);

  const metrics = useMemo(() => {
    return mode === "glucose"
      ? calculateFromGlucose(avgGlucose)
      : calculateFromTir(tirPercent);
  }, [mode, avgGlucose, tirPercent]);

  const zone = useMemo(() => getZoneDetails(metrics.eA1c), [metrics.eA1c]);
  const ZoneIcon = zone.icon;

  // Realistic +15% Time-in-Range improvement projection (approx -1.1% HbA1c potential)
  const potentialA1c = useMemo(() => {
    if (metrics.eA1c <= 6.2) return metrics.eA1c;
    return Number(Math.max(5.8, metrics.eA1c - 1.0).toFixed(1));
  }, [metrics.eA1c]);

  // SVG Ring Geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const normalizedFill = Math.max(
    0.15,
    Math.min(1, (metrics.eA1c - 4.5) / (11.5 - 4.5))
  );
  const strokeDashoffset = circumference * (1 - normalizedFill);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-white via-[#f8fbff] to-white relative overflow-hidden select-none">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 sm:mb-9 pb-5 border-b border-slate-200/70">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[11px] sm:text-xs tracking-widest uppercase bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
              <Calculator size={13} className="text-red-500" />
              <span>Interactive Glucose Estimator</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Average Sugar &amp; Time-in-Range to{" "}
              <span className="text-[#3d3f96]">HbA1c Calculator</span>
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm md:text-base font-normal max-w-2xl">
              Slide your average blood sugar or CGM Time-in-Range (%) to estimate your 3-month HbA1c right away.
            </p>
          </div>
        </div>

        {/* Main Calculator Card */}
        <div className="bg-white rounded-3xl sm:rounded-[2.25rem] border border-slate-200/80 shadow-[0_16px_48px_rgba(61,63,150,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">

          {/* ================= LEFT: INTERACTIVE SLIDER CONTROLS (7 Cols) ================= */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div>
              {/* Mode Switcher */}
              <div className="bg-slate-100 border border-slate-200/70 p-1.5 rounded-2xl flex items-center gap-1 mb-7 w-full sm:w-fit">
                {[
                  { id: "glucose", label: "By Avg Sugar (mg/dL)" },
                  { id: "tir", label: "By CGM Time-in-Range (%)" }
                ].map((tab) => {
                  const isActive = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMode(tab.id)}
                      className={`relative px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer flex-1 sm:flex-initial whitespace-nowrap ${
                        isActive
                          ? "text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hba1cCalcModePill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 bg-[#3d3f96] rounded-xl shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Value Readout */}
              <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                    {mode === "glucose"
                      ? "Your Average Blood Sugar"
                      : "Your CGM Time-in-Range (70–180 mg/dL)"}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                      {mode === "glucose" ? avgGlucose : tirPercent}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-[#3d3f96]">
                      {mode === "glucose" ? "mg/dL" : "% in Target"}
                    </span>
                  </div>
                </div>

                <span className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl">
                  {mode === "glucose"
                    ? `Est. Time-in-Range: ~${metrics.tir}%`
                    : `Est. Avg Sugar: ~${metrics.avgGlucose} mg/dL`}
                </span>
              </div>

              {/* Range Slider */}
              <div className="mb-5">
                {mode === "glucose" ? (
                  <>
                    <input
                      type="range"
                      min={90}
                      max={260}
                      step={1}
                      value={avgGlucose}
                      onChange={(e) => setAvgGlucose(Number(e.target.value))}
                      aria-label="Average blood glucose in mg/dL"
                      className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#3d3f96]"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                      <span>90 mg/dL</span>
                      <span>140 mg/dL</span>
                      <span>200 mg/dL</span>
                      <span>260 mg/dL</span>
                    </div>
                  </>
                ) : (
                  <>
                    <input
                      type="range"
                      min={25}
                      max={95}
                      step={1}
                      value={tirPercent}
                      onChange={(e) => setTirPercent(Number(e.target.value))}
                      aria-label="Time in range percentage"
                      className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#3d3f96]"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                      <span>25% (Low Control)</span>
                      <span>55%</span>
                      <span>70% (Goal)</span>
                      <span>95% (Optimal)</span>
                    </div>
                  </>
                )}
              </div>

              {/* Quick Tap Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  Quick Presets:
                </span>
                {(mode === "glucose" ? AVG_GLUCOSE_PRESETS : TIR_PRESETS).map(
                  (presetVal) => {
                    const isPicked =
                      mode === "glucose"
                        ? avgGlucose === presetVal
                        : tirPercent === presetVal;
                    return (
                      <button
                        key={presetVal}
                        type="button"
                        onClick={() =>
                          mode === "glucose"
                            ? setAvgGlucose(presetVal)
                            : setTirPercent(presetVal)
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isPicked
                            ? "bg-[#3d3f96] border-[#3d3f96] text-white shadow-sm"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-[#3d3f96] hover:text-[#3d3f96]"
                        }`}
                      >
                        {mode === "glucose" ? `${presetVal} mg/dL` : `${presetVal}% TIR`}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Coach + CGM Motivational Callout */}
            <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingDown size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">
                    {metrics.eA1c > 6.4 ? (
                      <>
                        Realistic 90-Day CGM + Coach Goal:{" "}
                        <span className="text-emerald-600">
                          {metrics.eA1c}% → ~{potentialA1c}%
                        </span>
                      </>
                    ) : (
                      <>Maintaining Under 6.5% Protects Long-Term Health</>
                    )}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                    Every +10% gain in daily Time-in-Range (~2.4 hrs in target) typically lowers HbA1c by ~0.7%.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT: ANIMATED HBA1C RESULT GAUGE (5 Cols) ================= */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#f8faff] via-slate-50 to-indigo-50/50 border-t lg:border-t-0 lg:border-l border-slate-200/80 p-6 sm:p-8 lg:p-10 flex flex-col justify-between items-center text-center">
            <div className="w-full flex flex-col items-center">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                <Sparkles size={12} className="text-amber-500" />
                Estimated 3-Month HbA1c
              </span>

              {/* Circular SVG Progress Gauge */}
              <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center mb-4">
                <svg
                  viewBox="0 0 140 140"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="12"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={zone.ringColor}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className={`text-3xl sm:text-4xl font-black tracking-tight leading-none ${zone.textClass}`}
                  >
                    {metrics.eA1c.toFixed(1)}%
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mt-1">
                    Est. HbA1c
                  </span>
                </div>
              </div>

              {/* Zone Badge */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black mb-3 ${zone.badgeClass}`}
              >
                <ZoneIcon size={14} />
                <span>{zone.label}</span>
              </div>

              <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed max-w-sm mb-6">
                {zone.advice}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="w-full space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection("cgm-devices")}
                  className="bg-[#3d3f96] hover:bg-red-500 text-white py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-900/15 cursor-pointer active:scale-95"
                >
                  <Droplet size={13} />
                  <span>Get CGM</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection("coach-plans")}
                  className="bg-white hover:bg-indigo-50 text-[#3d3f96] border border-indigo-200 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span>Find Coach</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              <Link
                href="/clinic/allclinics?facility=lab"
                className="w-full py-2.5 px-4 rounded-xl text-[11px] font-bold text-slate-600 hover:text-[#3d3f96] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <FlaskConical size={13} />
                <span>Confirm with an actual lab HbA1c test →</span>
              </Link>

              <p className="text-[10px] text-slate-400 font-medium">
                *Calculated using standard ADAG &amp; Time-in-Range formulas; confirm clinically via lab test.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HbA1cCalculator;