"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Video,
    MapPin,
    Home,
    CheckCircle2,
    ChevronRight,
    Clock,
    ShieldCheck,
    Sparkles,
    ArrowRight
} from "lucide-react";

const CONSULTATION_MODES = [
    {
        id: "Video Consult",
        title: "Video Consultation",
        badge: "Fastest • 15 Mins",
        subtitle:
            "Connect with verified diabetes & multi-speciality doctors from home over secure HD video.",
        waitInfo: "Earliest slot in ~15 mins",
        points: [
            "Instant digital prescription sent to your phone",
            "Upload HbA1c reports & sugar logs beforehand",
            "Ideal for dose tweaks, diet advice & follow-ups"
        ],
        ctaLabel: "Book Video Consult",
        icon: Video,
        accentBorder: "hover:border-indigo-300",
        activeRing: "border-[#3d3f96] ring-4 ring-indigo-100",
        iconBox: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        badgeClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        checkColor: "text-[#3d3f96]",
        btnClass:
            "bg-[#3d3f96] hover:bg-slate-900 text-white shadow-indigo-100"
    },
    {
        id: "Clinic Visit",
        title: "In-Clinic Visit",
        badge: "Most Popular",
        subtitle:
            "Meet senior specialists in person at a verified clinic nearby with zero waiting-room guesswork.",
        waitInfo: "GPS sorted nearest clinics",
        points: [
            "Thorough physical vitals, BP & foot checkup",
            "Same-visit access to in-house lab & ECG",
            "Priority scheduled slots with verified doctors"
        ],
        ctaLabel: "Book Clinic Visit",
        icon: MapPin,
        accentBorder: "hover:border-red-300",
        activeRing: "border-red-500 ring-4 ring-red-100",
        iconBox: "bg-red-50 text-red-500 border-red-100",
        badgeClass: "bg-red-50 text-red-600 border-red-100",
        checkColor: "text-red-500",
        btnClass:
            "bg-red-500 hover:bg-red-600 text-white shadow-red-100"
    },
    {
        id: "Home Visit",
        title: "Doctor Home Visit",
        badge: "Senior & Bedside Care",
        subtitle:
            "Get a licensed physician or specialist at your doorstep for calm, unhurried personal care.",
        waitInfo: "Comfortable home checkup",
        points: [
            "Tailored for senior citizens & limited mobility",
            "Post-discharge recovery & diabetic wound checks",
            "Complete bedside vitals & family discussion"
        ],
        ctaLabel: "Book Home Visit",
        icon: Home,
        accentBorder: "hover:border-amber-300",
        activeRing: "border-amber-500 ring-4 ring-amber-100",
        iconBox: "bg-amber-50 text-amber-600 border-amber-100",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200/70",
        checkColor: "text-amber-600",
        btnClass:
            "bg-slate-900 hover:bg-[#3d3f96] text-white shadow-slate-200"
    }
];

const QUICK_SCENARIOS = [
    { label: "Quick sugar/report review", modeId: "Video Consult" },
    { label: "Need physical exam or ECG", modeId: "Clinic Visit" },
    { label: "Elderly parent at home", modeId: "Home Visit" },
    { label: "Prescription refill", modeId: "Video Consult" },
    { label: "Foot dressing / wound check", modeId: "Clinic Visit" }
];

function ConsultationModes() {
    const router = useRouter();
    const [highlightedMode, setHighlightedMode] = useState(null);

    const handleModeNavigate = (modeId) => {
        router.push(
            `/doctor/seealldoctors?consultationType=${encodeURIComponent(modeId)}`
        );
    };

    return (
        <section className="py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-white to-slate-50/70 relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">

                {/* Header matching DoctorShowcase */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-10 pb-5 border-b border-slate-200/60">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-1.5">
                            <ShieldCheck size={15} className="text-red-500" />
                            Flexible Care Access
                        </div>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            3 Ways to{" "}
                            <span className="text-[#3d3f96]">Consult Specialists</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-base font-normal mt-1.5 max-w-2xl">
                            Pick online video telehealth, an in-person clinic visit, or a doctor home visit—all from one verified panel.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => router.push("/doctor/seealldoctors")}
                        className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#3d3f96] hover:text-slate-900 transition-colors group bg-white border border-slate-200 shadow-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl whitespace-nowrap w-full sm:w-auto self-start md:self-end cursor-pointer active:scale-95"
                    >
                        <span>Explore All Modes</span>
                        <ArrowRight
                            size={16}
                            className="group-hover:translate-x-1 transition-transform"
                        />
                    </button>
                </div>

                {/* 3 Interactive Mode Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                    {CONSULTATION_MODES.map((mode, idx) => {
                        const IconComponent = mode.icon;
                        const isHighlighted = highlightedMode === mode.id;

                        return (
                            <motion.div
                                key={mode.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-40px" }}
                                transition={{ duration: 0.4, delay: idx * 0.1 }}
                                whileHover={{ y: -5 }}
                                onClick={() => setHighlightedMode(mode.id)}
                                className={`group bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-xl ${isHighlighted
                                        ? mode.activeRing
                                        : `border-slate-200/80 ${mode.accentBorder}`
                                    }`}
                            >
                                <div>
                                    {/* Top Row: Mode Icon + Badge */}
                                    <div className="flex items-start justify-between gap-3 mb-4">
                                        <div
                                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${mode.iconBox}`}
                                        >
                                            <IconComponent size={24} />
                                        </div>

                                        <span
                                            className={`px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider ${mode.badgeClass}`}
                                        >
                                            {mode.badge}
                                        </span>
                                    </div>

                                    {/* Title & Subtitle */}
                                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-1.5 group-hover:text-[#3d3f96] transition-colors">
                                        {mode.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed mb-5">
                                        {mode.subtitle}
                                    </p>

                                    {/* Key Points */}
                                    <div className="space-y-2.5 mb-6">
                                        {mode.points.map((point, pIdx) => (
                                            <div
                                                key={pIdx}
                                                className="flex items-start gap-2 text-xs font-semibold text-slate-700"
                                            >
                                                <CheckCircle2
                                                    size={15}
                                                    className={`shrink-0 mt-0.5 ${mode.checkColor}`}
                                                />
                                                <span>{point}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Footer Meta + CTA */}
                                <div className="pt-4 border-t border-slate-100 space-y-3">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                                        <Clock size={13} className="text-slate-400" />
                                        <span>{mode.waitInfo}</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleModeNavigate(mode.id);
                                        }}
                                        className={`w-full py-3 px-4 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer group/btn ${mode.btnClass}`}
                                    >
                                        <span>{mode.ctaLabel}</span>
                                        <ChevronRight
                                            size={15}
                                            className="group-hover/btn:translate-x-0.5 transition-transform"
                                        />
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Quick "Which Mode Fits Me?" Helper Bar */}
                <div className="mt-6 bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2 shrink-0">
                        <Sparkles size={15} className="text-[#3d3f96]" />
                        <span className="text-xs font-extrabold text-slate-800">
                            Not sure which mode to pick? Tap your need:
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {QUICK_SCENARIOS.map((item) => {
                            const isSelected = highlightedMode === item.modeId;
                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => setHighlightedMode(item.modeId)}
                                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer active:scale-95 ${isSelected
                                            ? "bg-[#3d3f96] border-[#3d3f96] text-white"
                                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-[#3d3f96] hover:text-[#3d3f96]"
                                        }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ConsultationModes;