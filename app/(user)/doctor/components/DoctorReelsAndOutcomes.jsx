"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Play,
    X,
    Clock,
    CheckCircle2,
    Star,
    TrendingDown,
    Sparkles,
    ChevronRight,
    Stethoscope,
    MapPin,
    Quote,
    Video
} from "lucide-react";

const REEL_FALLBACK_IMG =
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600&auto=format&fit=crop";

const DOCTOR_REELS = [
    {
        id: "reel-1",
        title: "Can Diabetics Eat Fruits Every Day?",
        category: "Diet & Sugar",
        duration: "0:54",
        doctorName: "Dr. Arvind Mehta",
        doctorRole: "MD • Senior Diabetologist",
        thumbnail:
            "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600&auto=format&fit=crop",
        videoUrl: null, // Add your .mp4 URL here when ready
        takeaways: [
            "Choose whole low-GI fruits like guava, apple, and papaya over fruit juices.",
            "Pair fruit with a handful of nuts to slow down post-meal glucose spikes.",
            "Best consumed mid-morning rather than right after a heavy meal."
        ],
        specialitySlug: "diabetes-care"
    },
    {
        id: "reel-2",
        title: "3 Early Signs of Diabetic Foot You Must Not Ignore",
        category: "Foot Care",
        duration: "1:08",
        doctorName: "Dr. Sneha Nair",
        doctorRole: "Podiatry & Nerve Specialist",
        thumbnail:
            "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop",
        videoUrl: null,
        takeaways: [
            "Watch for pins-and-needles tingling, numbness, or burning at night.",
            "Never walk barefoot indoors if you have long-standing diabetes.",
            "Get a painless annual neuropathy & foot Doppler check."
        ],
        specialitySlug: "foot-neuropathy"
    },
    {
        id: "reel-3",
        title: "Fasting Sugar vs. HbA1c: Which Matters More?",
        category: "Lab Guide",
        duration: "0:48",
        doctorName: "Dr. Rohan Kulkarni",
        doctorRole: "DM • Endocrinologist",
        thumbnail:
            "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop",
        videoUrl: null,
        takeaways: [
            "Fasting sugar shows only a single morning snapshot.",
            "HbA1c reflects your average blood sugar over the past 3 months.",
            "No fasting is required for an HbA1c blood test."
        ],
        specialitySlug: "diagnostics-kidney"
    },
    {
        id: "reel-4",
        title: "The 15-Minute Post-Meal Walk Habit",
        category: "Lifestyle",
        duration: "0:59",
        doctorName: "Dr. Kavita Deshmukh",
        doctorRole: "Clinical Nutrition & Metabolic Care",
        thumbnail:
            "https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=600&auto=format&fit=crop",
        videoUrl: null,
        takeaways: [
            "A light 15-minute walk 20 minutes after dinner helps muscles absorb glucose.",
            "Reduces post-dinner sugar spikes naturally without intense workouts.",
            "Consistency matters more than speed—aim for 5 days a week."
        ],
        specialitySlug: "diet-nutrition"
    },
    {
        id: "reel-5",
        title: "Why Annual Retina Screening Saves Vision",
        category: "Eye Care",
        duration: "1:02",
        doctorName: "Dr. Vikram Joshi",
        doctorRole: "MS • Retina Specialist",
        thumbnail:
            "https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=600&auto=format&fit=crop",
        videoUrl: null,
        takeaways: [
            "Diabetic retinopathy often has zero early symptoms before vision blurs.",
            "A 10-minute dilated fundus check once a year protects eyesight.",
            "Controlling BP alongside blood sugar cuts retinal risk significantly."
        ],
        specialitySlug: "eye-screening"
    }
];

const PATIENT_OUTCOMES = [
    {
        id: "outcome-1",
        patientName: "Rajesh Kulkarni",
        age: 52,
        city: "Pune",
        condition: "Type 2 Diabetes Care",
        metricLabel: "HbA1c Reduced",
        metricResult: "9.4% → 6.5%",
        timeframe: "In 4 Months",
        quote:
            "Instead of just increasing tablets, the doctor adjusted my meal timings and follow-ups. My energy levels are back and my morning sugar stays steady.",
        doctorVisited: "Supervised Diabetes Plan",
        rating: 5
    },
    {
        id: "outcome-2",
        patientName: "Sunita Sharma",
        age: 46,
        city: "Bengaluru",
        condition: "Thyroid & Metabolic Health",
        metricLabel: "Energy & Weight",
        metricResult: "TSH Normalized",
        timeframe: "In 12 Weeks",
        quote:
            "Everything from blood sample collection to specialist review happened smoothly at one clinic. Having a dietitian alongside the endocrinologist made all the difference.",
        doctorVisited: "Endocrinology + Diet Clinic",
        rating: 5
    },
    {
        id: "outcome-3",
        patientName: "Mohammed Irfan",
        age: 58,
        city: "Hyderabad",
        condition: "Diabetic Foot & Nerve Care",
        metricLabel: "Mobility Recovery",
        metricResult: "Pain-Free Walk",
        timeframe: "In 6 Weeks",
        quote:
            "I had persistent numbness and a slow-healing heel sore. Early Doppler screening and proper offloading care helped me recover without complications.",
        doctorVisited: "Foot & Neuropathy Unit",
        rating: 5
    }
];

export default function DoctorReelsAndOutcomes() {
    const router = useRouter();
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeReel, setActiveReel] = useState(null);

    const categories = ["All", "Diet & Sugar", "Foot Care", "Lab Guide", "Lifestyle", "Eye Care"];

    const filteredReels =
        activeCategory === "All"
            ? DOCTOR_REELS
            : DOCTOR_REELS.filter((r) => r.category === activeCategory);

    // Close modal on Escape key
    useEffect(() => {
        if (!activeReel) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setActiveReel(null);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeReel]);

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-12 md:space-y-16">

                {/* ================= PART 1: DOCTOR VIDEO TIPS / REELS ================= */}
                <div>
                    {/* Header */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 md:mb-8">
                        <div>
                            <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-100 text-red-600 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2.5">
                                <Video size={12} />
                                60-Second Doctor Reels
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                Health Myths vs. <span className="text-[#3d3f96]">Doctor Facts</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
                                Bite-sized clinical guidance from our specialists to help you manage diabetes & daily health
                            </p>
                        </div>

                        {/* Category Filter Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                                        activeCategory === cat
                                            ? "bg-[#3d3f96] text-white shadow-sm"
                                            : "bg-white border border-slate-200 text-slate-600 hover:border-[#3d3f96] hover:text-[#3d3f96]"
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Vertical Reels Horizontal Scroll */}
                    <div className="flex overflow-x-auto gap-4 sm:gap-5 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {filteredReels.map((reel) => (
                            <div
                                key={reel.id}
                                onClick={() => setActiveReel(reel)}
                                className="snap-start flex-shrink-0 w-[220px] sm:w-[250px] aspect-[9/15] rounded-3xl overflow-hidden relative group cursor-pointer bg-slate-900 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                {/* Thumbnail */}
                                <img
                                    src={reel.thumbnail}
                                    alt={reel.title}
                                    onError={(e) => {
                                        e.target.src = REEL_FALLBACK_IMG;
                                    }}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                                />

                                {/* Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/30" />

                                {/* Top Badges */}
                                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                                    <span className="bg-white/95 backdrop-blur-md text-[#3d3f96] px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm">
                                        {reel.category}
                                    </span>
                                    <span className="bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border border-white/10">
                                        <Clock size={10} className="text-red-400" />
                                        {reel.duration}
                                    </span>
                                </div>

                                {/* Center Play Button */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-14 h-14 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:bg-red-500 group-hover:border-red-400 group-hover:scale-110 transition-all duration-300 shadow-lg">
                                        <Play size={22} className="text-white fill-white ml-0.5" />
                                    </div>
                                </div>

                                {/* Bottom Info */}
                                <div className="absolute bottom-4 left-4 right-4 text-white">
                                    <h3 className="text-sm sm:text-base font-black leading-snug line-clamp-2 mb-2 group-hover:text-amber-300 transition-colors">
                                        {reel.title}
                                    </h3>
                                    <div className="pt-2 border-t border-white/15">
                                        <p className="text-xs font-bold text-white truncate">
                                            {reel.doctorName}
                                        </p>
                                        <p className="text-[10px] font-medium text-slate-300 truncate">
                                            {reel.doctorRole}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ================= PART 2: PATIENT OUTCOMES ================= */}
                <div>
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 md:mb-8">
                        <div>
                            <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2.5">
                                <Sparkles size={12} />
                                Real Patient Journeys
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                Measurable <span className="text-[#3d3f96]">Health Outcomes</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
                                How personalized clinic care helped patients regain blood sugar control and daily confidence
                            </p>
                        </div>

                        <button
                            onClick={() => router.push("/clinic/allclinics")}
                            className="text-red-500 hover:text-red-600 font-bold text-xs flex items-center gap-1 hover:underline uppercase tracking-wider cursor-pointer self-start sm:self-auto"
                        >
                            Find Your Clinic <ChevronRight size={14} />
                        </button>
                    </div>

                    {/* Outcomes Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                        {PATIENT_OUTCOMES.map((story) => (
                            <div
                                key={story.id}
                                className="bg-white rounded-3xl sm:rounded-[2rem] p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
                            >
                                <div>
                                    {/* Top Outcome Highlight Pill */}
                                    <div className="flex items-center justify-between gap-2 mb-4">
                                        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/80 text-emerald-700 px-3 py-1.5 rounded-xl">
                                            <TrendingDown size={15} className="text-emerald-600 shrink-0" />
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider block leading-none text-emerald-600">
                                                    {story.metricLabel}
                                                </span>
                                                <span className="text-xs font-black leading-tight">
                                                    {story.metricResult}
                                                </span>
                                            </div>
                                        </div>

                                        <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">
                                            {story.timeframe}
                                        </span>
                                    </div>

                                    {/* Stars + Verified */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-0.5 text-amber-400">
                                            {[...Array(story.rating)].map((_, idx) => (
                                                <Star key={idx} size={13} fill="currentColor" />
                                            ))}
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3d3f96]">
                                            <CheckCircle2 size={12} className="text-emerald-500" />
                                            Verified Visit
                                        </span>
                                    </div>

                                    {/* Quote */}
                                    <div className="relative mb-5">
                                        <Quote
                                            size={20}
                                            className="text-indigo-100 mb-1"
                                        />
                                        <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                                            &ldquo;{story.quote}&rdquo;
                                        </p>
                                    </div>
                                </div>

                                {/* Patient Footer */}
                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">
                                            {story.patientName},{" "}
                                            <span className="text-slate-400 font-bold text-xs">
                                                {story.age} yrs
                                            </span>
                                        </p>
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            {story.condition} • {story.city}
                                        </p>
                                    </div>

                                    <span className="text-[10px] font-bold text-[#3d3f96] bg-indigo-50 px-2.5 py-1 rounded-lg text-right">
                                        {story.doctorVisited}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-[11px] text-slate-400 font-medium mt-4 text-center sm:text-left">
                        *Patient outcomes are illustrative of guided care programs; individual clinical results vary based on adherence and medical history.
                    </p>
                </div>
            </div>

            {/* ================= REEL PLAYER MODAL ================= */}
            {activeReel && (
                <div
                    onClick={() => setActiveReel(null)}
                    className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 sm:grid-cols-12 relative"
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setActiveReel(null)}
                            aria-label="Close video modal"
                            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-slate-900/70 hover:bg-red-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        {/* Left Video / Poster Area */}
                        <div className="sm:col-span-5 bg-slate-900 relative min-h-[260px] sm:min-h-[380px] flex items-center justify-center">
                            {activeReel.videoUrl ? (
                                <video
                                    src={activeReel.videoUrl}
                                    controls
                                    autoPlay
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <>
                                    <img
                                        src={activeReel.thumbnail}
                                        alt={activeReel.title}
                                        onError={(e) => {
                                            e.target.src = REEL_FALLBACK_IMG;
                                        }}
                                        className="w-full h-full object-cover opacity-65"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
                                        <div className="w-14 h-14 rounded-full bg-red-500 flex items-center justify-center shadow-lg mb-3">
                                            <Play size={22} className="fill-white ml-0.5" />
                                        </div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
                                            Doctor Tip Summary • {activeReel.duration}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right Doctor Takeaways & CTA */}
                        <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                            <div>
                                <span className="inline-block bg-indigo-50 text-[#3d3f96] text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg mb-2">
                                    {activeReel.category}
                                </span>

                                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug mb-2">
                                    {activeReel.title}
                                </h3>

                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-5 pb-4 border-b border-slate-100">
                                    <Stethoscope size={14} className="text-red-500" />
                                    <span>
                                        {activeReel.doctorName} — {activeReel.doctorRole}
                                    </span>
                                </div>

                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-3">
                                    Key Clinical Takeaways
                                </p>
                                <div className="space-y-2.5 mb-6">
                                    {activeReel.takeaways.map((point, idx) => (
                                        <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                                            <CheckCircle2
                                                size={16}
                                                className="text-emerald-500 shrink-0 mt-0.5"
                                            />
                                            <span>{point}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    const slug = activeReel.specialitySlug;
                                    setActiveReel(null);
                                    router.push(`/clinic/allclinics?speciality=${encodeURIComponent(slug)}`);
                                }}
                                className="w-full bg-[#3d3f96] hover:bg-red-500 text-white py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md active:scale-95 cursor-pointer"
                            >
                                <MapPin size={15} />
                                Consult a Specialist Near You
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}