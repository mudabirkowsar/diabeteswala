"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    ArrowRight,
    CheckCircle2,
    Sparkles,
    CalendarCheck,
    Video,
    Stethoscope,
    X,
    Phone,
    Loader2
} from "lucide-react";

const CARE_PLAN_IMG =
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=600&auto=format&fit=crop";

const FALLBACK_IMG =
    "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop";

const PLAN_OPTIONS = [
    {
        id: "quarterly",
        name: "3-Month Care Plan",
        price: "₹499",
        mrp: "₹899",
        tag: "Most Popular",
        features: [
            "3 Specialist Doctor Visits (Video or Clinic)",
            "2 Clinical Dietitian Meal Reviews",
            "Free 7-Day Chat Follow-Up After Every Visit",
            "Priority Appointment Slot Access"
        ]
    },
    {
        id: "annual",
        name: "12-Month Complete Plan",
        price: "₹1,499",
        mrp: "₹2,999",
        tag: "Best Value",
        features: [
            "12 Specialist Doctor Visits (Video or Clinic)",
            "6 Clinical Dietitian Follow-Ups",
            "1 Doctor Home Visit Discount Voucher",
            "Dedicated Care Coordinator Support"
        ]
    }
];

function DoctorCarePlanBanner({ href = null }) {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlanId, setSelectedPlanId] = useState("quarterly");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (!isModalOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setIsModalOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isModalOpen]);

    const handleBannerClick = () => {
        if (href) {
            router.push(href);
            return;
        }
        setSubmitted(false);
        setError("");
        setIsModalOpen(true);
    };

    const handlePlanEnquiry = async (e) => {
        e.preventDefault();
        if (!/^[6-9]\d{9}$/.test(phone)) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            // TODO: Connect your care plan callback API here, e.g.:
            // await UserAPI.requestCarePlanCallback({ phone, planId: selectedPlanId });
            await new Promise((res) => setTimeout(res, 650));
            setSubmitted(true);
        } catch (err) {
            console.error("Care plan enquiry error:", err);
            setError("Unable to submit right now. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="py-8 sm:py-10 bg-white select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    onClick={handleBannerClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleBannerClick();
                        }
                    }}
                    className="group relative w-full rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#eef1ff] via-[#f6f7ff] to-[#e9edff] border border-indigo-200/80 hover:border-[#3d3f96]/50 shadow-[0_8px_28px_rgba(61,63,150,0.07)] hover:shadow-[0_16px_38px_rgba(61,63,150,0.14)] transition-all duration-300 overflow-hidden flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 lg:gap-6 p-4 sm:p-5 lg:p-0 lg:pr-8 cursor-pointer"
                >
                    {/* Subtle Ambient Glow */}
                    <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#3d3f96]/10 rounded-full blur-2xl pointer-events-none" />

                    {/* Left Side: Visual + Copy */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 flex-1 min-w-0">
                        {/* Left Visual Frame */}
                        <div className="relative w-full h-36 sm:w-32 sm:h-32 lg:w-52 lg:h-[164px] rounded-xl lg:rounded-none lg:rounded-r-[2.5rem] overflow-hidden shrink-0 border border-indigo-100 lg:border-0 lg:border-r-4 lg:border-white shadow-sm lg:shadow-none bg-white">
                            <img
                                src={CARE_PLAN_IMG}
                                alt="Doctor multi-visit follow-up care plan"
                                onError={(e) => {
                                    e.currentTarget.src = FALLBACK_IMG;
                                }}
                                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>

                        {/* Center Copy */}
                        <div className="flex-1 min-w-0 lg:py-5">
                            {/* Row 1: Slanted Care Plan Badge + Starting Price */}
                            <div className="flex flex-wrap items-center gap-2.5 mb-2">
                                <span className="inline-block bg-[#3d3f96] text-white px-3 py-1 rounded-md -skew-x-12 shadow-sm shrink-0">
                                    <span className="inline-block skew-x-12 text-[11px] sm:text-xs font-black tracking-wide italic">
                                        Care Plan
                                    </span>
                                </span>

                                <span className="text-xs sm:text-sm font-extrabold text-slate-700">
                                    now starting at{" "}
                                    <span className="text-red-500 font-black">₹499</span>{" "}
                                    for 3 months
                                </span>
                            </div>

                            {/* Row 2: Main Bold Headline */}
                            <h3 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 leading-snug tracking-tight">
                                Save up to 35% on regular doctor follow-ups, video consults &amp; dietitian reviews.
                            </h3>

                            {/* Row 3: Quick Benefit Chips */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5">
                                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-700">
                                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                                    3 Specialist Consults
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-700">
                                    <Video size={14} className="text-[#3d3f96] shrink-0" />
                                    Video + Clinic Modes
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-700">
                                    <CalendarCheck size={14} className="text-red-500 shrink-0" />
                                    Priority Slots
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: CTA Button */}
                    <div className="shrink-0 flex items-center justify-end lg:justify-center relative z-10">
                        <span className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-[#3d3f96] group-hover:bg-red-500 text-white px-6 py-3.5 rounded-xl font-black text-xs sm:text-sm tracking-wide shadow-md shadow-indigo-900/15 transition-all duration-300 group-hover:scale-[1.02]">
                            <span>Know More</span>
                            <ArrowRight
                                size={15}
                                className="group-hover:translate-x-0.5 transition-transform"
                            />
                        </span>
                    </div>
                </motion.div>
            </div>

            {/* ================= CARE PLAN COMPARISON & ENQUIRY MODAL ================= */}
            {isModalOpen && (
                <div
                    onClick={() => setIsModalOpen(false)}
                    className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto"
                    >
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            aria-label="Close modal"
                            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-red-500 hover:text-white text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                        >
                            <X size={16} />
                        </button>

                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-2.5">
                            <Sparkles size={11} className="text-red-500" />
                            Multi-Visit Doctor Care Plan
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                            Choose Your Follow-Up Plan
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 mb-5">
                            Ideal for ongoing diabetes, thyroid, BP &amp; lifestyle management with regular specialist check-ins.
                        </p>

                        {/* Plan Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
                            {PLAN_OPTIONS.map((plan) => {
                                const isSelected = selectedPlanId === plan.id;
                                return (
                                    <div
                                        key={plan.id}
                                        onClick={() => setSelectedPlanId(plan.id)}
                                        className={`rounded-2xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between ${isSelected
                                                ? "border-[#3d3f96] bg-indigo-50/40 shadow-sm"
                                                : "border-slate-200 hover:border-slate-300 bg-white"
                                            }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <span className="text-xs font-black text-slate-900">
                                                    {plan.name}
                                                </span>
                                                <span className="bg-red-50 text-red-600 text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                                                    {plan.tag}
                                                </span>
                                            </div>

                                            <div className="flex items-baseline gap-2 mb-3">
                                                <span className="text-2xl font-black text-[#3d3f96]">
                                                    {plan.price}
                                                </span>
                                                <span className="text-xs text-slate-400 line-through font-bold">
                                                    {plan.mrp}
                                                </span>
                                            </div>

                                            <div className="space-y-1.5">
                                                {plan.features.map((feat, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="flex items-start gap-1.5 text-[11px] font-semibold text-slate-600"
                                                    >
                                                        <CheckCircle2
                                                            size={13}
                                                            className="text-emerald-500 shrink-0 mt-0.5"
                                                        />
                                                        <span>{feat}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Callback Form or Confirmation */}
                        {submitted ? (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-2.5">
                                <CheckCircle2 size={28} className="text-emerald-500 mx-auto" />
                                <p className="text-sm font-black text-slate-900">
                                    Plan Enquiry Submitted!
                                </p>
                                <p className="text-xs font-medium text-slate-600">
                                    Our care advisor will call{" "}
                                    <span className="font-bold">+91 {phone}</span> shortly to activate your{" "}
                                    {PLAN_OPTIONS.find((p) => p.id === selectedPlanId)?.name}.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="w-full bg-[#3d3f96] text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                                >
                                    Done
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handlePlanEnquiry} className="space-y-3" noValidate>
                                <div className="flex flex-col sm:flex-row gap-2.5">
                                    <div className="flex-1 flex items-center border border-slate-200 rounded-xl px-3.5 focus-within:border-[#3d3f96]">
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
                                            placeholder="Enter 10-digit mobile for plan callback"
                                            className="w-full pl-3 py-3 text-xs font-bold text-slate-800 focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="bg-[#3d3f96] hover:bg-red-500 disabled:opacity-70 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={14} className="animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Phone size={13} />
                                                Get Callback
                                            </>
                                        )}
                                    </button>
                                </div>

                                {error && (
                                    <p className="text-[11px] font-bold text-red-500">{error}</p>
                                )}

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        router.push("/doctor/seealldoctors");
                                    }}
                                    className="w-full border border-slate-200 hover:border-[#3d3f96] text-slate-700 hover:text-[#3d3f96] py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <Stethoscope size={14} />
                                    Or Browse Doctors Directly
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default DoctorCarePlanBanner;