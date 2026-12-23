"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ShieldAlert,
    Stethoscope,
    Phone,
    CalendarCheck,
    AlertCircle,
    CheckCircle2,
    ChevronRight,
    Clock,
    BedDouble,
    Activity,
    Navigation,
    Sparkles
} from "lucide-react";

const EMERGENCY_PHONE = "+919876543210";

const QUICK_SYMPTOMS = [
    {
        id: "sugar-crisis",
        label: "Sugar <70 or >350 with vomiting",
        target: "emergency",
        advice: "Severe blood sugar highs or lows need rapid IV stabilization and monitoring in our 24x7 Emergency unit."
    },
    {
        id: "chest-breath",
        label: "Chest pain or breathlessness",
        target: "emergency",
        advice: "Please do not wait for an OPD slot. Visit our 24x7 Emergency & ECG triage desk immediately."
    },
    {
        id: "routine-hba1c",
        label: "Routine HbA1c / sugar review",
        target: "opd",
        advice: "Book a Morning or Evening OPD slot with our Diabetologist for structured lab review and prescription updates."
    },
    {
        id: "foot-fever",
        label: "Foot wound with fever or swelling",
        target: "emergency",
        advice: "A foot ulcer accompanied by fever or spreading redness requires urgent clinical evaluation and dressing."
    },
    {
        id: "thyroid-bp",
        label: "Thyroid, BP & medicine refill",
        target: "opd",
        advice: "Schedule a quick OPD consultation for stable blood pressure, thyroid profile review, or dose adjustment."
    },
    {
        id: "dizziness",
        label: "Sudden dizziness or fainting",
        target: "emergency",
        advice: "Sudden fainting or confusion can signal acute hypoglycemia or blood pressure drop—seek Emergency care now."
    },
    {
        id: "diet-screening",
        label: "Diet plan & annual eye/foot check",
        target: "opd",
        advice: "Reserve a planned OPD visit with our Clinical Dietitian and preventive screening specialists."
    }
];

const EMERGENCY_SIGNS = [
    "Blood sugar below 70 mg/dL or above 350 mg/dL with nausea/vomiting",
    "Chest discomfort, tightness, palpitations, or sudden breathlessness",
    "Sudden dizziness, confusion, sweating, or fainting episodes",
    "Infected diabetic foot ulcer with fever, pus, or spreading redness",
    "Very high BP (>180/110 mmHg), severe headache, or acute trauma"
];

const OPD_SIGNS = [
    "Routine diabetes, fasting/PP sugar, and 3-month HbA1c follow-ups",
    "Insulin dose fine-tuning and regular chronic medication refills",
    "Thyroid, PCOS, cholesterol, or stable blood pressure checkups",
    "Annual painless diabetic neuropathy (foot) & retina (eye) screening",
    "Personalized Indian diabetic meal planning & weight counseling"
];

export default function OpdVsEmergencyTriage() {
    const router = useRouter();
    const [selectedSymptom, setSelectedSymptom] = useState(null);

    const handleSymptomToggle = (symptom) => {
        if (selectedSymptom?.id === symptom.id) {
            setSelectedSymptom(null);
        } else {
            setSelectedSymptom(symptom);
        }
    };

    const isEmergencyHighlighted = selectedSymptom?.target === "emergency";
    const isOpdHighlighted = selectedSymptom?.target === "opd";

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">

                {/* Section Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 md:mb-8">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2.5">
                            <Activity size={12} className="text-red-500" />
                            Smart Care Triage Guide
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            OPD vs. Emergency — <span className="text-[#3d3f96]">Where Should I Go?</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
                            Tap a symptom below for instant guidance, or compare when to book an OPD slot vs. walk into Emergency
                        </p>
                    </div>
                </div>

                {/* Interactive Quick-Symptom Selector */}
                <div className="bg-slate-50/90 border border-slate-200/80 rounded-3xl p-4 sm:p-5 mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles size={14} className="text-[#3d3f96]" />
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                            Tap what you are experiencing right now:
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {QUICK_SYMPTOMS.map((item) => {
                            const isSelected = selectedSymptom?.id === item.id;
                            const isEmergencyItem = item.target === "emergency";

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleSymptomToggle(item)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                                        isSelected
                                            ? isEmergencyItem
                                                ? "bg-red-500 border-red-500 text-white shadow-sm"
                                                : "bg-[#3d3f96] border-[#3d3f96] text-white shadow-sm"
                                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70"
                                    }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Dynamic Recommendation Strip */}
                    {selectedSymptom && (
                        <div
                            className={`mt-4 rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isEmergencyHighlighted
                                    ? "bg-red-50 border-red-200 text-red-900"
                                    : "bg-indigo-50 border-indigo-200 text-slate-900"
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                {isEmergencyHighlighted ? (
                                    <ShieldAlert size={20} className="text-red-500 shrink-0 mt-0.5" />
                                ) : (
                                    <Stethoscope size={20} className="text-[#3d3f96] shrink-0 mt-0.5" />
                                )}
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider">
                                        {isEmergencyHighlighted
                                            ? "Recommended: Visit 24x7 Emergency Immediately"
                                            : "Recommended: Book a Scheduled OPD Visit"}
                                    </p>
                                    <p className="text-xs font-medium mt-0.5 opacity-90">
                                        {selectedSymptom.advice}
                                    </p>
                                </div>
                            </div>

                            {isEmergencyHighlighted ? (
                                <a
                                    href={`tel:${EMERGENCY_PHONE}`}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                                >
                                    <Phone size={13} />
                                    Call Emergency
                                </a>
                            ) : (
                                <button
                                    onClick={() => router.push("/clinic/allclinics")}
                                    className="bg-[#3d3f96] hover:bg-red-500 text-white px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 shadow-sm transition-colors cursor-pointer"
                                >
                                    <CalendarCheck size={13} />
                                    Book OPD Now
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Side-by-Side Comparison Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">

                    {/* LEFT: 24x7 Emergency Card */}
                    <div
                        className={`bg-white rounded-3xl sm:rounded-[2.25rem] p-6 sm:p-8 border transition-all duration-300 flex flex-col justify-between ${
                            isEmergencyHighlighted
                                ? "border-red-500 ring-4 ring-red-100 shadow-xl"
                                : "border-red-100 shadow-sm hover:shadow-lg"
                        }`}
                    >
                        <div>
                            {/* Top Badge + Icon */}
                            <div className="flex items-center justify-between gap-3 mb-5">
                                <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                    24x7 Immediate Triage
                                </div>

                                <div className="w-11 h-11 rounded-2xl bg-red-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-200">
                                    <ShieldAlert size={22} />
                                </div>
                            </div>

                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-1.5">
                                Go to <span className="text-red-500">24x7 Emergency</span> If...
                            </h3>
                            <p className="text-xs sm:text-sm font-medium text-slate-500 mb-5">
                                No appointment required • Direct walk-in stabilization, IV care &amp; ECG monitoring
                            </p>

                            {/* Emergency Bullet List */}
                            <div className="space-y-3 mb-7">
                                {EMERGENCY_SIGNS.map((sign, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-start gap-2.5 bg-red-50/50 border border-red-100/80 rounded-2xl p-3"
                                    >
                                        <AlertCircle
                                            size={16}
                                            className="text-red-500 shrink-0 mt-0.5"
                                        />
                                        <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                                            {sign}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Emergency Actions */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                            <a
                                href={`tel:${EMERGENCY_PHONE}`}
                                className="bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-red-200/70 active:scale-95"
                            >
                                <Phone size={15} />
                                Call Emergency Desk
                            </a>

                            <button
                                onClick={() => router.push("/clinic/allclinics?emergency=true")}
                                className="border border-red-200 hover:border-red-400 text-red-600 bg-red-50/50 hover:bg-red-50 py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                            >
                                <Navigation size={14} />
                                Nearest Emergency
                            </button>
                        </div>
                    </div>

                    {/* RIGHT: Scheduled OPD Card */}
                    <div
                        className={`bg-white rounded-3xl sm:rounded-[2.25rem] p-6 sm:p-8 border transition-all duration-300 flex flex-col justify-between ${
                            isOpdHighlighted
                                ? "border-[#3d3f96] ring-4 ring-indigo-100 shadow-xl"
                                : "border-slate-200/80 shadow-sm hover:shadow-lg"
                        }`}
                    >
                        <div>
                            {/* Top Badge + Icon */}
                            <div className="flex items-center justify-between gap-3 mb-5">
                                <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-[#3d3f96] px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                    <Clock size={12} />
                                    Morning &amp; Evening Shifts
                                </div>

                                <div className="w-11 h-11 rounded-2xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-200">
                                    <Stethoscope size={22} />
                                </div>
                            </div>

                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-1.5">
                                Book an <span className="text-[#3d3f96]">OPD Visit</span> For...
                            </h3>
                            <p className="text-xs sm:text-sm font-medium text-slate-500 mb-5">
                                Planned specialist consultations • Short wait times &amp; in-house pathology lab
                            </p>

                            {/* OPD Bullet List */}
                            <div className="space-y-3 mb-7">
                                {OPD_SIGNS.map((sign, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-start gap-2.5 bg-slate-50 border border-slate-100 rounded-2xl p-3"
                                    >
                                        <CheckCircle2
                                            size={16}
                                            className="text-emerald-500 shrink-0 mt-0.5"
                                        />
                                        <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                                            {sign}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* OPD Actions */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                            <button
                                onClick={() => router.push("/clinic/allclinics")}
                                className="bg-[#3d3f96] hover:bg-red-500 text-white py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-100 active:scale-95 cursor-pointer"
                            >
                                <CalendarCheck size={15} />
                                Book OPD Slot
                                <ChevronRight size={14} />
                            </button>

                            <button
                                onClick={() => router.push("/clinic/allclinics?speciality=diagnostics-kidney")}
                                className="border border-slate-200 hover:border-[#3d3f96] text-slate-700 hover:text-[#3d3f96] py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                            >
                                Book Lab / Checkup
                            </button>
                        </div>
                    </div>
                </div>

                {/* IPD Bridge + Responsible Medical Disclaimer */}
                <div className="mt-5 bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white text-[#3d3f96] border border-indigo-100 flex items-center justify-center shrink-0">
                            <BedDouble size={18} />
                        </div>
                        <p className="text-xs font-semibold text-slate-700">
                            <span className="font-black text-[#3d3f96]">Seamless IPD &amp; Day-Care Support:</span>{" "}
                            If our doctor advises observation or overnight stabilization during your OPD or Emergency visit, you can be admitted directly to our IPD beds on-site.
                        </p>
                    </div>

                    <p className="text-[10px] font-medium text-slate-400 shrink-0">
                        *For life-threatening emergencies, seek immediate medical attention.
                    </p>
                </div>
            </div>
        </section>
    );
}