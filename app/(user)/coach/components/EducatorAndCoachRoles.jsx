"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    GraduationCap,
    Users,
    ShieldCheck,
    CheckCircle2,
    Video,
    MapPin,
    Sparkles,
    ArrowRight,
    BookOpen,
    Activity
} from "lucide-react";

const ROLE_CARDS = [
    {
        id: "Diabetes Educator",
        title: "Certified Diabetes Educator",
        badge: "Clinical Skills & Family Training",
        noCgmTag: "Works With or Without CGM",
        tagline:
            "Trained healthcare educators who teach you and your family the practical, day-to-day medical skills of living safely with diabetes.",
        icon: GraduationCap,
        iconBg: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        badgeClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        checkColor: "text-[#3d3f96]",
        btnClass: "bg-[#3d3f96] hover:bg-slate-900 text-white",
        activeBorder: "border-[#3d3f96] ring-4 ring-indigo-100",
        points: [
            "Correct insulin pen usage, painless injection & storage",
            "Hypo (<70 mg/dL) & high sugar (>250 mg/dL) rescue steps",
            "Accurate glucometer testing & logbook tracking at home",
            "Daily foot care, sick-day rules & safe travel planning",
            "Hands-on guidance for elderly parents & caregivers"
        ],
        modesNote: "Available via Online Video & Home / Clinic Visits"
    },
    {
        id: "Diabetes Coach",
        title: "Personal Diabetes Coach",
        badge: "Daily Habits & Sugar Control",
        noCgmTag: "CGM & Glucometer Friendly",
        tagline:
            "Dedicated lifestyle & accountability partners who turn your daily Indian meals, walking, sleep, and stress into steady HbA1c results.",
        icon: Users,
        iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
        checkColor: "text-emerald-600",
        btnClass: "bg-emerald-600 hover:bg-slate-900 text-white",
        activeBorder: "border-emerald-500 ring-4 ring-emerald-100",
        points: [
            "Practical swaps using your normal home-cooked Indian food",
            "Meal-by-meal glucose spike analysis (CGM or glucometer)",
            "Sustainable 15-min post-meal walk & activity routines",
            "Weight, cravings & post-lunch energy management",
            "Weekly accountability check-ins synced with your doctor"
        ],
        modesNote: "Ongoing 1-on-1 Coaching • Online & In-Person"
    }
];

const SCENARIO_MATCHES = [
    {
        id: "s1",
        need: "Newly diagnosed or starting insulin",
        recommended: "Diabetes Educator",
        reason:
            "Best for learning insulin dosing, glucometer habits, and emergency low-sugar rules safely."
    },
    {
        id: "s2",
        need: "Want to lower HbA1c via diet & lifestyle",
        recommended: "Diabetes Coach",
        reason:
            "Best for daily Indian meal tweaks, walking accountability, and reducing post-meal spikes."
    },
    {
        id: "s3",
        need: "Training parents / caregivers at home",
        recommended: "Diabetes Educator",
        reason:
            "Educators can conduct online or home sessions so the whole family feels confident."
    },
    {
        id: "s4",
        need: "Using a CGM for complete sugar reversal",
        recommended: "Both (Educator + Coach)",
        reason:
            "Combine clinical education with daily CGM trend coaching for fastest Time-in-Range gains."
    }
];

function EducatorAndCoachRoles({ onSelectRole }) {
    const [selectedScenario, setSelectedScenario] = useState(SCENARIO_MATCHES[0]);

    const scrollToCoaches = (roleType) => {
        if (typeof onSelectRole === "function" && roleType) {
            onSelectRole(roleType);
        }
        const el = document.getElementById("coach-plans");
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section className="py-4 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40 relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">

                {/* Section Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10 pb-5 border-b border-slate-200/70">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[11px] sm:text-xs tracking-widest uppercase bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                            <ShieldCheck size={14} className="text-red-500" />
                            <span>Human Support Beyond Devices</span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Diabetes <span className="text-[#3d3f96]">Educators &amp; Coaches</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm md:text-base font-normal max-w-3xl">
                            You don&apos;t need a CGM device to get expert support. Whether you track with a regular glucometer, take insulin, or want structured lifestyle guidance—our Educators and Coaches are here for you.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 px-3.5 py-2 rounded-xl text-xs font-extrabold self-start lg:self-end shrink-0">
                        <Sparkles size={14} />
                        <span>No CGM Required to Book</span>
                    </div>
                </div>

                {/* 2 Detailed Role Cards: Diabetes Educator vs Diabetes Coach */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-7">
                    {ROLE_CARDS.map((role, idx) => {
                        const RoleIcon = role.icon;
                        const isHighlighted =
                            selectedScenario?.recommended === role.id ||
                            selectedScenario?.recommended === "Both (Educator + Coach)";

                        return (
                            <motion.div
                                key={role.id}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-40px" }}
                                transition={{ duration: 0.4, delay: idx * 0.1 }}
                                className={`bg-white rounded-3xl p-5 sm:p-8 border transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-xl ${isHighlighted
                                        ? role.activeBorder
                                        : "border-slate-200/80"
                                    }`}
                            >
                                <div>
                                    {/* Top Row */}
                                    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                                        <div className="flex items-center gap-3.5">
                                            <div
                                                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 ${role.iconBg}`}
                                            >
                                                <RoleIcon size={24} />
                                            </div>
                                            <div>
                                                <span
                                                    className={`inline-block px-2.5 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider mb-1 ${role.badgeClass}`}
                                                >
                                                    {role.badge}
                                                </span>
                                                <h3 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                                                    {role.title}
                                                </h3>
                                            </div>
                                        </div>

                                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                                            {role.noCgmTag}
                                        </span>
                                    </div>

                                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed mb-5">
                                        {role.tagline}
                                    </p>

                                    {/* Key Responsibilities */}
                                    <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 sm:p-5 space-y-2.5 mb-6">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-1.5">
                                            <BookOpen size={12} className="text-[#3d3f96]" />
                                            How They Help You
                                        </p>
                                        {role.points.map((pt, pIdx) => (
                                            <div
                                                key={pIdx}
                                                className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-slate-700"
                                            >
                                                <CheckCircle2
                                                    size={15}
                                                    className={`shrink-0 mt-0.5 ${role.checkColor}`}
                                                />
                                                <span>{pt}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Card Footer */}
                                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                                        <Video size={14} className="text-[#3d3f96] shrink-0" />
                                        <MapPin size={14} className="text-red-500 shrink-0 -ml-1" />
                                        <span>{role.modesNote}</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => scrollToCoaches(role.id)}
                                        className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0 ${role.btnClass}`}
                                    >
                                        <span>View {role.id}s</span>
                                        <ArrowRight size={14} />
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Interactive "Who Should I Book?" Quick Matcher */}
                <div className="mt-7 bg-gradient-to-r from-[#eef1ff] via-[#f7f8ff] to-emerald-50/70 border border-indigo-200/70 rounded-3xl p-5 sm:p-7">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                                <Activity size={15} className="text-[#3d3f96]" />
                                <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                                    Not sure who to book? Tap your situation:
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-4">
                                {SCENARIO_MATCHES.map((item) => {
                                    const active = selectedScenario?.id === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedScenario(item)}
                                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${active
                                                    ? "bg-[#3d3f96] border-[#3d3f96] text-white shadow-sm"
                                                    : "bg-white border-slate-200 text-slate-700 hover:border-[#3d3f96] hover:text-[#3d3f96]"
                                                }`}
                                        >
                                            {item.need}
                                        </button>
                                    );
                                })}
                            </div>

                            {selectedScenario && (
                                <div className="bg-white/90 border border-indigo-100 rounded-2xl p-3.5 sm:p-4 flex items-start gap-3">
                                    <CheckCircle2
                                        size={18}
                                        className="text-emerald-600 shrink-0 mt-0.5"
                                    />
                                    <div>
                                        <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                                            Recommended:{" "}
                                            <span className="text-[#3d3f96]">
                                                {selectedScenario.recommended}
                                            </span>
                                        </p>
                                        <p className="text-xs font-medium text-slate-600 mt-0.5">
                                            {selectedScenario.reason}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    scrollToCoaches(
                                        selectedScenario?.recommended === "Both (Educator + Coach)"
                                            ? "Both"
                                            : selectedScenario?.recommended
                                    )
                                }
                                className="w-full lg:w-auto bg-red-500 hover:bg-[#3d3f96] text-white px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer active:scale-95"
                            >
                                <span>Browse Verified Panel</span>
                                <ArrowRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default EducatorAndCoachRoles;