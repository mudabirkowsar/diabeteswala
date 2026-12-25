"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Search,
    CalendarCheck,
    ClipboardCheck,
    ShieldCheck,
    BadgeCheck,
    CreditCard,
    Clock,
    ArrowRight,
    CheckCircle2,
    Sparkles
} from "lucide-react";

const CONSULTATION_STEPS = [
    {
        step: "01",
        title: "Choose Doctor & Mode",
        description:
            "Compare verified specialists by specialty, experience, GPS distance, and Video, Clinic, or Home Visit availability.",
        tag: "Smart Discovery",
        icon: Search,
        iconBg: "bg-[#3d3f96] text-white shadow-indigo-200",
        tagClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100"
    },
    {
        step: "02",
        title: "Pick Slot & Share Reports",
        description:
            "Select a convenient time window and keep your recent HbA1c, sugar logs, or prescriptions ready for review.",
        tag: "Instant Booking",
        icon: CalendarCheck,
        iconBg: "bg-emerald-500 text-white shadow-emerald-200",
        tagClass: "bg-emerald-50 text-emerald-700 border-emerald-100"
    },
    {
        step: "03",
        title: "Consult & Get Digital Rx",
        description:
            "Have an unhurried consultation and receive a valid digital prescription, dosage plan, and follow-up guidance.",
        tag: "Complete Care",
        icon: ClipboardCheck,
        iconBg: "bg-red-500 text-white shadow-red-200",
        tagClass: "bg-red-50 text-red-600 border-red-100"
    }
];

const VERIFICATION_PILLARS = [
    {
        title: "NMC & Council Verified",
        description:
            "Every doctor’s medical registration number, MD/MS degrees, and clinical credentials are verified.",
        icon: BadgeCheck,
        iconColor: "text-emerald-400"
    },
    {
        title: "Transparent Consultation Fees",
        description:
            "See clear upfront consultation fees before booking—zero surprise charges or hidden markups.",
        icon: CreditCard,
        iconColor: "text-amber-300"
    },
    {
        title: "Valid Digital Prescriptions",
        description:
            "Structured digital prescriptions accepted across pharmacies and diagnostic labs nationwide.",
        icon: ClipboardCheck,
        iconColor: "text-sky-300"
    },
    {
        title: "Punctual & Caring Follow-Up",
        description:
            "Dedicated slot reminders and easy follow-up access for long-term diabetes & chronic care.",
        icon: Clock,
        iconColor: "text-red-400"
    }
];

function DoctorProcessAndTrust() {
    const router = useRouter();

    return (
        <section className="py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-slate-50/60 to-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">

                {/* ================= PART 1: HOW CONSULTATION WORKS ================= */}
                <div>
                    {/* Section Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 pb-5 border-b border-slate-200/60">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-1.5">
                                <Sparkles size={14} className="text-red-500" />
                                Simple 3-Step Process
                            </div>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                How Doctor{" "}
                                <span className="text-[#3d3f96]">Consultation Works</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-base font-normal mt-1.5 max-w-2xl">
                                Smooth booking from specialist discovery to digital prescription—whether online, in-clinic, or at home.
                            </p>
                        </div>
                    </div>

                    {/* 3-Step Timeline */}
                    <div className="relative">
                        {/* Desktop Animated Progress Bar */}
                        <div
                            aria-hidden="true"
                            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-[3px] bg-slate-200/80 rounded-full overflow-hidden z-0"
                        >
                            <motion.div
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{
                                    duration: 1.1,
                                    ease: [0.22, 1, 0.36, 1],
                                    delay: 0.15
                                }}
                                className="w-full h-full origin-left bg-gradient-to-r from-[#3d3f96] via-emerald-500 to-red-500 rounded-full"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 relative z-10">
                            {CONSULTATION_STEPS.map((item, idx) => {
                                const StepIcon = item.icon;
                                return (
                                    <motion.div
                                        key={item.step}
                                        initial={{ opacity: 0, y: 22 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{
                                            duration: 0.45,
                                            delay: idx * 0.16,
                                            ease: "easeOut"
                                        }}
                                        whileHover={{ y: -5 }}
                                        className="group bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-3 mb-4">
                                                <div
                                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 ${item.iconBg}`}
                                                >
                                                    <StepIcon size={22} />
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider ${item.tagClass}`}
                                                    >
                                                        <CheckCircle2 size={11} />
                                                        {item.tag}
                                                    </span>
                                                    <span className="text-2xl font-black text-slate-200 group-hover:text-slate-300 transition-colors tracking-tighter">
                                                        {item.step}
                                                    </span>
                                                </div>
                                            </div>

                                            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-1.5 group-hover:text-[#3d3f96] transition-colors">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
                                                {item.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* ================= PART 2: VERIFICATION GUARANTEE ================= */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative bg-gradient-to-br from-[#3d3f96] via-[#2e307d] to-[#1e2058] rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-12 text-white shadow-2xl shadow-indigo-950/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                    {/* Subtle Ambient Glows */}
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                    {/* Left Info Column */}
                    <div className="lg:col-span-5 relative z-10 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider">
                            <ShieldCheck size={14} className="text-emerald-400" />
                            100% Credential Audited
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                            Our Doctor{" "}
                            <span className="text-amber-300">Verification Guarantee</span>
                        </h3>

                        <p className="text-xs sm:text-sm text-indigo-100 font-medium leading-relaxed">
                            Your health deserves qualified expertise. Every specialist on our platform undergoes strict license, degree, and clinical background checks before going live.
                        </p>

                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={() => router.push("/doctor/seealldoctors")}
                                className="inline-flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-red-950/25 transition-all active:scale-95 cursor-pointer group"
                            >
                                <span>Browse Verified Doctors</span>
                                <ArrowRight
                                    size={15}
                                    className="group-hover:translate-x-1 transition-transform"
                                />
                            </button>
                        </div>
                    </div>

                    {/* Right 4 Trust Pillars Grid */}
                    <div className="lg:col-span-7 relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                        {VERIFICATION_PILLARS.map((pillar) => {
                            const PillarIcon = pillar.icon;
                            return (
                                <div
                                    key={pillar.title}
                                    className="bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 rounded-2xl p-4 sm:p-5 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                                        <PillarIcon size={20} className={pillar.iconColor} />
                                    </div>
                                    <h4 className="text-sm sm:text-base font-extrabold text-white mb-1">
                                        {pillar.title}
                                    </h4>
                                    <p className="text-xs text-indigo-100/90 font-medium leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

export default DoctorProcessAndTrust;