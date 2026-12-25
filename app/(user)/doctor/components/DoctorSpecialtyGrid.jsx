"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Droplet,
    Activity,
    HeartPulse,
    Footprints,
    Scale,
    Eye,
    FlaskConical,
    Stethoscope,
    Search,
    ShieldCheck,
    ArrowRight,
    ChevronRight,
    Sparkles,
    X
} from "lucide-react";

const SPECIALTIES_LIST = [
    {
        id: "diabetologist",
        name: "Diabetologist",
        queryValue: "Diabetologist",
        tag: "Most Consulted",
        symptomsHint: "High HbA1c, fasting spikes, insulin care",
        icon: Droplet,
        iconBg: "bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white"
    },
    {
        id: "endocrinologist",
        name: "Endocrinologist",
        queryValue: "Endocrinologist",
        tag: null,
        symptomsHint: "Thyroid (TSH), PCOS, hormonal balance",
        icon: Activity,
        iconBg: "bg-indigo-50 text-[#3d3f96] group-hover:bg-[#3d3f96] group-hover:text-white"
    },
    {
        id: "cardiologist",
        name: "Cardiologist",
        queryValue: "Cardiologist",
        tag: null,
        symptomsHint: "High BP, cholesterol, chest & ECG care",
        icon: HeartPulse,
        iconBg: "bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white"
    },
    {
        id: "podiatrist",
        name: "Foot & Nerve Care",
        queryValue: "Podiatrist",
        tag: "Specialized",
        symptomsHint: "Tingling feet, numbness, ulcer dressing",
        icon: Footprints,
        iconBg: "bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white"
    },
    {
        id: "nutritionist",
        name: "Clinical Dietitian",
        queryValue: "Nutritionist",
        tag: "Diet Plans",
        symptomsHint: "Low-GI meal charts, weight & sugar control",
        icon: Scale,
        iconBg: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white"
    },
    {
        id: "ophthalmologist",
        name: "Eye & Retina",
        queryValue: "Ophthalmologist",
        tag: null,
        symptomsHint: "Blurry vision, diabetic retina screening",
        icon: Eye,
        iconBg: "bg-sky-50 text-sky-600 group-hover:bg-sky-500 group-hover:text-white"
    },
    {
        id: "nephrologist",
        name: "Kidney Specialist",
        queryValue: "Nephrologist",
        tag: null,
        symptomsHint: "Creatinine, microalbumin, ankle swelling",
        icon: FlaskConical,
        iconBg: "bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white"
    },
    {
        id: "general-physician",
        name: "General Physician",
        queryValue: "General Physician",
        tag: "Walk-In / Video",
        symptomsHint: "Fever, viral infections, routine checkups",
        icon: Stethoscope,
        iconBg: "bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white"
    }
];

const SYMPTOMS_LIST = [
    {
        id: "sym-1",
        symptom: "High Fasting / PP Sugar",
        matchedSpeciality: "Diabetologist",
        category: "Diabetes"
    },
    {
        id: "sym-2",
        symptom: "Tingling or Numbness in Feet",
        matchedSpeciality: "Podiatrist",
        category: "Nerve & Foot"
    },
    {
        id: "sym-3",
        symptom: "Sudden Weight Gain or Hair Fall",
        matchedSpeciality: "Endocrinologist",
        category: "Thyroid"
    },
    {
        id: "sym-4",
        symptom: "High Blood Pressure / Cholesterol",
        matchedSpeciality: "Cardiologist",
        category: "Heart & BP"
    },
    {
        id: "sym-5",
        symptom: "Blurry Vision or Eye Floaters",
        matchedSpeciality: "Ophthalmologist",
        category: "Eye Care"
    },
    {
        id: "sym-6",
        symptom: "Post-Meal Sugar Spikes",
        matchedSpeciality: "Nutritionist",
        category: "Diet & Nutrition"
    },
    {
        id: "sym-7",
        symptom: "Swelling in Ankles or Feet",
        matchedSpeciality: "Nephrologist",
        category: "Kidney Care"
    },
    {
        id: "sym-8",
        symptom: "Seasonal Fever, Cold or Weakness",
        matchedSpeciality: "General Physician",
        category: "General Care"
    },
    {
        id: "sym-9",
        symptom: "PCOD / Irregular Periods",
        matchedSpeciality: "Endocrinologist",
        category: "Hormones"
    },
    {
        id: "sym-10",
        symptom: "Slow-Healing Foot Sore",
        matchedSpeciality: "Podiatrist",
        category: "Wound Care"
    },
    {
        id: "sym-11",
        symptom: "Pregnancy (Gestational) Sugar",
        matchedSpeciality: "Diabetologist",
        category: "Diabetes"
    },
    {
        id: "sym-12",
        symptom: "Insulin Dose Adjustment",
        matchedSpeciality: "Diabetologist",
        category: "Diabetes"
    }
];

function DoctorSpecialtyGrid() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("specialties"); // "specialties" | "symptoms"
    const [filterText, setFilterText] = useState("");

    const filteredSpecialties = useMemo(() => {
        const q = filterText.trim().toLowerCase();
        if (!q) return SPECIALTIES_LIST;
        return SPECIALTIES_LIST.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.symptomsHint.toLowerCase().includes(q)
        );
    }, [filterText]);

    const filteredSymptoms = useMemo(() => {
        const q = filterText.trim().toLowerCase();
        if (!q) return SYMPTOMS_LIST;
        return SYMPTOMS_LIST.filter(
            (item) =>
                item.symptom.toLowerCase().includes(q) ||
                item.matchedSpeciality.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q)
        );
    }, [filterText]);

    const handleSelectSpeciality = (specialityValue) => {
        router.push(
            `/doctor/seealldoctors?speciality=${encodeURIComponent(specialityValue)}`
        );
    };

    return (
        <section className="py-10 sm:py-14 lg:py-16 bg-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">

                {/* --- HEADER --- */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8 pb-5 border-b border-slate-200/60">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-1.5">
                            <ShieldCheck size={15} className="text-red-500" />
                            Find the Right Specialist
                        </div>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Browse by{" "}
                            <span className="text-[#3d3f96]">Specialty or Symptom</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-base font-normal mt-1.5 max-w-2xl">
                            Select a specialist panel or pick your symptom to view verified doctors near you.
                        </p>
                    </div>

                    {/* Right Controls: Tab Switcher + Quick Filter */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                        {/* Tab Switcher */}
                        <div className="bg-slate-100 border border-slate-200/70 p-1 rounded-xl flex items-center gap-1">
                            {[
                                { id: "specialties", label: "By Specialty" },
                                { id: "symptoms", label: "By Symptom" }
                            ].map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`relative px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex-1 sm:flex-initial cursor-pointer ${isActive
                                                ? "text-white"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="specialtySymptomTabPill"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 380,
                                                    damping: 32
                                                }}
                                                className="absolute inset-0 bg-[#3d3f96] rounded-lg shadow-xs"
                                            />
                                        )}
                                        <span className="relative z-10 whitespace-nowrap">
                                            {tab.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Input */}
                        <div className="relative w-full sm:w-60">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />
                            <input
                                type="text"
                                value={filterText}
                                onChange={(e) => setFilterText(e.target.value)}
                                placeholder={
                                    activeTab === "specialties"
                                        ? "Filter specialty..."
                                        : "Filter symptom (e.g. foot, sugar)..."
                                }
                                className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#3d3f96] focus:ring-2 focus:ring-indigo-100 transition-all"
                            />
                            {filterText && (
                                <button
                                    type="button"
                                    onClick={() => setFilterText("")}
                                    aria-label="Clear filter"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- CONTENT AREA --- */}
                <AnimatePresence mode="wait">
                    {activeTab === "specialties" ? (
                        <motion.div
                            key="tab-specialties"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {filteredSpecialties.length === 0 ? (
                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-sm font-bold text-slate-700">
                                        No specialty matched &ldquo;{filterText}&rdquo;
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setFilterText("")}
                                        className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline cursor-pointer"
                                    >
                                        Clear filter
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
                                    {filteredSpecialties.map((spec) => {
                                        const IconComponent = spec.icon;
                                        return (
                                            <div
                                                key={spec.id}
                                                onClick={() => handleSelectSpeciality(spec.queryValue)}
                                                className="group bg-white rounded-2xl p-3.5 sm:p-5 border border-slate-200/80 hover:border-[#3d3f96]/50 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                                            >
                                                <div>
                                                    <div className="flex items-start justify-between gap-2 mb-3">
                                                        <div
                                                            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-colors duration-300 shrink-0 ${spec.iconBg}`}
                                                        >
                                                            <IconComponent size={20} />
                                                        </div>

                                                        {spec.tag && (
                                                            <span className="bg-slate-100 group-hover:bg-red-50 group-hover:text-red-600 text-slate-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors">
                                                                {spec.tag}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors leading-snug">
                                                        {spec.name}
                                                    </h3>
                                                    <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-1 line-clamp-2">
                                                        {spec.symptomsHint}
                                                    </p>
                                                </div>

                                                <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-xs font-bold text-[#3d3f96]">
                                                    <span>Consult Now</span>
                                                    <ChevronRight
                                                        size={14}
                                                        className="group-hover:translate-x-1 transition-transform text-red-500"
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="tab-symptoms"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {filteredSymptoms.length === 0 ? (
                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-sm font-bold text-slate-700">
                                        No symptom matched &ldquo;{filterText}&rdquo;
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setFilterText("")}
                                        className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline cursor-pointer"
                                    >
                                        Clear filter
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                                    {filteredSymptoms.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() =>
                                                handleSelectSpeciality(item.matchedSpeciality)
                                            }
                                            className="group text-left bg-slate-50/70 hover:bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#3d3f96] shadow-xs hover:shadow-lg transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
                                        >
                                            <div className="min-w-0">
                                                <span className="inline-block bg-indigo-50 text-[#3d3f96] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md mb-1.5">
                                                    {item.category}
                                                </span>
                                                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors truncate">
                                                    {item.symptom}
                                                </h3>
                                                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                                                    Recommended:{" "}
                                                    <span className="text-slate-700 font-bold">
                                                        {item.matchedSpeciality}
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 group-hover:bg-[#3d3f96] group-hover:border-[#3d3f96] group-hover:text-white text-slate-500 flex items-center justify-center shrink-0 transition-colors">
                                                <ArrowRight size={14} />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Bottom Directory Link Bar */}
                <div className="mt-7 bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <Sparkles size={16} className="text-[#3d3f96] shrink-0" />
                        <p className="text-xs sm:text-sm font-semibold text-slate-700">
                            Not sure which specialist you need? Browse all verified independent doctors and filter by rating or distance.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => router.push("/doctor/seealldoctors")}
                        className="bg-[#3d3f96] hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer active:scale-95"
                    >
                        <span>View All Doctors</span>
                        <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </section>
    );
}

export default DoctorSpecialtyGrid;