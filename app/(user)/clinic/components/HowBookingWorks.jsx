"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Search,
    CalendarCheck,
    ShieldCheck,
    Sparkles,
    ChevronRight,
    CheckCircle2
} from "lucide-react";

const BOOKING_STEPS = [
    {
        step: "01",
        title: "Search & Compare 100+ Clinics",
        description:
            "Discover verified clinics near your location—filter by OPD shifts, IPD beds, in-house labs, or 24x7 emergency.",
        highlight: "GPS & City Discovery",
        icon: Search,
        iconBg: "bg-[#3d3f96] text-white shadow-indigo-200",
        pillClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100"
    },
    {
        step: "02",
        title: "Book Slot or Call Directly",
        description:
            "Reserve an OPD consultation in seconds or connect directly with the clinic’s IPD & emergency helpline.",
        highlight: "Zero Platform Fee",
        icon: CalendarCheck,
        iconBg: "bg-emerald-500 text-white shadow-emerald-200",
        pillClass: "bg-emerald-50 text-emerald-700 border-emerald-100"
    },
    {
        step: "03",
        title: "Visit With Complete Confidence",
        description:
            "Get priority check-in, certified diagnostics, cashless TPA assistance, and round-the-clock acute care support.",
        highlight: "OPD • IPD • 24x7 Ready",
        icon: ShieldCheck,
        iconBg: "bg-red-500 text-white shadow-red-200",
        pillClass: "bg-red-50 text-red-600 border-red-100"
    }
];

export default function HowBookingWorks() {
    const router = useRouter();

    return (
        <section className="py-8 md:py-10 bg-white border-y border-slate-100 antialiased select-none overflow-hidden">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">

                {/* Compact Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 md:mb-9">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">
                            <Sparkles size={11} className="text-red-500" />
                            Fast &amp; Transparent Care Access
                        </div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                            How Our <span className="text-[#3d3f96]">100+ Clinic Network</span> Works
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => router.push("/clinic/allclinics")}
                        className="text-red-500 hover:text-red-600 font-bold text-xs flex items-center gap-1 hover:underline uppercase tracking-wider cursor-pointer self-start sm:self-auto"
                    >
                        Explore All Clinics <ChevronRight size={14} />
                    </button>
                </div>

                {/* Animated 3-Step Timeline */}
                <div className="relative">

                    {/* Desktop Animated Connecting Line (Behind Step Icons) */}
                    <div
                        aria-hidden="true"
                        className="hidden md:block absolute top-11 left-[16%] right-[16%] h-[3px] bg-slate-100 rounded-full overflow-hidden z-0"
                    >
                        <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                            className="w-full h-full origin-left bg-gradient-to-r from-[#3d3f96] via-emerald-500 to-red-500 rounded-full"
                        />
                    </div>

                    {/* Step Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 relative z-10">
                        {BOOKING_STEPS.map((item, idx) => {
                            const IconComponent = item.icon;

                            return (
                                <motion.div
                                    key={item.step}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.25 }}
                                    transition={{
                                        duration: 0.5,
                                        delay: idx * 0.18,
                                        ease: "easeOut"
                                    }}
                                    whileHover={{ y: -5 }}
                                    className="group bg-slate-50/60 hover:bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 hover:border-slate-200 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Top Row: Step Icon + Step Number Badge */}
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <div className="relative">
                                                <div
                                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 ${item.iconBg}`}
                                                >
                                                    <IconComponent size={22} />
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider ${item.pillClass}`}
                                                >
                                                    <CheckCircle2 size={11} />
                                                    {item.highlight}
                                                </span>
                                                <span className="text-2xl font-black text-slate-200 group-hover:text-slate-300 transition-colors tracking-tighter">
                                                    {item.step}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Step Content */}
                                        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug mb-1.5 group-hover:text-[#3d3f96] transition-colors">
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
        </section>
    );
}