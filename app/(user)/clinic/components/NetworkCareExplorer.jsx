"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Building2,
    Stethoscope,
    BedDouble,
    ShieldAlert,
    FlaskConical,
    CheckCircle2,
    ChevronRight,
    MapPin,
    Clock,
    ShieldCheck,
    Sparkles,
    CreditCard,
    HeartPulse,
    Navigation
} from "lucide-react";

const NETWORK_PILLARS = [
    {
        id: "opd",
        title: "OPD Consultation Clinics",
        count: "100+ Clinics",
        subtitle: "Walk-in & scheduled specialist visits across top localities",
        highlights: [
            "Diabetologists, Physicians, Cardiologists & Podiatrists",
            "Transparent consultation fees & real-time slot booking",
            "Verified doctor credentials & patient ratings"
        ],
        ctaText: "Browse OPD Clinics",
        route: "/clinic/allclinics?service=opd",
        icon: Stethoscope,
        cardTheme:
            "bg-white border-slate-200/80 hover:border-[#3d3f96]/50",
        iconBox: "bg-indigo-50 text-[#3d3f96]",
        countBadge: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        btnClass:
            "bg-[#3d3f96] hover:bg-red-500 text-white"
    },
    {
        id: "ipd",
        title: "IPD & Day-Care Centers",
        count: "45+ Centers",
        subtitle: "Partner clinics equipped with inpatient beds & observation wards",
        highlights: [
            "Day-care, Semi-Private, Private Suites & Monitored HDU beds",
            "24x7 nursing care for sugar stabilization & post-op recovery",
            "Cashless TPA & transparent room tariff options"
        ],
        ctaText: "Find IPD Clinics",
        route: "/clinic/allclinics?service=ipd",
        icon: BedDouble,
        cardTheme:
            "bg-white border-slate-200/80 hover:border-[#3d3f96]/50",
        iconBox: "bg-emerald-50 text-emerald-600",
        countBadge: "bg-emerald-50 text-emerald-700 border-emerald-100",
        btnClass:
            "bg-slate-900 hover:bg-[#3d3f96] text-white"
    },
    {
        id: "emergency",
        title: "24x7 Emergency Ready",
        count: "35+ Open 24x7",
        subtitle: "Locate the closest urgent-care & stabilization center immediately",
        highlights: [
            "Acute sugar crisis (hypo/hyperglycemia), BP & cardiac triage",
            "Direct 1-tap call & GPS directions on every clinic card",
            "Rapid IV stabilization, oxygen & ECG support"
        ],
        ctaText: "Find 24x7 Emergency",
        route: "/clinic/allclinics?emergency=true",
        icon: ShieldAlert,
        cardTheme:
            "bg-gradient-to-br from-red-50/90 via-white to-white border-red-200 hover:border-red-400",
        iconBox: "bg-red-500 text-white shadow-md shadow-red-200",
        countBadge: "bg-red-500 text-white border-red-500",
        btnClass:
            "bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-200/70"
    },
    {
        id: "diagnostics",
        title: "In-House Lab & Diagnostics",
        count: "70+ Lab Clinics",
        subtitle: "Clinics with certified pathology, HbA1c, ECG & screening packages",
        highlights: [
            "Same-day digital reports & fasting morning collection",
            "HbA1c, Thyroid, Lipid, KFT & Diabetic Neuropathy checks",
            "Consult + test under one roof to save travel time"
        ],
        ctaText: "Explore Lab Clinics",
        route: "/clinic/allclinics?facility=lab",
        icon: FlaskConical,
        cardTheme:
            "bg-white border-slate-200/80 hover:border-[#3d3f96]/50",
        iconBox: "bg-amber-50 text-amber-600",
        countBadge: "bg-amber-50 text-amber-700 border-amber-100",
        btnClass:
            "bg-slate-900 hover:bg-[#3d3f96] text-white"
    }
];

const QUICK_DIRECTORY_FILTERS = [
    { label: "Open 24x7", icon: Clock, query: "is24x7=true" },
    { label: "Emergency Support", icon: ShieldAlert, query: "emergency=true" },
    { label: "IPD Beds Available", icon: BedDouble, query: "service=ipd" },
    { label: "Verified Clinics", icon: ShieldCheck, query: "verified=true" },
    { label: "Cashless Insurance", icon: CreditCard, query: "cashless=true" },
    { label: "In-House Lab", icon: FlaskConical, query: "facility=lab" },
    { label: "Cardiac & BP Care", icon: HeartPulse, query: "speciality=cardiac-bp" },
    { label: "Nearest to Me", icon: Navigation, query: "sort=nearest" }
];

export default function NetworkCareExplorer() {
    const router = useRouter();
    const [activeFilterPreview, setActiveFilterPreview] = useState("opd");

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">

                {/* Section Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 md:mb-8">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2.5">
                            <Building2 size={12} className="text-red-500" />
                            100+ Certified Clinics Network
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Explore Clinics by <span className="text-[#3d3f96]">Care Facility</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
                            Filter over 100+ verified partner clinics based on OPD visits, IPD beds, diagnostics, or 24x7 emergency care
                        </p>
                    </div>

                    <button
                        onClick={() => router.push("/clinic/allclinics")}
                        className="text-red-500 hover:text-red-600 font-bold text-xs flex items-center gap-1 hover:underline uppercase tracking-wider cursor-pointer self-start lg:self-auto"
                    >
                        Explore All 100+ Clinics <ChevronRight size={14} />
                    </button>
                </div>

                {/* 4-Card Network Facility Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {NETWORK_PILLARS.map((item) => {
                        const IconComponent = item.icon;
                        const isSelected = activeFilterPreview === item.id;

                        return (
                            <div
                                key={item.id}
                                onMouseEnter={() => setActiveFilterPreview(item.id)}
                                className={`rounded-3xl p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl ${
                                    item.cardTheme
                                } ${isSelected ? "shadow-lg" : "shadow-sm"}`}
                            >
                                <div>
                                    {/* Top Row: Icon + Network Count */}
                                    <div className="flex items-start justify-between gap-2 mb-4">
                                        <div
                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.iconBox}`}
                                        >
                                            <IconComponent size={22} />
                                        </div>

                                        <span
                                            className={`px-2.5 py-1 rounded-xl border text-[10px] font-black uppercase tracking-wider ${item.countBadge}`}
                                        >
                                            {item.count}
                                        </span>
                                    </div>

                                    {/* Title & Subtitle */}
                                    <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug mb-1.5">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs font-medium text-slate-500 leading-relaxed mb-4">
                                        {item.subtitle}
                                    </p>

                                    {/* Bullet Highlights */}
                                    <div className="space-y-2 mb-6">
                                        {item.highlights.map((point, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-2 text-[11px] font-semibold text-slate-600 leading-snug"
                                            >
                                                <CheckCircle2
                                                    size={14}
                                                    className={`shrink-0 mt-0.5 ${
                                                        item.id === "emergency"
                                                            ? "text-red-500"
                                                            : "text-emerald-500"
                                                    }`}
                                                />
                                                <span>{point}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Action Button */}
                                <button
                                    type="button"
                                    onClick={() => router.push(item.route)}
                                    className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer ${item.btnClass}`}
                                >
                                    <span>{item.ctaText}</span>
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Quick Facility & Amenity Filter Strip */}
                <div className="mt-6 bg-slate-50/90 border border-slate-200/80 rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 shrink-0">
                        <Sparkles size={15} className="text-[#3d3f96]" />
                        <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                            Quick Clinic Filters:
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-1">
                        {QUICK_DIRECTORY_FILTERS.map((chip) => {
                            const ChipIcon = chip.icon;
                            return (
                                <button
                                    key={chip.label}
                                    type="button"
                                    onClick={() =>
                                        router.push(`/clinic/allclinics?${chip.query}`)
                                    }
                                    className="inline-flex items-center gap-1.5 bg-white hover:bg-[#3d3f96] text-slate-700 hover:text-white border border-slate-200 hover:border-[#3d3f96] px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                                >
                                    <ChipIcon size={13} />
                                    {chip.label}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => router.push("/clinic/allclinics")}
                        className="inline-flex items-center justify-center gap-1.5 bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all cursor-pointer active:scale-95"
                    >
                        <MapPin size={14} />
                        All Clinics
                    </button>
                </div>
            </div>
        </section>
    );
}