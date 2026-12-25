"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Droplet,
    FlaskConical,
    Stethoscope,
    ShoppingBag,
    ArrowRight,
    Activity,
    Sparkles,
    Footprints
} from "lucide-react";

const SMALL_DIABETES_BANNERS = [
    {
        id: "hba1c-lab",
        tag: "3-Month Sugar Test",
        title: "HbA1c & Fasting Diabetes Panel",
        subtitle: "Home sample pickup or nearest lab • Same-day report",
        cta: "Book Lab Test",
        href: "/labs/alltests",
        icon: FlaskConical,
        cardBg: "bg-gradient-to-br from-[#3d3f96] to-[#272969] text-white",
        tagClass: "bg-amber-300 text-slate-950",
        subClass: "text-indigo-100",
        iconWrap: "bg-white/15 text-amber-300",
        ctaClass: "text-amber-300 group-hover:text-white"
    },
    {
        id: "diabetes-pharmacy",
        tag: "Daily Care & Food",
        title: "Insulin, Glucometers & Low-GI Food",
        subtitle: "Cold-chain meds, test strips & sugar-free nutrition",
        cta: "Shop Essentials",
        href: "/pharmacy/allproductsandmedicines",
        icon: ShoppingBag,
        cardBg:
            "bg-gradient-to-br from-emerald-50 via-white to-emerald-50/70 text-slate-900 border border-emerald-200/80",
        tagClass: "bg-emerald-600 text-white",
        subClass: "text-slate-600",
        iconWrap: "bg-emerald-100 text-emerald-700",
        ctaClass: "text-emerald-700 group-hover:text-[#3d3f96]"
    },
    {
        id: "complication-shield",
        tag: "Complication Shield",
        title: "Foot, Nerve & Retina Screening",
        subtitle: "Prevent neuropathy & vision loss with specialist review",
        cta: "Find Specialist",
        href: "/doctor/seealldoctors?speciality=Diabetologist",
        icon: Footprints,
        cardBg:
            "bg-gradient-to-br from-red-50 via-white to-rose-50/70 text-slate-900 border border-red-200/80",
        tagClass: "bg-red-500 text-white",
        subClass: "text-slate-600",
        iconWrap: "bg-red-100 text-red-600",
        ctaClass: "text-red-600 group-hover:text-slate-900"
    }
];

function DiabetesCareBanners() {
    return (
        <section className="py-6 sm:py-8 bg-white select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">

                {/* --- 1. SLIM DIABETES REFERENCE & CONSULTATION BANNER --- */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                >
                    <Link
                        href="/doctor/seealldoctors?speciality=Diabetologist"
                        className="group relative w-full rounded-2xl bg-gradient-to-r from-[#eef1ff] via-[#f7f8ff] to-[#eef1ff] border border-indigo-200/80 hover:border-[#3d3f96]/50 px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                    >
                        {/* Left: Slanted Tag + Title */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 min-w-0">
                            <span className="inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-3 py-1 rounded-md -skew-x-12 shadow-sm w-fit shrink-0">
                                <Droplet size={12} className="skew-x-12 text-red-400 fill-red-400" />
                                <span className="skew-x-12 text-[11px] font-black tracking-wide italic">
                                    Diabetes Care Hub
                                </span>
                            </span>

                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                                    Managing Blood Sugar? Track your key targets &amp; consult a Diabetologist.
                                </p>
                                <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                                    *General adult reference values; consult your doctor for personal targets.
                                </p>
                            </div>
                        </div>

                        {/* Middle: Quick Reference Pills */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="inline-flex items-center gap-1 bg-white border border-indigo-100 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold text-slate-700 shadow-sm">
                                <Activity size={11} className="text-emerald-600" />
                                Fasting: &lt;100 mg/dL
                            </span>
                            <span className="inline-flex items-center gap-1 bg-white border border-indigo-100 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold text-slate-700 shadow-sm">
                                <Sparkles size={11} className="text-[#3d3f96]" />
                                Post-Meal: &lt;140 mg/dL
                            </span>
                            <span className="inline-flex items-center gap-1 bg-white border border-red-100 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold text-red-600 shadow-sm">
                                HbA1c Goal: &lt;7.0%*
                            </span>
                        </div>

                        {/* Right: CTA Pill */}
                        <div className="shrink-0">
                            <span className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 bg-[#3d3f96] group-hover:bg-red-500 text-white px-4 py-2.5 rounded-xl text-xs font-black tracking-wide transition-colors shadow-sm">
                                <Stethoscope size={14} />
                                <span>Consult Expert</span>
                                <ArrowRight
                                    size={14}
                                    className="group-hover:translate-x-0.5 transition-transform"
                                />
                            </span>
                        </div>
                    </Link>
                </motion.div>

                {/* --- 2. THREE SMALL DIABETES PROMO BANNERS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
                    {SMALL_DIABETES_BANNERS.map((banner, idx) => {
                        const BannerIcon = banner.icon;
                        return (
                            <motion.div
                                key={banner.id}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-30px" }}
                                transition={{
                                    duration: 0.4,
                                    delay: idx * 0.08,
                                    ease: "easeOut"
                                }}
                                whileHover={{ y: -4 }}
                            >
                                <Link
                                    href={banner.href}
                                    className={`group h-full rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm hover:shadow-lg transition-all duration-300 ${banner.cardBg}`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <span
                                            className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black uppercase tracking-wider mb-2 ${banner.tagClass}`}
                                        >
                                            {banner.tag}
                                        </span>

                                        <h3 className="text-sm sm:text-base font-black leading-snug line-clamp-1">
                                            {banner.title}
                                        </h3>

                                        <p
                                            className={`text-[11px] sm:text-xs font-medium mt-0.5 line-clamp-1 ${banner.subClass}`}
                                        >
                                            {banner.subtitle}
                                        </p>

                                        <div
                                            className={`inline-flex items-center gap-1 mt-3 text-[11px] font-black uppercase tracking-wider transition-colors ${banner.ctaClass}`}
                                        >
                                            <span>{banner.cta}</span>
                                            <ArrowRight
                                                size={13}
                                                className="group-hover:translate-x-1 transition-transform"
                                            />
                                        </div>
                                    </div>

                                    <div
                                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${banner.iconWrap}`}
                                    >
                                        <BannerIcon size={24} />
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default DiabetesCareBanners;