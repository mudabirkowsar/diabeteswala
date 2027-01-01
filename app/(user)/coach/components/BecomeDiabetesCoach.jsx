"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    GraduationCap,
    BookOpen,
    Activity,
    Utensils,
    Users,
    CheckCircle2,
    Sparkles,
    ArrowRight,
    Clock,
    Award,
    Video
} from "lucide-react";

const COURSE_HIGHLIGHTS = [
    {
        code: "Module 01",
        title: "Diabetes & Metabolic Science",
        icon: BookOpen,
        iconBg: "bg-indigo-50 text-[#3d3f96]"
    },
    {
        code: "Module 02",
        title: "CGM & Glucose Spike Mastery",
        icon: Activity,
        iconBg: "bg-red-50 text-red-500"
    },
    {
        code: "Module 03",
        title: "Indian Diabetic Meal Coaching",
        icon: Utensils,
        iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
        code: "Module 04",
        title: "Live Consultations & Onboarding",
        icon: Users,
        iconBg: "bg-amber-50 text-amber-600"
    }
];

const KEY_PERKS = [
    "Live weekend & evening online classes",
    "Practical CGM & Indian diet case studies",
    "Official DiabetesWala Coach Certification",
    "Consult & earn on our verified platform"
];

function BecomeDiabetesCoach() {
    return (
        <section className="py-10 sm:py-14 bg-gradient-to-b from-white via-[#f8faff] to-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-200/80 shadow-[0_14px_40px_rgba(61,63,150,0.07)] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
                >
                    {/* Left Content (7 Cols) */}
                    <div className="lg:col-span-7 space-y-5">
                        <div>
                            <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider mb-2.5">
                                <GraduationCap size={14} className="text-red-500" />
                                <span>DiabetesWala Coaching Academy</span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                                Want to Become a{" "}
                                <span className="text-[#3d3f96]">Certified Diabetes Coach?</span>
                            </h2>

                            <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium mt-2 leading-relaxed max-w-2xl">
                                Join our structured online training classes for nutritionists, nurses, physiotherapists, and fitness coaches—learn CGM analysis and start guiding patients.
                            </p>
                        </div>

                        {/* Simple 4-Module Strip */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                            {COURSE_HIGHLIGHTS.map((item) => {
                                const ItemIcon = item.icon;
                                return (
                                    <div
                                        key={item.code}
                                        className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-3 flex flex-col gap-2"
                                    >
                                        <div
                                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                                        >
                                            <ItemIcon size={17} />
                                        </div>
                                        <div>
                                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                                                {item.code}
                                            </span>
                                            <p className="text-[11px] sm:text-xs font-extrabold text-slate-800 leading-snug mt-0.5">
                                                {item.title}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Perks */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {KEY_PERKS.map((perk) => (
                                <div
                                    key={perk}
                                    className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                                >
                                    <CheckCircle2
                                        size={15}
                                        className="text-emerald-500 shrink-0"
                                    />
                                    <span>{perk}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right CTA Card (5 Cols) */}
                    <div className="lg:col-span-5 relative bg-gradient-to-br from-[#3d3f96] via-[#2e307d] to-[#1e2058] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/15 overflow-hidden flex flex-col justify-between gap-6">
                        <div className="absolute -top-14 -right-14 w-44 h-44 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10 space-y-4">
                            <div className="inline-flex items-center gap-2 bg-white/15 border border-white/15 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                                <Sparkles size={11} className="text-amber-300" />
                                <span>New Cohort Enrolling</span>
                            </div>

                            <div>
                                <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                                    Explore Courses &amp; Apply Online
                                </h3>
                                <p className="text-xs sm:text-sm text-indigo-100 font-medium mt-1.5 leading-relaxed">
                                    View available certification courses, class schedules, eligibility, and submit your application in under a minute.
                                </p>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-1">
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Clock size={14} className="text-amber-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">2–8 Weeks</p>
                                    <p className="text-[9px] text-indigo-200">Flexible</p>
                                </div>
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Video size={14} className="text-emerald-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">Live Online</p>
                                    <p className="text-[9px] text-indigo-200">Weekend/Eve</p>
                                </div>
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Award size={14} className="text-red-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">Certified</p>
                                    <p className="text-[9px] text-indigo-200">Panel Access</p>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/coach/becomecoach"
                            className="relative z-10 w-full bg-red-500 hover:bg-white text-white hover:text-[#3d3f96] py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 group active:scale-95"
                        >
                            <span>Know More</span>
                            <ArrowRight
                                size={16}
                                className="group-hover:translate-x-1 transition-transform"
                            />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

export default BecomeDiabetesCoach;