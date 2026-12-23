"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    Users,
    Building2,
    FlaskConical,
    Star,
    ShieldCheck,
    Award,
    BadgeCheck,
    ClipboardCheck,
    CreditCard,
    HeartPulse,
    PhoneCall,
    CheckCircle2,
    Loader2,
    Sparkles,
    ArrowRight
} from "lucide-react";

const STATS_DATA = [
    {
        id: "patients",
        label: "Patients Treated",
        value: 50000,
        suffix: "+",
        decimals: 0,
        icon: Users,
        iconBg: "bg-indigo-50 text-[#3d3f96]"
    },
    {
        id: "clinics",
        label: "Certified Clinics",
        value: 25,
        suffix: "+",
        decimals: 0,
        icon: Building2,
        iconBg: "bg-red-50 text-red-500"
    },
    {
        id: "tests",
        label: "Screenings & Lab Tests",
        value: 120000,
        suffix: "+",
        decimals: 0,
        icon: FlaskConical,
        iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
        id: "rating",
        label: "Avg. Patient Rating",
        value: 4.9,
        suffix: "/5",
        decimals: 1,
        icon: Star,
        iconBg: "bg-amber-50 text-amber-500"
    }
];

// Customize with your exact clinic certifications, insurance TPAs, or corporate partners
const ACCREDITATIONS_MARQUEE = [
    { title: "NABH Quality Standards", subtitle: "Clinical Safety", icon: ShieldCheck },
    { title: "NABL Certified Labs", subtitle: "Accurate Diagnostics", icon: FlaskConical },
    { title: "ISO 9001:2015", subtitle: "Process Certified", icon: Award },
    { title: "Cashless TPA Support", subtitle: "Major Insurances", icon: CreditCard },
    { title: "Digital Reports", subtitle: "WhatsApp & Portal", icon: ClipboardCheck },
    { title: "Verified Specialists", subtitle: "MD & DM Doctors", icon: BadgeCheck },
    { title: "24x7 Care Helpline", subtitle: "Emergency Ready", icon: HeartPulse }
];

function AnimatedStatCard({ stat, startAnimation }) {
    const [displayValue, setDisplayValue] = useState(0);
    const IconComponent = stat.icon;

    useEffect(() => {
        if (!startAnimation) return;

        let animationFrameId;
        const duration = 1400; // ms
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Smooth ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const currentVal = stat.value * eased;

            setDisplayValue(currentVal);

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setDisplayValue(stat.value);
            }
        };

        animationFrameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrameId);
    }, [startAnimation, stat.value]);

    const formattedNumber =
        stat.decimals > 0
            ? displayValue.toFixed(stat.decimals)
            : Math.round(displayValue).toLocaleString("en-IN");

    return (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex items-center gap-4">
            <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 ${stat.iconBg}`}
            >
                <IconComponent size={24} />
            </div>

            <div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
                    {formattedNumber}
                    <span className="text-red-500">{stat.suffix}</span>
                </div>
                <p className="text-xs font-bold text-slate-500 mt-1.5 uppercase tracking-wider">
                    {stat.label}
                </p>
            </div>
        </div>
    );
}

export default function TrustStatsAndCallback() {
    const statsRef = useRef(null);
    const [hasAnimated, setHasAnimated] = useState(false);

    // Callback form states
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submittedPhone, setSubmittedPhone] = useState("");

    useEffect(() => {
        const target = statsRef.current;
        if (!target) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setHasAnimated(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, []);

    const handlePhoneChange = (e) => {
        const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
        setPhone(digitsOnly);
        if (error) setError("");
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
            // TODO: Connect your backend endpoint here, e.g.:
            // await UserAPI.requestClinicCallback({ phoneNumber: phone });
            await new Promise((resolve) => setTimeout(resolve, 700));

            setSubmittedPhone(phone);
            setPhone("");
        } catch (err) {
            console.error("Callback request failed:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            {/* Scoped Marquee Keyframes */}
            <style>{`
                @keyframes clinicMarqueeScroll {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-50%); }
                }
                .clinic-marquee-track {
                    display: flex;
                    width: max-content;
                    animation: clinicMarqueeScroll 28s linear infinite;
                }
                .clinic-marquee-wrapper:hover .clinic-marquee-track {
                    animation-play-state: paused;
                }
            `}</style>

            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8 md:space-y-10">

                {/* 1. Animated Trust Stats Grid */}
                <div ref={statsRef}>
                    <div className="text-center max-w-2xl mx-auto mb-6">
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Trusted Care Across <span className="text-[#3d3f96]">Every Visit</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
                            Consistent clinical quality, certified diagnostics, and patient-first care
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {STATS_DATA.map((stat) => (
                            <AnimatedStatCard
                                key={stat.id}
                                stat={stat}
                                startAnimation={hasAnimated}
                            />
                        ))}
                    </div>
                </div>

                {/* 2. Accreditations & Partners Infinite Marquee */}
                <div className="bg-slate-50/80 border border-slate-200/70 rounded-3xl py-5 sm:py-6 overflow-hidden">
                    <div className="px-5 mb-4 flex items-center justify-center gap-2">
                        <Sparkles size={13} className="text-red-500" />
                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
                            Accreditations, Safety &amp; Cashless Care Standards
                        </span>
                    </div>

                    <div className="clinic-marquee-wrapper relative overflow-hidden">
                        {/* Left/Right Soft Fade Edges */}
                        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-slate-50 to-transparent z-10" />
                        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-slate-50 to-transparent z-10" />

                        <div className="clinic-marquee-track gap-4 px-2">
                            {[...ACCREDITATIONS_MARQUEE, ...ACCREDITATIONS_MARQUEE].map(
                                (item, index) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={index}
                                            className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs shrink-0 hover:border-[#3d3f96]/40 transition-colors"
                                        >
                                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center shrink-0">
                                                <Icon size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-800 whitespace-nowrap">
                                                    {item.title}
                                                </p>
                                                <p className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                                                    {item.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                }
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}