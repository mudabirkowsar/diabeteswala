"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Droplet,
    MessageCircle,
    Moon,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    Utensils,
    XCircle
} from "lucide-react";

const SCENARIOS = [
    {
        id: "morning-spike",
        tabLabel: "Chai + Poha / Paratha",
        badge: "Hidden Meal Spike",
        badgeClass: "bg-red-50 text-red-600 border-red-200",
        tabIcon: Utensils,
        fastingValue: "104 mg/dL",
        peakLabel: "9:30 AM Peak",
        peakValue: "198 mg/dL",
        peakClass: "text-red-600",
        tirValue: "54%",
        tirClass: "text-red-500",
        strokeColor: "#ef4444",
        dotColor: "#ef4444",
        dotCx: 145,
        dotCy: 36,
        calloutText: "198 mg/dL Spike!",
        calloutBg: "bg-red-500 text-white",
        calloutPosClass: "left-[21%] top-[8%]",
        svgPath:
            "M 20 128 C 65 126, 95 36, 145 36 C 195 36, 225 112, 285 110 C 345 108, 385 88, 435 96 C 485 104, 510 118, 540 120",
        whatGlucometerMisses:
            "A single morning fasting prick reads 104 mg/dL—looking totally 'normal'—while completely missing the 198 mg/dL spike 90 minutes after breakfast.",
        coachFix:
            "Your Diabetes Coach spots the exact spike and suggests pairing unsweetened chai with protein-rich besan chilla or nuts before carbs."
    },
    {
        id: "coach-optimized",
        tabLabel: "Coach Swap + 15m Walk",
        badge: "In-Range Control",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        tabIcon: CheckCircle2,
        fastingValue: "98 mg/dL",
        peakLabel: "Post-Meal Peak",
        peakValue: "134 mg/dL",
        peakClass: "text-emerald-600",
        tirValue: "88% ↑",
        tirClass: "text-emerald-600",
        strokeColor: "#10b981",
        dotColor: "#10b981",
        dotCx: 145,
        dotCy: 102,
        calloutText: "134 mg/dL Steady",
        calloutBg: "bg-emerald-600 text-white",
        calloutPosClass: "left-[21%] top-[36%]",
        svgPath:
            "M 20 132 C 65 130, 100 102, 145 102 C 195 102, 235 124, 285 122 C 340 120, 385 106, 435 112 C 485 118, 510 126, 540 124",
        whatGlucometerMisses:
            "Instead of guessing which foods work for your body, a CGM confirms in real time that your plate + short walk keep glucose smoothly inside the 70–140 mg/dL zone.",
        coachFix:
            "Your coach reinforces winning food combos and builds effortless daily habits that steadily bring down 3-month HbA1c."
    },
    {
        id: "night-dip",
        tabLabel: "Silent 3 AM Night Dip",
        badge: "Nocturnal Alert",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
        tabIcon: Moon,
        fastingValue: "112 mg/dL",
        peakLabel: "3:00 AM Low",
        peakValue: "62 mg/dL",
        peakClass: "text-amber-600",
        tirValue: "61%",
        tirClass: "text-amber-600",
        strokeColor: "#f59e0b",
        dotColor: "#ef4444",
        dotCx: 430,
        dotCy: 174,
        calloutText: "62 mg/dL Low Alert",
        calloutBg: "bg-slate-900 text-amber-300",
        calloutPosClass: "right-[8%] bottom-[8%]",
        svgPath:
            "M 20 124 C 85 120, 130 112, 195 118 C 260 124, 315 114, 365 132 C 395 144, 405 174, 430 174 C 460 174, 495 120, 540 102",
        whatGlucometerMisses:
            "Morning fasting can look normal or even high due to liver rebound—hiding a silent 62 mg/dL low sugar dip at 3:00 AM while you sleep.",
        coachFix:
            "CGM alerts flag nighttime dips immediately so your coach can adjust dinner timing and coordinate a safe medicine review with your doctor."
    }
];

const COMPARISON_ROWS = [
    {
        feature: "Daily Glucose Readings",
        glucometer: "1–2 painful finger pricks",
        cgmCoach: "1,440 automatic scans / day"
    },
    {
        feature: "Post-Meal Spikes & 3 AM Lows",
        glucometer: "Usually missed between pricks",
        cgmCoach: "Caught live in real time"
    },
    {
        feature: "Indian Food Trigger Insights",
        glucometer: "Slow trial-and-error guesswork",
        cgmCoach: "Exact meal-by-meal glucose curve"
    },
    {
        feature: "Actionable Guidance",
        glucometer: "Raw numbers only, zero support",
        cgmCoach: "Dedicated Diabetes Coach + Doctor sync"
    }
];

function CgmSpikeExplorer() {
    const [activeId, setActiveId] = useState(SCENARIOS[0].id);

    const activeScenario =
        SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section className="py-4 bg-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">

                {/* ================= PART 1: INTERACTIVE CGM SPIKE EXPLORER ================= */}
                <div>
                    {/* Section Header */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7 sm:mb-9 pb-5 border-b border-slate-200/70">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[11px] sm:text-xs tracking-widest uppercase bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                                <Sparkles size={13} className="text-red-500" />
                                <span>Why CGM Beats Guesswork</span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                See What a <span className="text-[#3d3f96]">CGM Uncovers</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-sm md:text-base font-normal max-w-2xl">
                                Tap a daily scenario below to see how a CGM + Diabetes Coach reveals hidden sugar patterns that single finger-prick tests miss.
                            </p>
                        </div>

                        {/* Scenario Tabs */}
                        <div className="bg-slate-100/90 border border-slate-200/80 p-1.5 rounded-2xl flex flex-wrap sm:flex-nowrap items-center gap-1 shrink-0">
                            {SCENARIOS.map((item) => {
                                const TabIcon = item.tabIcon;
                                const isActive = item.id === activeId;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveId(item.id)}
                                        className={`relative px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer flex-1 sm:flex-initial justify-center whitespace-nowrap ${isActive
                                                ? "text-white"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="spikeExplorerActiveTab"
                                                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                                className="absolute inset-0 bg-[#3d3f96] rounded-xl shadow-sm"
                                            />
                                        )}
                                        <span className="relative z-10 flex items-center gap-1.5">
                                            <TabIcon size={13} />
                                            {item.tabLabel}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Interactive Graph + Insights Panel */}
                    <div className="bg-gradient-to-br from-[#f8fbff] via-white to-indigo-50/40 rounded-3xl sm:rounded-[2.25rem] border border-slate-200/80 shadow-[0_14px_44px_rgba(15,23,42,0.06)] p-4 sm:p-7 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">

                        {/* Left: Interactive 24-Hr CGM Graph (7 Cols) */}
                        <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 shadow-sm">
                            {/* Top Metric Strip */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider ${activeScenario.badgeClass}`}
                                    >
                                        <Activity size={11} />
                                        {activeScenario.badge}
                                    </span>
                                </div>

                                <div className="flex items-center gap-4 sm:gap-6">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase text-slate-400">
                                            Morning Fasting
                                        </p>
                                        <p className="text-xs sm:text-sm font-black text-slate-900">
                                            {activeScenario.fastingValue}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-bold uppercase text-slate-400">
                                            {activeScenario.peakLabel}
                                        </p>
                                        <p className={`text-xs sm:text-sm font-black ${activeScenario.peakClass}`}>
                                            {activeScenario.peakValue}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-bold uppercase text-slate-400">
                                            Time in Range
                                        </p>
                                        <p className={`text-xs sm:text-sm font-black ${activeScenario.tirClass}`}>
                                            {activeScenario.tirValue}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* SVG Glucose Curve Chart */}
                            <div className="relative w-full pt-4 pb-2">
                                {/* Floating Callout Pill */}
                                <motion.div
                                    key={`callout-${activeScenario.id}`}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3, delay: 0.25 }}
                                    className={`absolute z-10 px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black shadow-md ${activeScenario.calloutBg} ${activeScenario.calloutPosClass}`}
                                >
                                    {activeScenario.calloutText}
                                </motion.div>

                                <svg
                                    viewBox="0 0 560 205"
                                    className="w-full h-44 sm:h-56 overflow-visible"
                                    role="img"
                                    aria-label={`CGM glucose curve for ${activeScenario.tabLabel}`}
                                >
                                    {/* Optimal Green Target Band (70 - 140 mg/dL) */}
                                    <rect
                                        x="16"
                                        y="96"
                                        width="528"
                                        height="60"
                                        rx="8"
                                        fill="#ecfdf5"
                                    />
                                    <text
                                        x="536"
                                        y="130"
                                        textAnchor="end"
                                        className="fill-emerald-700/70 text-[10px] font-bold"
                                    >
                                        Target Zone (70–140)
                                    </text>

                                    {/* Threshold Reference Lines */}
                                    <line
                                        x1="16"
                                        y1="54"
                                        x2="544"
                                        y2="54"
                                        stroke="#fecaca"
                                        strokeDasharray="4 4"
                                        strokeWidth="1.5"
                                    />
                                    <text x="18" y="48" className="fill-red-400 text-[9px] font-bold">
                                        180 mg/dL (High)
                                    </text>

                                    <line
                                        x1="16"
                                        y1="156"
                                        x2="544"
                                        y2="156"
                                        stroke="#cbd5e1"
                                        strokeDasharray="4 4"
                                        strokeWidth="1.5"
                                    />
                                    <text x="18" y="170" className="fill-slate-400 text-[9px] font-bold">
                                        70 mg/dL (Low)
                                    </text>

                                    {/* Animated Glucose Curve */}
                                    <motion.path
                                        key={activeScenario.id}
                                        d={activeScenario.svgPath}
                                        fill="none"
                                        stroke={activeScenario.strokeColor}
                                        strokeWidth="4"
                                        strokeLinecap="round"
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 1 }}
                                        transition={{ duration: 0.75, ease: "easeOut" }}
                                    />

                                    {/* Highlighted Point */}
                                    <motion.circle
                                        key={`dot-${activeScenario.id}`}
                                        cx={activeScenario.dotCx}
                                        cy={activeScenario.dotCy}
                                        r="6.5"
                                        fill={activeScenario.dotColor}
                                        stroke="#ffffff"
                                        strokeWidth="3"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ duration: 0.3, delay: 0.45 }}
                                    />
                                </svg>

                                {/* Time Axis */}
                                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 px-2 pt-1 border-t border-slate-100">
                                    <span>6 AM</span>
                                    <span>9 AM</span>
                                    <span>12 PM</span>
                                    <span>4 PM</span>
                                    <span>9 PM</span>
                                    <span>3 AM</span>
                                </div>
                            </div>
                        </div>

                        {/* Right: Detailed Breakdown & Coach Solution (5 Cols) */}
                        <div className="lg:col-span-5">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeScenario.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-4"
                                >
                                    {/* What Finger-Prick Misses */}
                                    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm">
                                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-red-500 mb-2">
                                            <AlertTriangle size={14} />
                                            <span>What a Single Prick Misses</span>
                                        </div>
                                        <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                                            {activeScenario.whatGlucometerMisses}
                                        </p>
                                    </div>

                                    {/* How Coach + CGM Fixes It */}
                                    <div className="bg-gradient-to-br from-[#3d3f96] to-[#2a2c75] rounded-2xl p-4 sm:p-5 text-white shadow-lg shadow-indigo-950/15">
                                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300 mb-2">
                                            <MessageCircle size={14} />
                                            <span>How Your Diabetes Coach Helps</span>
                                        </div>
                                        <p className="text-xs sm:text-sm font-medium text-indigo-50 leading-relaxed mb-4">
                                            {activeScenario.coachFix}
                                        </p>

                                        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-white/15">
                                            <button
                                                type="button"
                                                onClick={() => scrollToSection("cgm-devices")}
                                                className="bg-white hover:bg-amber-300 text-[#3d3f96] hover:text-slate-950 px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                                            >
                                                <Droplet size={12} />
                                                <span>View CGM Sensors</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => scrollToSection("coach-plans")}
                                                className="bg-red-500 hover:bg-red-600 text-white px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                                            >
                                                <span>Pick a Coach</span>
                                                <ArrowRight size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* ================= PART 2: GLUCOMETER VS 24X7 CGM + COACH ================= */}
                <div className="bg-slate-50/90 rounded-3xl sm:rounded-[2.25rem] border border-slate-200/80 p-5 sm:p-8 lg:p-10">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#3d3f96] mb-1">
                                <TrendingUp size={13} className="text-red-500" />
                                Clear Comparison
                            </span>
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                                Finger-Prick Glucometer vs.{" "}
                                <span className="text-[#3d3f96]">24x7 CGM + Coach</span>
                            </h3>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3 py-1.5 rounded-xl w-fit">
                            <ShieldCheck size={14} />
                            Zero Finger-Pricks Needed
                        </span>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
                        {/* Table Header (Desktop) */}
                        <div className="hidden sm:grid grid-cols-12 bg-slate-100/80 border-b border-slate-200/80 px-6 py-3.5 text-xs font-black uppercase tracking-wider">
                            <div className="col-span-4 text-slate-500">What Matters</div>
                            <div className="col-span-4 text-slate-500">Regular Glucometer</div>
                            <div className="col-span-4 text-[#3d3f96]">
                                DiabetesWala CGM + Coach
                            </div>
                        </div>

                        {/* Rows */}
                        <div className="divide-y divide-slate-100">
                            {COMPARISON_ROWS.map((row) => (
                                <div
                                    key={row.feature}
                                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-4 py-4 sm:px-6 sm:py-4 items-center hover:bg-slate-50/70 transition-colors"
                                >
                                    <div className="sm:col-span-4 text-xs sm:text-sm font-extrabold text-slate-900">
                                        {row.feature}
                                    </div>

                                    <div className="sm:col-span-4 flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
                                        <XCircle size={15} className="text-red-400 shrink-0" />
                                        <span>{row.glucometer}</span>
                                    </div>

                                    <div className="sm:col-span-4 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#3d3f96]">
                                        <CheckCircle2
                                            size={15}
                                            className="text-emerald-500 shrink-0"
                                        />
                                        <span>{row.cgmCoach}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default CgmSpikeExplorer;