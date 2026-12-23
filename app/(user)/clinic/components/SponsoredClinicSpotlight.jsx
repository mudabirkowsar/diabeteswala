"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Award,
    Sparkles,
    CheckCircle2,
    Star,
    MapPin,
    Clock,
    Phone,
    ShieldAlert,
    Stethoscope,
    BedDouble,
    FlaskConical,
    Navigation,
    ChevronRight,
    CalendarCheck
} from "lucide-react";

// --- MEDIA HELPER (Matches ClinicShowcase) ---
const BASE_SERVER_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";

const getMediaUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }
    const cleanPath = path.startsWith("/") ? path.substring(1) : path;
    return `${BASE_SERVER_URL}/${cleanPath}`;
};

const CLINIC_PLACEHOLDER =
    "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop";

// Default fallback clinic data (Replace or pass `clinic` prop from your backend API)
const DEFAULT_SPONSORED_CLINIC = {
    _id: "diabeteswala-featured-clinic-1",
    clinicName: "DiabetesWala Centre of Excellence & Multi-Speciality Clinic",
    tagline: "Complete Diabetes, Endocrine, Foot Care, IPD & 24x7 Emergency Hub",
    doctorIncharge: "Arvind Mehta (MD, Diabetologist)",
    address: "Plot 14, Health Plaza, Near Metro Station",
    city: "Mumbai",
    state: "Maharashtra",
    rating: 4.9,
    reviewsCount: "480+ Verified Reviews",
    isVerified: true,
    is24x7: true,
    isEmergency: true,
    hasIpd: true,
    hasOpd: true,
    hasLab: true,
    timings: "Open 24x7 • OPD: 09:00 AM - 09:00 PM",
    distanceText: "Featured Partner",
    phoneNumber: "+919876543210",
    image:
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop",
    sponsoredPerks: [
        "Priority DiabetesWala OPD Check-In",
        "Same-Day HbA1c & Neuropathy Reports",
        "Cashless TPA & IPD Bed Assistance"
    ]
};

export default function SponsoredClinicSpotlight({ clinic: propClinic }) {
    const router = useRouter();
    const clinic = propClinic || DEFAULT_SPONSORED_CLINIC;

    const clinicImage =
        getMediaUrl(clinic.image || clinic.posterimage) || CLINIC_PLACEHOLDER;

    const fullAddress =
        [clinic.address, clinic.city, clinic.state].filter(Boolean).join(", ") ||
        "Address not specified";

    const perks = clinic.sponsoredPerks || [
        "Priority OPD Slot Confirmation",
        "Certified In-House Diagnostics",
        "Dedicated Patient Care Desk"
    ];

    const handleViewClinic = () => {
        if (!clinic._id) return;
        router.push(`/clinic/clinicdetail/${clinic._id}`);
    };

    const handleCallClinic = (e) => {
        e.stopPropagation();
        if (clinic.phoneNumber) {
            window.open(`tel:${clinic.phoneNumber}`, "_self");
        }
    };

    const handleGetDirections = (e) => {
        e.stopPropagation();
        const mapsQuery = encodeURIComponent(
            `${clinic.clinicName}, ${fullAddress}`
        );
        window.open(
            `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
            "_blank",
            "noopener,noreferrer"
        );
    };

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">

                {/* Top Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 md:mb-7">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2">
                            <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                            Sponsored by DiabetesWala
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Featured <span className="text-[#3d3f96]">Partner Clinic</span>
                        </h2>
                    </div>

                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        Promoted Spotlight
                    </span>
                </div>

                {/* Single Flagship Sponsored Clinic Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    onClick={handleViewClinic}
                    className="group relative bg-white rounded-3xl sm:rounded-[2.5rem] border-2 border-indigo-100 hover:border-[#3d3f96]/40 shadow-xl shadow-indigo-950/5 hover:shadow-2xl transition-all duration-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer"
                >
                    {/* LEFT: Clinic Visual Frame (5 Cols) */}
                    <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[320px] lg:min-h-full bg-slate-100 overflow-hidden">
                        <img
                            src={clinicImage}
                            alt={clinic.clinicName}
                            onError={(e) => {
                                e.target.src = CLINIC_PLACEHOLDER;
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />

                        {/* Dark Bottom Readability Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-black/25" />

                        {/* Top Left: Sponsored by DiabetesWala Seal */}
                        <div className="absolute top-4 left-4 bg-gradient-to-r from-[#3d3f96] to-[#2c2e75] text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-lg border border-white/20">
                            <Award size={14} className="text-amber-300" />
                            <span className="text-[10px] font-black uppercase tracking-wider">
                                DiabetesWala Sponsored
                            </span>
                        </div>

                        {/* Top Right: Verified Seal */}
                        {clinic.isVerified && (
                            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm">
                                <CheckCircle2 size={13} className="text-emerald-500" />
                                <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                                    Verified
                                </span>
                            </div>
                        )}

                        {/* Bottom Image Overlay: Rating + Distance/24x7 */}
                        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                            <div className="bg-black/60 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-white">
                                <Star size={13} className="text-amber-400 fill-amber-400" />
                                <span className="text-xs font-black">
                                    {clinic.rating || 4.9}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-300">
                                    ({clinic.reviewsCount || "Verified"})
                                </span>
                            </div>

                            {clinic.distanceText && (
                                <div className="bg-red-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
                                    <Navigation size={11} className="fill-white" />
                                    {clinic.distanceText}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Detailed Info & Instant Actions (7 Cols) */}
                    <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                        <div>
                            {/* Care Capability Pills (OPD / IPD / Emergency / Lab) */}
                            <div className="flex flex-wrap items-center gap-2 mb-3.5">
                                {clinic.hasOpd !== false && (
                                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                        <Stethoscope size={12} /> OPD
                                    </span>
                                )}
                                {clinic.hasIpd !== false && (
                                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                        <BedDouble size={12} /> IPD &amp; Beds
                                    </span>
                                )}
                                {clinic.isEmergency && (
                                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 border border-red-200 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                        <ShieldAlert size={12} /> 24x7 Emergency
                                    </span>
                                )}
                                {clinic.hasLab !== false && (
                                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                        <FlaskConical size={12} /> In-House Lab
                                    </span>
                                )}
                            </div>

                            {/* Clinic Title & Tagline */}
                            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-tight group-hover:text-[#3d3f96] transition-colors">
                                {clinic.clinicName}
                            </h3>

                            {clinic.tagline && (
                                <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                                    {clinic.tagline}
                                </p>
                            )}

                            {/* Doctor Incharge */}
                            {clinic.doctorIncharge && (
                                <p className="text-xs font-extrabold text-[#3d3f96] mt-3">
                                    Lead Specialist: Dr. {clinic.doctorIncharge}
                                </p>
                            )}

                            {/* Address + Timings */}
                            <div className="mt-4 space-y-2">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-2 text-slate-600">
                                        <MapPin
                                            size={16}
                                            className="text-red-500 shrink-0 mt-0.5"
                                        />
                                        <p className="text-xs sm:text-sm font-bold leading-snug">
                                            {fullAddress}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleGetDirections}
                                        className="text-[11px] font-black text-[#3d3f96] hover:text-red-500 underline shrink-0 cursor-pointer"
                                    >
                                        Directions
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 text-slate-600">
                                    <Clock size={15} className="text-slate-400 shrink-0" />
                                    <span className="text-xs font-bold">
                                        {clinic.timings ||
                                            (clinic.is24x7
                                                ? "Open 24x7 All Days"
                                                : "09:00 AM - 08:30 PM")}
                                    </span>
                                </div>
                            </div>

                            {/* Sponsored Benefits Box */}
                            <div className="mt-5 bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4">
                                <p className="text-[10px] font-black uppercase tracking-widest text-[#3d3f96] mb-2">
                                    DiabetesWala Partner Highlights
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {perks.map((perk, idx) => (
                                        <div
                                            key={idx}
                                            className="inline-flex items-center gap-1.5 bg-white border border-indigo-100/80 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700"
                                        >
                                            <CheckCircle2
                                                size={13}
                                                className="text-emerald-500 shrink-0"
                                            />
                                            <span>{perk}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Action Row */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewClinic();
                                }}
                                className="flex-1 bg-[#3d3f96] hover:bg-red-500 text-white py-3.5 px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-100 active:scale-95 cursor-pointer"
                            >
                                <CalendarCheck size={15} />
                                Book Priority Visit
                                <ChevronRight size={15} />
                            </button>

                            <button
                                type="button"
                                onClick={handleCallClinic}
                                disabled={!clinic.phoneNumber}
                                className="sm:w-44 border border-slate-200 hover:border-red-300 text-slate-700 hover:text-red-500 disabled:opacity-50 py-3.5 px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                            >
                                <Phone size={14} />
                                Call Clinic
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}