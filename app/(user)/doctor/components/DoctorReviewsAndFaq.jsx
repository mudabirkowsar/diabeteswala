"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Star,
    ShieldCheck,
    CheckCircle2,
    Quote,
    Video,
    MapPin,
    Home,
    ChevronDown,
    HelpCircle,
    PhoneCall,
    ArrowRight,
    Loader2,
    Sparkles
} from "lucide-react";

const PATIENT_REVIEWS = [
    {
        id: "rev-1",
        patientName: "Anil Deshpande",
        city: "Pune",
        mode: "Video Consult",
        praiseTag: "On-Time Video Call",
        speciality: "Diabetologist",
        rating: 5,
        quote:
            "Shared my 3-month HbA1c report before the call. The doctor explained every medicine clearly without rushing and updated my morning dose. Received the digital Rx immediately.",
        modeBadgeClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        modeIcon: Video
    },
    {
        id: "rev-2",
        patientName: "Meenakshi Iyer",
        city: "Bengaluru",
        mode: "Clinic Visit",
        praiseTag: "Zero Wait Time",
        speciality: "Podiatrist & Foot Care",
        rating: 5,
        quote:
            "Booked an in-clinic slot using GPS distance. Walked in at 5:15 PM and saw the specialist right on schedule. Very hygienic clinic and thorough foot neuropathy check.",
        modeBadgeClass: "bg-red-50 text-red-600 border-red-100",
        modeIcon: MapPin
    },
    {
        id: "rev-3",
        patientName: "Harpreet Singh",
        city: "Mohali",
        mode: "Home Visit",
        praiseTag: "Gentle Senior Care",
        speciality: "General Physician",
        rating: 5,
        quote:
            "Booked a Home Visit for my 76-year-old father who has difficulty travelling. The doctor arrived on time, checked vitals patiently, and guided our family on daily care.",
        modeBadgeClass: "bg-amber-50 text-amber-700 border-amber-200/70",
        modeIcon: Home
    },
    {
        id: "rev-4",
        patientName: "Priya Nair",
        city: "Kochi",
        mode: "Video Consult",
        praiseTag: "Practical Diet Plan",
        speciality: "Clinical Dietitian",
        rating: 5,
        quote:
            "Loved how practical the meal suggestions were—focused on normal home-cooked South Indian food rather than expensive supplements. My post-meal sugar spikes dropped within 2 weeks.",
        modeBadgeClass: "bg-indigo-50 text-[#3d3f96] border-indigo-100",
        modeIcon: Video
    },
    {
        id: "rev-5",
        patientName: "Sandeep Verma",
        city: "New Delhi",
        mode: "Clinic Visit",
        praiseTag: "Clear Explanation",
        speciality: "Endocrinologist",
        rating: 5,
        quote:
            "Verified doctor credentials gave me confidence. Both my thyroid and fasting glucose history were reviewed in detail, and the clinic had an in-house lab for quick blood work.",
        modeBadgeClass: "bg-red-50 text-red-600 border-red-100",
        modeIcon: MapPin
    },
    {
        id: "rev-6",
        patientName: "Farida Begum",
        city: "Hyderabad",
        mode: "Home Visit",
        praiseTag: "Thorough Follow-Up",
        speciality: "Diabetologist",
        rating: 5,
        quote:
            "Post-hospital discharge follow-up at home saved us so much travel stress. The physician reviewed every tablet and gave clear warning signs to monitor.",
        modeBadgeClass: "bg-amber-50 text-amber-700 border-amber-200/70",
        modeIcon: Home
    }
];

const DOCTOR_FAQS = [
    {
        id: "faq-1",
        question: "Is a digital prescription from a Video Consultation valid at pharmacies?",
        answer:
            "Yes. Every video consultation is conducted by an NMC/State Medical Council registered doctor, and your signed digital prescription is valid at all retail pharmacies, online medicine stores, and diagnostic labs."
    },
    {
        id: "faq-2",
        question: "Can I share my old blood test or HbA1c reports before the consultation?",
        answer:
            "Yes. You can keep your recent HbA1c, fasting/PP sugar logs, thyroid reports, and current medicine list ready to share during booking or directly on the consultation screen so the doctor can review them efficiently."
    },
    {
        id: "faq-3",
        question: "How does a Doctor Home Visit work and who is it best for?",
        answer:
            "Doctor Home Visits are ideal for senior citizens, bedridden patients, post-surgery recovery, or anyone preferring bedside evaluation at home. Choose a Home Visit–enabled doctor near your GPS location and confirm your preferred time window."
    },
    {
        id: "faq-4",
        question: "What happens if I need to reschedule my appointment?",
        answer:
            "You can easily reschedule or update your slot ahead of your scheduled appointment time from your booking details, or contact our support desk for immediate assistance."
    },
    {
        id: "faq-5",
        question: "How do you verify the doctors listed on this platform?",
        answer:
            "Before listing any independent doctor, our clinical compliance team verifies their medical degree certificates, active Medical Council registration number, and practice credentials."
    }
];

function DoctorReviewsAndFaq() {
    const router = useRouter();
    const [selectedMode, setSelectedMode] = useState("All");
    const [openFaqId, setOpenFaqId] = useState(DOCTOR_FAQS[0].id);

    // Callback Strip States
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submittedPhone, setSubmittedPhone] = useState("");

    const visibleReviews = useMemo(() => {
        if (selectedMode === "All") return PATIENT_REVIEWS.slice(0, 3);
        return PATIENT_REVIEWS.filter((r) => r.mode === selectedMode);
    }, [selectedMode]);

    const handleToggleFaq = (id) => {
        setOpenFaqId((prev) => (prev === id ? null : id));
    };

    const handleCallbackSubmit = async (e) => {
        e.preventDefault();
        if (!/^[6-9]\d{9}$/.test(phone)) {
            setError("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            // TODO: Connect your doctor-help callback API here, e.g.:
            // await UserAPI.requestDoctorCallback({ phoneNumber: phone });
            await new Promise((res) => setTimeout(res, 650));
            setSubmittedPhone(phone);
            setPhone("");
        } catch (err) {
            console.error("Doctor callback failed:", err);
            setError("Unable to submit right now. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-white via-slate-50/70 to-white relative overflow-hidden select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">

                {/* ================= PART 1: VERIFIED PATIENT REVIEWS ================= */}
                <div>
                    {/* Header + Overall Score */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8 pb-5 border-b border-slate-200/60">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-1.5">
                                <ShieldCheck size={15} className="text-red-500" />
                                Verified Patient Feedback
                            </div>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                Trusted by Thousands of{" "}
                                <span className="text-[#3d3f96]">Patients</span>
                            </h2>
                            <p className="text-slate-500 text-xs sm:text-base font-normal mt-1.5 max-w-2xl">
                                Real experiences across Video Consults, In-Clinic Visits, and Doctor Home Visits.
                            </p>
                        </div>

                        {/* Overall Rating Pill + Mode Filter */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200/70 px-3.5 py-2 rounded-xl">
                                <div className="flex items-center gap-0.5 text-amber-500">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={13} fill="currentColor" />
                                    ))}
                                </div>
                                <span className="text-xs font-black text-slate-900">4.9 / 5.0</span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                    (2,400+ Reviews)
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {["All", "Video Consult", "Clinic Visit", "Home Visit"].map((mode) => {
                            const isActive = selectedMode === mode;
                            return (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setSelectedMode(mode)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${isActive
                                            ? "bg-[#3d3f96] text-white shadow-sm"
                                            : "bg-white border border-slate-200 text-slate-600 hover:border-[#3d3f96] hover:text-[#3d3f96]"
                                        }`}
                                >
                                    {mode === "All" ? "All Consultations" : mode}
                                </button>
                            );
                        })}
                    </div>

                    {/* Review Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {visibleReviews.map((review) => {
                            const ModeIcon = review.modeIcon;
                            return (
                                <article
                                    key={review.id}
                                    className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Top Badges */}
                                        <div className="flex items-center justify-between gap-2 mb-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider ${review.modeBadgeClass}`}
                                            >
                                                <ModeIcon size={11} />
                                                {review.mode}
                                            </span>

                                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                                                {review.praiseTag}
                                            </span>
                                        </div>

                                        {/* Stars + Verified */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-0.5 text-amber-400">
                                                {[...Array(review.rating)].map((_, idx) => (
                                                    <Star key={idx} size={13} fill="currentColor" />
                                                ))}
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3d3f96]">
                                                <CheckCircle2 size={12} className="text-emerald-500" />
                                                Verified Patient
                                            </span>
                                        </div>

                                        {/* Quote */}
                                        <Quote size={20} className="text-indigo-100 mb-1" />
                                        <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed mb-5">
                                            &ldquo;{review.quote}&rdquo;
                                        </p>
                                    </div>

                                    {/* Footer */}
                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-extrabold text-slate-900">
                                                {review.patientName}
                                            </p>
                                            <p className="text-[11px] font-medium text-slate-500">
                                                {review.city}
                                            </p>
                                        </div>

                                        <span className="text-[10px] font-bold text-[#3d3f96] bg-indigo-50 px-2.5 py-1 rounded-lg">
                                            {review.speciality}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>

                {/* ================= PART 2: DOCTOR CONSULTATION FAQS ================= */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                    {/* Left Intro Box */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                            <HelpCircle size={12} className="text-red-500" />
                            Common Questions
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Doctor Booking{" "}
                            <span className="text-[#3d3f96]">FAQs</span>
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
                            Everything you need to know about digital prescriptions, report sharing, home visits, and specialist verification.
                        </p>

                        <button
                            type="button"
                            onClick={() => router.push("/doctor/seealldoctors")}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3d3f96] hover:text-red-500 transition-colors cursor-pointer"
                        >
                            <span>Browse Specialist Directory</span>
                            <ArrowRight size={14} />
                        </button>
                    </div>

                    {/* Right Accordion */}
                    <div className="lg:col-span-8 space-y-3">
                        {DOCTOR_FAQS.map((faq) => {
                            const isOpen = openFaqId === faq.id;
                            return (
                                <div
                                    key={faq.id}
                                    className={`bg-white rounded-2xl border transition-colors duration-200 overflow-hidden ${isOpen
                                            ? "border-[#3d3f96]/40 shadow-md shadow-indigo-950/5"
                                            : "border-slate-200/80 shadow-sm hover:border-slate-300"
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleToggleFaq(faq.id)}
                                        aria-expanded={isOpen}
                                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                                    >
                                        <span
                                            className={`text-xs sm:text-sm font-extrabold leading-snug ${isOpen ? "text-[#3d3f96]" : "text-slate-900"
                                                }`}
                                        >
                                            {faq.question}
                                        </span>
                                        <ChevronDown
                                            size={18}
                                            className={`shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180 text-[#3d3f96]" : ""
                                                }`}
                                        />
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.22, ease: "easeOut" }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 pb-4 pt-1 text-xs sm:text-sm font-medium text-slate-600 leading-relaxed border-t border-slate-100">
                                                    {faq.answer}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ================= PART 3: NEED HELP PICKING A SPECIALIST STRIP ================= */}
                <div className="relative bg-gradient-to-r from-[#3d3f96] via-[#323482] to-[#232561] rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 text-white shadow-xl shadow-indigo-950/15 overflow-hidden">
                    {/* Ambient Glow */}
                    <div className="absolute -right-16 -top-16 w-56 h-56 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="max-w-xl">
                            <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/15 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3">
                                <PhoneCall size={12} className="text-red-400" />
                                Free Doctor Match Assistance
                            </div>
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-snug">
                                Not Sure Which Specialist to Consult?
                            </h3>
                            <p className="text-xs sm:text-sm text-indigo-100 font-medium mt-1.5">
                                Share your 10-digit mobile number and our care desk will call you back in 2 minutes to help book the right specialist.
                            </p>
                        </div>

                        <div className="w-full lg:w-[440px] shrink-0">
                            {submittedPhone ? (
                                <div className="bg-white/15 backdrop-blur-md border border-emerald-300/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2
                                            size={22}
                                            className="text-emerald-400 shrink-0 mt-0.5"
                                        />
                                        <div>
                                            <p className="text-sm font-black text-white">
                                                Callback Requested!
                                            </p>
                                            <p className="text-xs text-indigo-100 mt-0.5">
                                                Our care desk will call{" "}
                                                <span className="font-bold text-white">
                                                    +91 {submittedPhone}
                                                </span>{" "}
                                                shortly.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSubmittedPhone("")}
                                        className="text-[11px] font-bold underline text-indigo-200 hover:text-white shrink-0 cursor-pointer"
                                    >
                                        Change
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleCallbackSubmit} noValidate>
                                    <div className="bg-white p-1.5 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-lg">
                                        <div className="flex items-center flex-1 px-3 py-2 sm:py-0">
                                            <span className="text-xs font-black text-slate-500 pr-2.5 border-r border-slate-200 select-none">
                                                +91
                                            </span>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                value={phone}
                                                onChange={(e) => {
                                                    setPhone(
                                                        e.target.value.replace(/\D/g, "").slice(0, 10)
                                                    );
                                                    if (error) setError("");
                                                }}
                                                placeholder="Enter 10-digit mobile number"
                                                className="w-full pl-3 pr-2 py-2 text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="bg-red-500 hover:bg-red-600 disabled:opacity-70 text-white px-5 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0 active:scale-95 cursor-pointer"
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 size={15} className="animate-spin" />
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    Request Callback
                                                    <ArrowRight size={15} />
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {error && (
                                        <p className="text-[11px] font-bold text-amber-300 mt-2 pl-2">
                                            {error}
                                        </p>
                                    )}
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default DoctorReviewsAndFaq;