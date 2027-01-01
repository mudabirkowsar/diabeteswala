"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    GraduationCap,
    BookOpen,
    Activity,
    Utensils,
    Award,
    Clock,
    Video,
    CheckCircle2,
    ArrowLeft,
    ArrowRight,
    Sparkles,
    User,
    Phone,
    Mail,
    ShieldCheck,
    Loader2
} from "lucide-react";

const COURSES = [
    {
        id: "cdc-4w",
        title: "Certified Diabetes Coach (CDC)",
        duration: "4 Weeks",
        mode: "Live Online (Weekend / Evening)",
        badge: "Most Popular",
        badgeClass: "bg-[#3d3f96] text-white",
        icon: Activity,
        iconBg: "bg-indigo-50 text-[#3d3f96]",
        description:
            "Master lifestyle coaching, Indian low-GI meal planning, habit building, and reading 14-day CGM & glucometer trends.",
        topics: [
            "Type 1, Type 2 & Pre-Diabetes Reversal Foundations",
            "Reading CGM Graphs, Time-in-Range & Meal Spikes",
            "Practical Indian Diet & Post-Meal Routine Coaching",
            "Mock Patient Sessions & DiabetesWala Onboarding"
        ]
    },
    {
        id: "cde-6w",
        title: "Certified Diabetes Educator (CDE)",
        duration: "6 Weeks",
        mode: "Live Online + Case Workshops",
        badge: "Clinical Focus",
        badgeClass: "bg-emerald-600 text-white",
        icon: BookOpen,
        iconBg: "bg-emerald-50 text-emerald-600",
        description:
            "In-depth clinical education on insulin pen handling, hypo/hyperglycemia emergency rules, foot care, and family counseling.",
        topics: [
            "Insulin Pen Techniques, Storage & Site Rotation",
            "Hypo (<70) & Hyper (>250) Emergency Rescue Rules",
            "Diabetic Foot, Retina & Kidney Prevention Protocols",
            "Sick-Day, Fasting & Travel Management Counseling"
        ]
    },
    {
        id: "cgm-nutrition-2w",
        title: "CGM & Metabolic Nutrition Mastery",
        duration: "2 Weeks",
        mode: "Fast-Track Certification",
        badge: "Skill Booster",
        badgeClass: "bg-amber-400 text-slate-950",
        icon: Utensils,
        iconBg: "bg-amber-50 text-amber-600",
        description:
            "Short intensive program for practicing dietitians & fitness trainers wanting to interpret CGM curves and design spike-free Indian plates.",
        topics: [
            "Glycemic Index vs. Glycemic Load in Indian Meals",
            "Hands-On 14-Day CGM Curve Interpretation",
            "Regional Food Swaps (North, South, East & West)",
            "Client Adherence & Weekly Check-In Frameworks"
        ]
    },
    {
        id: "dual-diploma-8w",
        title: "Complete Coach + Educator Dual Program",
        duration: "8 Weeks",
        mode: "Live Mentorship + Priority Panel",
        badge: "Best Value",
        badgeClass: "bg-red-500 text-white",
        icon: Award,
        iconBg: "bg-red-50 text-red-500",
        description:
            "Combined clinical educator + lifestyle coach training with real mentored case reviews and priority listing on DiabetesWala.",
        topics: [
            "Full CDC + CDE Combined Curriculum & Workshops",
            "1-on-1 Mentorship on Real Patient Case Studies",
            "Doctor Escalation & Multi-Speciality Coordination",
            "Priority Onboarding to DiabetesWala Expert Panel"
        ]
    }
];

const QUALIFICATIONS = [
    "B.Sc / M.Sc in Nutrition & Dietetics",
    "B.Sc Nursing / GNM / Allied Health",
    "MBBS / BAMS / BHMS / BUMS",
    "BPT / MPT (Physiotherapy)",
    "Certified Fitness / Yoga Coach",
    "Life Sciences / Pharmacy Graduate",
    "Other Healthcare Background"
];

export default function BecomeCoachPage() {
    const formSectionRef = useRef(null);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        qualification: QUALIFICATIONS[0],
        course: COURSES[0].title,
        city: ""
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submittedData, setSubmittedData] = useState(null);

    const handleSelectCourse = (courseTitle) => {
        setFormData((prev) => ({ ...prev, course: courseTitle }));
        formSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const validateForm = () => {
        const nextErrors = {};

        if (!formData.name.trim() || formData.name.trim().length < 2) {
            nextErrors.name = "Please enter your full name.";
        }
        if (!/^[6-9]\d{9}$/.test(formData.phone)) {
            nextErrors.phone = "Please enter a valid 10-digit Indian mobile number.";
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (!formData.qualification) {
            nextErrors.qualification = "Please select your qualification.";
        }
        if (!formData.course) {
            nextErrors.course = "Please select a course.";
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            // TODO: Connect your backend endpoint here, e.g.:
            // await UserAPI.submitCoachCourseApplication(formData);
            await new Promise((res) => setTimeout(res, 750));
            setSubmittedData({ ...formData });
        } catch (err) {
            console.error("Course application submission error:", err);
            setErrors({
                submit: "Unable to submit your application right now. Please try again."
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setSubmittedData(null);
        setFormData({
            name: "",
            phone: "",
            email: "",
            qualification: QUALIFICATIONS[0],
            course: COURSES[0].title,
            city: ""
        });
        setErrors({});
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f4f7fd] via-white to-slate-50/70 pb-20 text-slate-900">
            {/* ================= HERO HEADER ================= */}
            <header className="bg-gradient-to-br from-[#3d3f96] via-[#2e307d] to-[#1e2058] text-white pt-10 pb-14 sm:pt-14 sm:pb-16 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <Link
                        href="/coach"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-200 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Diabetes Coaches</span>
                    </Link>

                    <div className="max-w-3xl space-y-4">
                        <div className="inline-flex items-center gap-2 bg-white/15 border border-white/15 px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider">
                            <GraduationCap size={14} className="text-amber-300" />
                            <span>DiabetesWala Coaching Academy</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                            Become a Certified{" "}
                            <span className="text-amber-300">Diabetes Coach &amp; Educator</span>
                        </h1>

                        <p className="text-sm sm:text-base text-indigo-100 font-medium leading-relaxed">
                            Choose a specialized certification course below and submit your details. Our academic team will share the full syllabus, batch schedule, fee structure, and onboarding roadmap.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">
                                <Video size={14} className="text-emerald-300" />
                                Live Online Classes
                            </span>
                            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">
                                <Award size={14} className="text-amber-300" />
                                Official Certificate
                            </span>
                            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">
                                <ShieldCheck size={14} className="text-red-300" />
                                Platform Onboarding Opportunity
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* ================= MAIN CONTENT: COURSES + APPLICATION FORM ================= */}
            <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

                    {/* LEFT: COURSES CATALOG (7 Cols) */}
                    <div className="lg:col-span-7 space-y-6">
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#3d3f96] mb-1">
                                <Sparkles size={12} className="text-red-500" />
                                Available Certification Courses
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                Choose Your Training Program
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                                Click &ldquo;Apply for This Course&rdquo; on any program to pre-select it in the enquiry form.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {COURSES.map((course, idx) => {
                                const CourseIcon = course.icon;
                                const isSelectedInForm = formData.course === course.title;

                                return (
                                    <motion.div
                                        key={course.id}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, delay: idx * 0.08 }}
                                        className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-300 shadow-sm hover:shadow-lg ${isSelectedInForm
                                                ? "border-[#3d3f96] ring-2 ring-indigo-100"
                                                : "border-slate-200/80"
                                            }`}
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                                            <div className="flex items-start gap-3.5">
                                                <div
                                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${course.iconBg}`}
                                                >
                                                    <CourseIcon size={22} />
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${course.badgeClass}`}
                                                        >
                                                            {course.badge}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                                            <Clock size={12} className="text-[#3d3f96]" />
                                                            {course.duration}
                                                        </span>
                                                    </div>
                                                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                                                        {course.title}
                                                    </h3>
                                                    <p className="text-[11px] font-bold text-[#3d3f96] mt-0.5">
                                                        {course.mode}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed mb-4">
                                            {course.description}
                                        </p>

                                        {/* Topics Covered */}
                                        <div className="bg-slate-50/90 border border-slate-100 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                                            {course.topics.map((topic, tIdx) => (
                                                <div
                                                    key={tIdx}
                                                    className="flex items-start gap-2 text-xs font-semibold text-slate-700"
                                                >
                                                    <CheckCircle2
                                                        size={14}
                                                        className="text-emerald-500 shrink-0 mt-0.5"
                                                    />
                                                    <span>{topic}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                                            <span className="text-[11px] font-bold text-slate-400">
                                                Includes Syllabus + Certificate
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => handleSelectCourse(course.title)}
                                                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${isSelectedInForm
                                                        ? "bg-[#3d3f96] text-white shadow-sm"
                                                        : "bg-indigo-50 hover:bg-[#3d3f96] text-[#3d3f96] hover:text-white"
                                                    }`}
                                            >
                                                <span>
                                                    {isSelectedInForm
                                                        ? "Selected in Form"
                                                        : "Apply for This Course"}
                                                </span>
                                                <ArrowRight size={13} />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>

                    {/* RIGHT: STICKY APPLICATION / ENQUIRY FORM (5 Cols) */}
                    <aside
                        ref={formSectionRef}
                        className="lg:col-span-5 lg:sticky lg:top-24"
                    >
                        <div className="bg-white rounded-3xl sm:rounded-[2.25rem] border border-slate-200/90 shadow-[0_20px_50px_rgba(61,63,150,0.1)] p-6 sm:p-8">
                            <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-3">
                                <Sparkles size={11} />
                                <span>Get Course Details &amp; Apply</span>
                            </div>

                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                Course Enquiry &amp; Application
                            </h2>
                            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 mb-6">
                                Fill in your details below to receive the syllabus, upcoming batch dates, and fee details.
                            </p>

                            {submittedData ? (
                                <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
                                    <CheckCircle2
                                        size={40}
                                        className="text-emerald-500 mx-auto"
                                    />
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900">
                                            Application Submitted!
                                        </h3>
                                        <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1.5 leading-relaxed">
                                            Thank you,{" "}
                                            <span className="font-bold text-slate-900">
                                                {submittedData.name}
                                            </span>
                                            . Our Academy counselor will reach out to{" "}
                                            <span className="font-bold text-[#3d3f96]">
                                                +91 {submittedData.phone}
                                            </span>{" "}
                                            and{" "}
                                            <span className="font-bold text-[#3d3f96]">
                                                {submittedData.email}
                                            </span>{" "}
                                            with complete details for:
                                        </p>
                                    </div>

                                    <div className="bg-white border border-emerald-100 rounded-xl p-3 text-left space-y-1 text-xs">
                                        <p className="font-black text-[#3d3f96]">
                                            {submittedData.course}
                                        </p>
                                        <p className="text-slate-500 font-semibold">
                                            Qualification: {submittedData.qualification}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="w-full bg-[#3d3f96] hover:bg-slate-900 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                                    >
                                        Submit Another Application
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                                    {/* Full Name */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            Full Name *
                                        </label>
                                        <div className="relative">
                                            <User
                                                size={15}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => handleChange("name", e.target.value)}
                                                placeholder="Enter your full name"
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96] focus:ring-4 focus:ring-[#3d3f96]/10 transition-all"
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="text-[11px] font-bold text-red-500 mt-1">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    {/* Mobile Number */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            Phone / WhatsApp Number *
                                        </label>
                                        <div className="flex items-center bg-slate-50 focus-within:bg-white border border-slate-200 rounded-xl px-3.5 focus-within:border-[#3d3f96] focus-within:ring-4 focus-within:ring-[#3d3f96]/10 transition-all">
                                            <Phone size={15} className="text-slate-400 mr-2 shrink-0" />
                                            <span className="text-xs font-black text-slate-500 pr-2.5 border-r border-slate-200">
                                                +91
                                            </span>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                value={formData.phone}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "phone",
                                                        e.target.value.replace(/\D/g, "").slice(0, 10)
                                                    )
                                                }
                                                placeholder="10-digit mobile number"
                                                className="w-full pl-3 py-3 text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                                            />
                                        </div>
                                        {errors.phone && (
                                            <p className="text-[11px] font-bold text-red-500 mt-1">
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    {/* Email Address */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            Email Address *
                                        </label>
                                        <div className="relative">
                                            <Mail
                                                size={15}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => handleChange("email", e.target.value)}
                                                placeholder="e.g. name@example.com"
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96] focus:ring-4 focus:ring-[#3d3f96]/10 transition-all"
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="text-[11px] font-bold text-red-500 mt-1">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    {/* Qualification */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            Highest Qualification / Background *
                                        </label>
                                        <select
                                            value={formData.qualification}
                                            onChange={(e) =>
                                                handleChange("qualification", e.target.value)
                                            }
                                            className="w-full px-3.5 py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96] focus:ring-4 focus:ring-[#3d3f96]/10 transition-all cursor-pointer"
                                        >
                                            {QUALIFICATIONS.map((qual) => (
                                                <option key={qual} value={qual}>
                                                    {qual}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.qualification && (
                                            <p className="text-[11px] font-bold text-red-500 mt-1">
                                                {errors.qualification}
                                            </p>
                                        )}
                                    </div>

                                    {/* Course Selection */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            Course You Want to Apply For *
                                        </label>
                                        <select
                                            value={formData.course}
                                            onChange={(e) => handleChange("course", e.target.value)}
                                            className="w-full px-3.5 py-3 bg-indigo-50/70 focus:bg-white border border-indigo-200 rounded-xl text-xs sm:text-sm font-extrabold text-[#3d3f96] focus:outline-none focus:border-[#3d3f96] focus:ring-4 focus:ring-[#3d3f96]/10 transition-all cursor-pointer"
                                        >
                                            {COURSES.map((c) => (
                                                <option key={c.id} value={c.title}>
                                                    {c.title} ({c.duration})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.course && (
                                            <p className="text-[11px] font-bold text-red-500 mt-1">
                                                {errors.course}
                                            </p>
                                        )}
                                    </div>

                                    {/* City (Optional) */}
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 block mb-1.5">
                                            City (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.city}
                                            onChange={(e) => handleChange("city", e.target.value)}
                                            placeholder="e.g. Mohali, Pune, Mumbai"
                                            className="w-full px-3.5 py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96] focus:ring-4 focus:ring-[#3d3f96]/10 transition-all"
                                        />
                                    </div>

                                    {errors.submit && (
                                        <p className="text-xs font-bold text-red-500">
                                            {errors.submit}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-[#3d3f96] hover:bg-red-500 disabled:opacity-70 text-white py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-indigo-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                <span>Submitting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Submit Application</span>
                                                <ArrowRight size={16} />
                                            </>
                                        )}
                                    </button>

                                    <p className="text-[10px] text-slate-400 font-medium text-center pt-1">
                                        Our team will share the full syllabus &amp; batch details via WhatsApp &amp; Email.
                                    </p>
                                </form>
                            )}
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}