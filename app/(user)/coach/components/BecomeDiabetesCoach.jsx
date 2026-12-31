"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    GraduationCap,
    BookOpen,
    Activity,
    Utensils,
    Users,
    CheckCircle2,
    Sparkles,
    Clock,
    Award,
    ArrowRight,
    Loader2,
    Video,
    ShieldCheck
} from "lucide-react";

const CURRICULUM_MODULES = [
    {
        code: "Module 01",
        title: "Diabetes & Metabolic Foundations",
        desc: "Type 1, Type 2, pre-diabetes, HbA1c, insulin basics & complication red flags.",
        icon: BookOpen,
        iconBg: "bg-indigo-50 text-[#3d3f96]"
    },
    {
        code: "Module 02",
        title: "CGM & Glucose Spike Mastery",
        desc: "How to read 14-day CGM trends, Time-in-Range (TIR) & overnight sugar dips.",
        icon: Activity,
        iconBg: "bg-red-50 text-red-500"
    },
    {
        code: "Module 03",
        title: "Indian Diabetic Nutrition & Habits",
        desc: "Low-GI regional meal swaps, portion control & post-meal movement coaching.",
        icon: Utensils,
        iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
        code: "Module 04",
        title: "Live Consultations & Onboarding",
        desc: "Mock patient cases, doctor escalation rules & joining the DiabetesWala panel.",
        icon: Users,
        iconBg: "bg-amber-50 text-amber-600"
    }
];

const ELIGIBLE_BACKGROUNDS = [
    "Dietitians & Nutritionists",
    "Nurses & Allied Health",
    "Medical / Ayurveda / Physio Grads",
    "Certified Fitness & Yoga Coaches"
];

const PROGRAM_PERKS = [
    "Live interactive online classes (Evening & Weekend)",
    "Real CGM case studies & practical roleplay",
    "Official DiabetesWala Coach Certification",
    "Opportunity to earn & consult patients on our platform"
];

function BecomeDiabetesCoach() {
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [background, setBackground] = useState("Dietitian / Nutritionist");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleApplySubmit = async (e) => {
        e.preventDefault();

        if (!fullName.trim()) {
            setError("Please enter your full name.");
            return;
        }
        if (!/^[6-9]\d{9}$/.test(phone)) {
            setError("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            // TODO: Connect your academy/coach training registration API here, e.g.:
            // await UserAPI.applyCoachTraining({ name: fullName.trim(), phone, background });
            await new Promise((res) => setTimeout(res, 700));
            setSubmitted(true);
        } catch (err) {
            console.error("Coach academy enquiry error:", err);
            setError("Unable to submit right now. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setSubmitted(false);
        setFullName("");
        setPhone("");
        setError("");
    };

    return (
        <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-white via-[#f8faff] to-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-200/80 shadow-[0_18px_50px_rgba(61,63,150,0.08)] p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
                >
                    {/* ================= LEFT: ACADEMY DETAILS & CURRICULUM (7 Cols) ================= */}
                    <div className="lg:col-span-7 space-y-6">
                        <div>
                            <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3.5 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider mb-3">
                                <GraduationCap size={14} className="text-red-500" />
                                <span>DiabetesWala Coaching Academy</span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                                Want to Become a{" "}
                                <span className="text-[#3d3f96]">Certified Diabetes Coach?</span>
                            </h2>

                            <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium mt-2.5 leading-relaxed max-w-2xl">
                                Join our practical training classes to master diabetes care, CGM trend analysis, and Indian diet coaching—get certified and start guiding real patients with us.
                            </p>
                        </div>

                        {/* Eligible Backgrounds */}
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                                Who Can Join These Classes
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {ELIGIBLE_BACKGROUNDS.map((bg) => (
                                    <span
                                        key={bg}
                                        className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 text-slate-700 px-3 py-1.5 rounded-xl text-[11px] font-bold"
                                    >
                                        <Sparkles size={11} className="text-[#3d3f96]" />
                                        {bg}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* 4-Module Curriculum Grid */}
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">
                                What You Will Learn in Class
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                {CURRICULUM_MODULES.map((mod) => {
                                    const ModIcon = mod.icon;
                                    return (
                                        <div
                                            key={mod.code}
                                            className="bg-slate-50/70 hover:bg-white border border-slate-200/70 hover:border-[#3d3f96]/35 rounded-2xl p-4 transition-all duration-200 hover:shadow-md flex items-start gap-3"
                                        >
                                            <div
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${mod.iconBg}`}
                                            >
                                                <ModIcon size={19} />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">
                                                    {mod.code}
                                                </span>
                                                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug mt-0.5">
                                                    {mod.title}
                                                </h3>
                                                <p className="text-[11px] font-medium text-slate-500 mt-1 leading-snug">
                                                    {mod.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Key Perks */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                            {PROGRAM_PERKS.map((perk) => (
                                <div
                                    key={perk}
                                    className="flex items-start gap-2 text-xs font-semibold text-slate-700"
                                >
                                    <CheckCircle2
                                        size={15}
                                        className="text-emerald-500 shrink-0 mt-0.5"
                                    />
                                    <span>{perk}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ================= RIGHT: COHORT SNAPSHOT & APPLY FORM (5 Cols) ================= */}
                    <div className="lg:col-span-5 relative bg-gradient-to-br from-[#3d3f96] via-[#2e307d] to-[#1e2058] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/20 overflow-hidden">
                        {/* Ambient Decorative Glows */}
                        <div className="absolute -top-16 -right-16 w-48 h-48 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            {/* Batch Status Pill */}
                            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span>Next Batch Enrolling Now</span>
                            </div>

                            <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-1.5">
                                Join Our Upcoming Coach Batch
                            </h3>
                            <p className="text-xs text-indigo-100 font-medium mb-5">
                                Request the detailed syllabus, class timings, and onboarding process from our Academy team.
                            </p>

                            {/* Quick Program Snapshot */}
                            <div className="grid grid-cols-3 gap-2 mb-6">
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Clock size={14} className="text-amber-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">4 Weeks</p>
                                    <p className="text-[9px] text-indigo-200">Live Classes</p>
                                </div>
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Video size={14} className="text-emerald-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">Online</p>
                                    <p className="text-[9px] text-indigo-200">Weekend / Eve</p>
                                </div>
                                <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
                                    <Award size={14} className="text-red-300 mx-auto mb-1" />
                                    <p className="text-[11px] font-black">Certified</p>
                                    <p className="text-[9px] text-indigo-200">+ Panel Access</p>
                                </div>
                            </div>

                            {/* Form or Success Confirmation */}
                            {submitted ? (
                                <div className="bg-white/15 backdrop-blur-md border border-emerald-300/40 rounded-2xl p-5 text-center space-y-3">
                                    <CheckCircle2 size={34} className="text-emerald-400 mx-auto" />
                                    <div>
                                        <p className="text-base font-black text-white">
                                            Application Received!
                                        </p>
                                        <p className="text-xs text-indigo-100 mt-1 leading-relaxed">
                                            Thank you, <span className="font-bold text-white">{fullName}</span>! Our Academy coordinator will call{" "}
                                            <span className="font-bold text-white">+91 {phone}</span> with batch timings and the course syllabus.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="w-full bg-white text-[#3d3f96] py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                                    >
                                        Submit Another Enquiry
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleApplySubmit} className="space-y-3" noValidate>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block mb-1">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => {
                                                setFullName(e.target.value);
                                                if (error) setError("");
                                            }}
                                            placeholder="e.g. Priya Sharma"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-xs sm:text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block mb-1">
                                            Your Background
                                        </label>
                                        <select
                                            value={background}
                                            onChange={(e) => setBackground(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
                                        >
                                            <option value="Dietitian / Nutritionist">
                                                Dietitian / Nutritionist
                                            </option>
                                            <option value="Nurse / Allied Healthcare">
                                                Nurse / Allied Healthcare
                                            </option>
                                            <option value="Medical / Ayurveda / Physio">
                                                Medical / Ayurveda / Physio Grad
                                            </option>
                                            <option value="Fitness / Yoga Coach">
                                                Certified Fitness / Yoga Coach
                                            </option>
                                            <option value="Other Healthcare Enthusiast">
                                                Other Healthcare Enthusiast
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block mb-1">
                                            Mobile / WhatsApp Number *
                                        </label>
                                        <div className="flex items-center bg-white rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-amber-300">
                                            <span className="text-xs font-black text-slate-500 pr-2.5 border-r border-slate-200">
                                                +91
                                            </span>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                value={phone}
                                                onChange={(e) => {
                                                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                                                    if (error) setError("");
                                                }}
                                                placeholder="10-digit mobile number"
                                                className="w-full pl-3 py-2.5 text-xs sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                                            />
                                        </div>
                                    </div>

                                    {error && (
                                        <p className="text-[11px] font-bold text-amber-300">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-70 text-white py-3.5 px-5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg shadow-red-950/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 mt-1"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={15} className="animate-spin" />
                                                <span>Submitting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Apply &amp; Get Class Syllabus</span>
                                                <ArrowRight size={15} />
                                            </>
                                        )}
                                    </button>

                                    <p className="text-[10px] text-indigo-200 flex items-center justify-center gap-1.5 pt-1">
                                        <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                                        <span>Free counseling call • Zero obligation</span>
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

export default BecomeDiabetesCoach;