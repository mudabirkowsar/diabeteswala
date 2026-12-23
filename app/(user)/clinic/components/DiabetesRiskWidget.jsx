"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Sparkles,
    Clock,
    ShieldCheck,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    RotateCcw,
    MapPin,
    Activity,
    AlertTriangle,
    FlaskConical
} from "lucide-react";

const QUESTIONS = [
    {
        id: "age",
        question: "What is your age group?",
        helper: "Metabolic and blood sugar risk naturally increases with age.",
        options: [
            { label: "Under 35 years", score: 0 },
            { label: "35 – 44 years", score: 1 },
            { label: "45 – 54 years", score: 2 },
            { label: "55 years or above", score: 3 }
        ]
    },
    {
        id: "familyHistory",
        question: "Does anyone in your immediate family have diabetes?",
        helper: "Parents or siblings with diabetes can increase genetic predisposition.",
        options: [
            { label: "No family history", score: 0 },
            { label: "Not sure", score: 1 },
            { label: "Yes, one parent or sibling", score: 2 },
            { label: "Yes, both parents / multiple relatives", score: 3 }
        ]
    },
    {
        id: "activity",
        question: "How physically active are you on most days?",
        helper: "Regular movement helps your body regulate insulin effectively.",
        options: [
            { label: "30+ mins brisk walk / exercise daily", score: 0 },
            { label: "Light activity (1–2 days a week)", score: 1 },
            { label: "Mostly sedentary / desk-based routine", score: 2 }
        ]
    },
    {
        id: "lastCheck",
        question: "When did you last check your blood sugar (HbA1c / Fasting)?",
        helper: "Early screening catches pre-diabetes before symptoms appear.",
        options: [
            { label: "Within last 6 months (Normal)", score: 0 },
            { label: "6 – 12 months ago", score: 1 },
            { label: "Over 1 year ago / Never tested", score: 2 },
            { label: "Previously borderline or elevated", score: 3 }
        ]
    }
];

const getRiskProfile = (score, answers) => {
    const tips = [];

    if (answers.activity?.score >= 2) {
        tips.push("Adding a 20–30 min daily walk can noticeably improve insulin sensitivity.");
    }
    if (answers.lastCheck?.score >= 2) {
        tips.push("An HbA1c test reveals your 3-month average sugar level—even without fasting.");
    }
    if (answers.familyHistory?.score >= 2) {
        tips.push("With family history, preventive screening every 6–12 months is strongly advised.");
    }
    if (tips.length === 0) {
        tips.push("Maintain balanced meals, hydration, and routine annual health checkups.");
    }

    if (score <= 3) {
        return {
            level: "Low Risk",
            badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
            barClass: "bg-emerald-500",
            percent: Math.max(20, Math.round((score / 11) * 100)),
            summary:
                "Your current profile suggests a lower metabolic risk. Keep up your healthy habits with routine preventive checkups.",
            recommendedTest: "Annual Fasting Sugar & Lipid Check",
            ctaText: "Explore Preventive Clinics",
            icon: CheckCircle2,
            iconColor: "text-emerald-500",
            tips
        };
    }

    if (score <= 6) {
        return {
            level: "Moderate Risk",
            badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
            barClass: "bg-amber-500",
            percent: Math.round((score / 11) * 100),
            summary:
                "A few lifestyle or genetic factors indicate it is smart to get a preventive blood sugar screening soon.",
            recommendedTest: "HbA1c + Fasting & Post-Meal Sugar",
            ctaText: "Book Screening Near You",
            icon: Activity,
            iconColor: "text-amber-500",
            tips
        };
    }

    return {
        level: "Elevated Risk",
        badgeClass: "bg-red-50 text-red-600 border-red-200",
        barClass: "bg-red-500",
        percent: Math.min(100, Math.max(75, Math.round((score / 11) * 100))),
        summary:
            "Your responses point to higher diabetes risk factors. We recommend consulting a specialist and taking an HbA1c test soon.",
        recommendedTest: "Complete Diabetes Care Profile + Diabetologist Consult",
        ctaText: "Find Nearest Diabetes Clinic",
        icon: AlertTriangle,
        iconColor: "text-red-500",
        tips
    };
};

export default function DiabetesRiskWidget() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [showResult, setShowResult] = useState(false);

    const activeQuestion = QUESTIONS[currentStep];
    const totalQuestions = QUESTIONS.length;
    const progressPercent = showResult
        ? 100
        : Math.round(((currentStep + 1) / totalQuestions) * 100);

    const handleSelectOption = (option) => {
        const updatedAnswers = {
            ...answers,
            [activeQuestion.id]: option
        };
        setAnswers(updatedAnswers);

        if (currentStep < totalQuestions - 1) {
            setCurrentStep((prev) => prev + 1);
        } else {
            setShowResult(true);
        }
    };

    const handleBack = () => {
        if (showResult) {
            setShowResult(false);
            return;
        }
        if (currentStep > 0) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const handleReset = () => {
        setAnswers({});
        setCurrentStep(0);
        setShowResult(false);
    };

    const totalScore = Object.values(answers).reduce(
        (sum, item) => sum + (item?.score || 0),
        0
    );
    const riskProfile = getRiskProfile(totalScore, answers);
    const ResultIcon = riskProfile.icon;

    return (
        <section className="py-8 md:py-12 antialiased select-none">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
                <div className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                    {/* Left Info Panel */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-[#3d3f96] via-[#31337e] to-[#232561] p-6 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
                        {/* Subtle Decorative Glow */}
                        <div className="absolute -top-16 -right-16 w-48 h-48 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                                <Clock size={12} className="text-red-400" />
                                30-Second Health Check
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-3">
                                Know Your <span className="text-amber-300">Diabetes Risk</span> Early
                            </h2>

                            <p className="text-xs sm:text-sm text-indigo-100 font-medium leading-relaxed mb-6">
                                Answer 4 quick questions to get an instant metabolic risk check and personalized test guidance from our clinic care team.
                            </p>

                            {/* Highlights */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-50">
                                    <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                                        <Sparkles size={14} className="text-amber-300" />
                                    </div>
                                    <span>Instant score & personalized care tips</span>
                                </div>

                                <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-50">
                                    <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                                        <ShieldCheck size={14} className="text-emerald-400" />
                                    </div>
                                    <span>No signup or phone number required</span>
                                </div>
                            </div>
                        </div>

                        {/* Progress Indicator */}
                        <div className="relative z-10 mt-8 pt-6 border-t border-white/10">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-indigo-200 mb-2">
                                <span>
                                    {showResult
                                        ? "Assessment Complete"
                                        : `Question ${currentStep + 1} of ${totalQuestions}`}
                                </span>
                                <span>{progressPercent}%</span>
                            </div>
                            <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-red-500 rounded-full transition-all duration-500"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Interactive Panel */}
                    <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
                        {!showResult ? (
                            <div>
                                {/* Top Step Navigation */}
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-1.5">
                                        {QUESTIONS.map((q, idx) => (
                                            <span
                                                key={q.id}
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    idx === currentStep
                                                        ? "w-7 bg-[#3d3f96]"
                                                        : idx < currentStep
                                                        ? "w-4 bg-emerald-400"
                                                        : "w-4 bg-slate-200"
                                                }`}
                                            />
                                        ))}
                                    </div>

                                    {currentStep > 0 && (
                                        <button
                                            onClick={handleBack}
                                            className="text-xs font-bold text-slate-500 hover:text-[#3d3f96] flex items-center gap-1 cursor-pointer transition-colors"
                                        >
                                            <ChevronLeft size={14} /> Back
                                        </button>
                                    )}
                                </div>

                                {/* Question Title */}
                                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug mb-1.5">
                                    {activeQuestion.question}
                                </h3>
                                <p className="text-xs font-medium text-slate-500 mb-6">
                                    {activeQuestion.helper}
                                </p>

                                {/* Options */}
                                <div className="space-y-3">
                                    {activeQuestion.options.map((option, idx) => {
                                        const isPicked =
                                            answers[activeQuestion.id]?.label === option.label;

                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => handleSelectOption(option)}
                                                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 group cursor-pointer active:scale-[0.99] ${
                                                    isPicked
                                                        ? "border-[#3d3f96] bg-indigo-50/70 shadow-sm"
                                                        : "border-slate-200 bg-white hover:border-[#3d3f96] hover:bg-slate-50"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span
                                                        className={`w-6 h-6 rounded-full border text-[11px] font-black flex items-center justify-center shrink-0 transition-colors ${
                                                            isPicked
                                                                ? "bg-[#3d3f96] border-[#3d3f96] text-white"
                                                                : "border-slate-300 text-slate-500 group-hover:border-[#3d3f96] group-hover:text-[#3d3f96]"
                                                        }`}
                                                    >
                                                        {String.fromCharCode(65 + idx)}
                                                    </span>
                                                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                                                        {option.label}
                                                    </span>
                                                </div>

                                                <ChevronRight
                                                    size={16}
                                                    className={`shrink-0 transition-transform ${
                                                        isPicked
                                                            ? "text-[#3d3f96] translate-x-0.5"
                                                            : "text-slate-300 group-hover:text-red-500 group-hover:translate-x-1"
                                                    }`}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            /* Result View */
                            <div className="flex flex-col justify-between h-full">
                                <div>
                                    {/* Result Header */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                        <div
                                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-black uppercase tracking-wider ${riskProfile.badgeClass}`}
                                        >
                                            <ResultIcon size={15} className={riskProfile.iconColor} />
                                            {riskProfile.level}
                                        </div>

                                        <button
                                            onClick={handleReset}
                                            className="text-xs font-bold text-slate-500 hover:text-red-500 flex items-center gap-1.5 cursor-pointer transition-colors"
                                        >
                                            <RotateCcw size={13} /> Retake Check
                                        </button>
                                    </div>

                                    {/* Visual Risk Bar */}
                                    <div className="mb-4">
                                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-700 ${riskProfile.barClass}`}
                                                style={{ width: `${riskProfile.percent}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                                            <span>Low</span>
                                            <span>Moderate</span>
                                            <span>Elevated</span>
                                        </div>
                                    </div>

                                    <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed mb-4">
                                        {riskProfile.summary}
                                    </p>

                                    {/* Suggested Test Box */}
                                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 mb-4 flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-indigo-100 text-[#3d3f96] flex items-center justify-center shrink-0">
                                            <FlaskConical size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                                Recommended Next Step
                                            </p>
                                            <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                                                {riskProfile.recommendedTest}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Personalized Tips */}
                                    <div className="space-y-2 mb-6">
                                        {riskProfile.tips.map((tip, i) => (
                                            <div key={i} className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                                                <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                                                <span>{tip}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Result Actions & Disclaimer */}
                                <div>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <button
                                            onClick={() => router.push("/clinic/allclinics?speciality=diabetes-care")}
                                            className="flex-1 bg-[#3d3f96] hover:bg-red-500 text-white py-3.5 px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-100 active:scale-95 cursor-pointer"
                                        >
                                            <MapPin size={15} />
                                            {riskProfile.ctaText}
                                            <ChevronRight size={15} />
                                        </button>

                                        <button
                                            onClick={handleBack}
                                            className="border border-slate-200 hover:border-slate-300 text-slate-700 py-3.5 px-5 rounded-xl font-bold text-xs transition-all cursor-pointer"
                                        >
                                            Edit Answers
                                        </button>
                                    </div>

                                    <p className="text-[10px] text-slate-400 font-medium mt-3">
                                        *Awareness tool only, not a medical diagnosis. Please consult a certified doctor for clinical evaluation.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}