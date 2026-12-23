"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const FOOD_BANNER_IMAGE =
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=600&auto=format&fit=crop";

const FALLBACK_FOOD_IMAGE =
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop";

const DiabeticFoodBanner = ({
    href = "/food",
    badgeText = "Diabetic Food",
    topNote = "now starting at ₹99 • Low-GI & Sugar-Free",
    headline = "Shop tasty diabetic snacks, low-GI atta, protein & daily nutrition.",
    subtext = "Dietitian-approved essentials crafted for steady blood sugar!",
    ctaText = "Explore Now",
    image = FOOD_BANNER_IMAGE,
}) => {
    return (
        <section className="py-0 sm:py-8 lg:py-0 bg-white select-none">
            {/* Exact width & padding alignment matching MedicineShowcase */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                >
                    <Link
                        href={href}
                        className="group relative w-full rounded-2xl bg-gradient-to-r from-[#eef1ff] via-[#f5f7ff] to-[#e8ecff] border border-indigo-200/70 hover:border-[#3d3f96]/40 shadow-[0_8px_24px_rgba(61,63,150,0.06)] hover:shadow-[0_14px_34px_rgba(61,63,150,0.12)] transition-all duration-300 overflow-hidden flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 md:gap-6 px-4 py-4 sm:px-6 md:py-0 md:pl-0 md:pr-8 lg:pr-10 md:min-h-[136px]"
                    >
                        {/* Subtle Decorative Glow */}
                        <div className="absolute -right-12 -top-12 w-44 h-44 bg-[#3d3f96]/10 rounded-full blur-2xl pointer-events-none" />

                        {/* Left Side: Visual + Text Content */}
                        <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
                            {/* Left Image (Flush bottom-left on desktop like reference, neat rounded box on mobile) */}
                            <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-44 lg:w-52 md:h-[136px] rounded-xl md:rounded-none md:rounded-r-[2.5rem] overflow-hidden shrink-0 border border-indigo-100 md:border-0 md:border-r-4 md:border-white shadow-sm md:shadow-none bg-white">
                                <img
                                    src={image}
                                    alt="Healthy low-GI diabetic food and nutrition"
                                    onError={(e) => {
                                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                                    }}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            {/* Center Copy Block */}
                            <div className="flex-1 min-w-0 py-0 md:py-4">
                                {/* Row 1: Slanted Brand Tag + Top Note */}
                                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                                    <span className="inline-block bg-[#3d3f96] text-white px-3 py-0.5 sm:py-1 rounded-md -skew-x-12 shadow-xs shrink-0">
                                        <span className="inline-block skew-x-12 text-[11px] sm:text-xs font-black tracking-wide italic">
                                            {badgeText}
                                        </span>
                                    </span>

                                    <span className="text-xs sm:text-sm font-bold text-slate-700">
                                        {topNote}
                                    </span>
                                </div>

                                {/* Row 2: Bold Headline */}
                                <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-black text-slate-900 leading-snug tracking-tight">
                                    {headline}
                                </h3>

                                {/* Row 3: Supporting Subtext */}
                                <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                                    {subtext}
                                </p>
                            </div>
                        </div>

                        {/* Right Side: Action Button */}
                        <div className="shrink-0 flex items-center justify-end md:justify-center relative z-10">
                            <span className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-[#3d3f96] group-hover:bg-red-500 text-white px-6 py-3 sm:py-3.5 rounded-xl font-black text-xs sm:text-sm tracking-wide shadow-md shadow-indigo-900/15 transition-all duration-300 group-hover:scale-[1.02]">
                                <span>{ctaText}</span>
                                <ArrowRight
                                    size={15}
                                    className="group-hover:translate-x-0.5 transition-transform"
                                />
                            </span>
                        </div>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

export default DiabeticFoodBanner;