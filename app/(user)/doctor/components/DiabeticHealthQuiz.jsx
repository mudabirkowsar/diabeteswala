"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Droplet,
    Activity,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    RotateCcw,
    AlertTriangle,
    Stethoscope,
    FlaskConical,
    Utensils,
    ShoppingBag,
    Sparkles,
    ShieldCheck,
    ArrowRight
} from "lucide-react";

const QUESTIONS = [
    {
        id: "age",
        type: "single",
        question: "What is your age group?",
        helper: "Age helps determine screening frequency and safe blood sugar targets.",
        options: [
            { value: "under30", label: "Under 30 years", shortLabel: "<30 yrs", score: 0 },
            { value: "30to44", label: "30 – 44 years", shortLabel: "30–44 yrs", score: 1 },
            { value: "45to59", label: "45 – 59 years", shortLabel: "45–59 yrs", score: 2 },
            { value: "60plus", label: "60 years or above", shortLabel: "60+ yrs", score: 3 }
        ]
    },
    {
        id: "familyHistory",
        type: "single",
        question: "Does anyone in your immediate family have diabetes?",
        helper: "Parents or siblings with diabetes increase genetic predisposition.",
        options: [
            { value: "none", label: "No family history", score: 0 },
            { value: "unsure", label: "Not sure", score: 1 },
            { value: "oneParent", label: "Yes, one parent or sibling", score: 2 },
            { value: "multiple", label: "Yes, both parents or multiple relatives", score: 3 }
        ]
    },
    {
        id: "status",
        type: "single",
        question: "What is your current diabetes status?",
        helper: "This helps tailor recommendations to your stage of care.",
        options: [
            {
                value: "diagnosed",
                label: "Already diagnosed (Type 2 or Type 1)",
                shortLabel: "Diagnosed",
                score: 2
            },
            {
                value: "borderline",
                label: "Pre-diabetic / Borderline blood sugar",
                shortLabel: "Borderline",
                score: 2
            },
            {
                value: "gestational",
                label: "Gestational (elevated sugar during pregnancy)",
                shortLabel: "Gestational",
                score: 3
            },
            {
                value: "screening",
                label: "Not diagnosed — checking symptoms or risk",
                shortLabel: "Screening",
                score: 1
            }
        ]
    },
    {
        id: "sugarLevel",
        type: "single",
        question: "What was your latest HbA1c or Fasting Sugar reading?",
        helper: "Choose the closest range from your recent lab test or glucometer.",
        options: [
            {
                value: "controlled",
                label: "Well controlled (HbA1c < 6.5% or Fasting < 110 mg/dL)",
                shortLabel: "In Control",
                score: 0
            },
            {
                value: "moderate",
                label: "Slightly elevated (HbA1c 6.5–8.0% or Fasting 110–150 mg/dL)",
                shortLabel: "Slightly High",
                score: 2
            },
            {
                value: "high",
                label: "High (HbA1c > 8.0% or Fasting > 150 mg/dL)",
                shortLabel: "High Sugar",
                score: 4
            },
            {
                value: "unknown",
                label: "Haven’t tested in the last 3–6 months",
                shortLabel: "Test Due",
                score: 2
            }
        ]
    },
    {
        id: "symptoms",
        type: "multi",
        question: "Are you experiencing any of these symptoms right now?",
        helper: "Select all that apply so we can flag specific screenings.",
        options: [
            {
                value: "neuropathy",
                label: "Tingling, burning, or numbness in feet / hands",
                score: 2
            },
            {
                value: "retina",
                label: "Blurry vision, eye strain, or floaters",
                score: 2
            },
            {
                value: "sugarSpike",
                label: "Frequent thirst, urination, or post-meal fatigue",
                score: 2
            },
            {
                value: "footKidney",
                label: "Slow-healing foot wound or swelling in ankles",
                score: 3
            },
            {
                value: "none",
                label: "None of these symptoms right now",
                score: 0,
                exclusive: true
            }
        ]
    },
    {
        id: "comorbidities",
        type: "multi",
        question: "Do you also manage any of these associated health conditions?",
        helper: "Heart, BP, and thyroid health closely interact with blood sugar.",
        options: [
            {
                value: "bp",
                label: "High Blood Pressure (Hypertension)",
                score: 2
            },
            {
                value: "cholesterol",
                label: "High Cholesterol or Heart history",
                score: 2
            },
            {
                value: "thyroid",
                label: "Thyroid, PCOS, or unexplained weight gain",
                score: 1
            },
            {
                value: "none",
                label: "None of these",
                score: 0,
                exclusive: true
            }
        ]
    },
    {
        id: "routine",
        type: "single",
        question: "Which best describes your daily diet, activity & medicine routine?",
        helper: "Daily habits play the biggest role in steady blood sugar.",
        options: [
            {
                value: "balanced",
                label: "Regular walking + balanced low-GI meals & on-time meds",
                score: 0
            },
            {
                value: "dietCravings",
                label: "Irregular meal timings, sweets, or carb cravings",
                score: 2
            },
            {
                value: "sedentary",
                label: "Mostly desk job with minimal physical activity",
                score: 2
            },
            {
                value: "missedMeds",
                label: "Often miss doses or run out of strips / medicines",
                score: 3
            }
        ]
    },
    {
        id: "annualScreening",
        type: "single",
        question: "When did you last do a Kidney, Eye & Foot diabetes screening?",
        helper: "Annual screenings catch silent complications early.",
        options: [
            {
                value: "recent",
                label: "Within the last 6–12 months",
                score: 0
            },
            {
                value: "overdue",
                label: "Over 1 year ago or never done",
                score: 2
            }
        ]
    },
    {
        id: "goal",
        type: "single",
        question: "What is your top priority today?",
        helper: "We will personalize your next steps around this goal.",
        options: [
            {
                value: "doctor",
                label: "Consult a Diabetes Specialist & review medicines",
                score: 0
            },
            {
                value: "lab",
                label: "Book HbA1c & complete diabetes blood tests",
                score: 0
            },
            {
                value: "food",
                label: "Switch to healthy low-GI diabetic meals & snacks",
                score: 0
            },
            {
                value: "pharmacy",
                label: "Order glucometers, strips, or monthly medicines",
                score: 0
            }
        ]
    }
];

function buildPersonalizedReport(answers) {
    const age = answers.age?.value;
    const familyHistory = answers.familyHistory?.value;
    const status = answers.status?.value;
    const sugarLevel = answers.sugarLevel?.value;
    const symptoms = Array.isArray(answers.symptoms) ? answers.symptoms : [];
    const symptomValues = symptoms.map((s) => s.value);
    const comorbidities = Array.isArray(answers.comorbidities)
        ? answers.comorbidities
        : [];
    const comorbidityValues = comorbidities.map((c) => c.value);
    const routine = answers.routine?.value;
    const annualScreening = answers.annualScreening?.value;
    const goal = answers.goal?.value;

    const symptomScore = symptoms.reduce((sum, s) => sum + (s.score || 0), 0);
    const comorbidityScore = comorbidities.reduce((sum, c) => sum + (c.score || 0), 0);

    const totalScore =
        (answers.age?.score || 0) +
        (answers.familyHistory?.score || 0) +
        (answers.status?.score || 0) +
        (answers.sugarLevel?.score || 0) +
        symptomScore +
        comorbidityScore +
        (answers.routine?.score || 0) +
        (answers.annualScreening?.score || 0);

    // Dynamic insights strictly tailored to user choices
    const insights = [];

    if (age === "60plus") {
        insights.push(
            "At 60+, gentle glycemic control and preventing sudden low-sugar (hypoglycemia) episodes is critical—consider doctor home visits or regular clinic monitoring."
        );
    } else if (age === "45to59" && sugarLevel === "unknown") {
        insights.push(
            "Between ages 45–59, silent blood sugar rises are common—schedule an HbA1c & fasting glucose check even if you feel fine."
        );
    }

    if (familyHistory === "multiple" || familyHistory === "oneParent") {
        insights.push(
            "With a family history of diabetes, preventive HbA1c screening every 6–12 months and low-GI meals help delay or control onset early."
        );
    }

    if (status === "gestational") {
        insights.push(
            "Gestational blood sugar requires close Endocrinologist & Obstetric supervision—avoid self-adjusting medicines or skipping meals."
        );
    }

    if (sugarLevel === "high") {
        insights.push(
            "Your latest HbA1c (>8.0%) or fasting sugar (>150 mg/dL) indicates active hyperglycemia—a specialist dose and diet review is strongly advised."
        );
    } else if (sugarLevel === "moderate") {
        insights.push(
            "Your levels are slightly above optimal range. Small tweaks in meal GI, post-meal walking, and medication timing can bring HbA1c down safely."
        );
    } else if (sugarLevel === "unknown") {
        insights.push(
            "Without a recent 3-month HbA1c test, hidden sugar spikes can go unnoticed—get a baseline HbA1c & fasting/PP check."
        );
    }

    if (symptomValues.includes("footKidney")) {
        insights.push(
            "Slow-healing wounds or ankle swelling should be checked promptly by a Podiatrist / Physician to rule out infection or kidney strain."
        );
    }
    if (symptomValues.includes("neuropathy")) {
        insights.push(
            "Tingling or numbness in feet can indicate early diabetic neuropathy—schedule a painless Foot Doppler & nerve exam."
        );
    }
    if (symptomValues.includes("retina")) {
        insights.push(
            "Blurry vision or floaters should be evaluated with a dilated Fundus / Retina exam to protect long-term eyesight."
        );
    }
    if (symptomValues.includes("sugarSpike")) {
        insights.push(
            "Frequent thirst or post-meal fatigue suggests post-prandial sugar spikes—pair fiber-rich low-GI foods with a 15-min walk after meals."
        );
    }

    if (comorbidityValues.includes("bp") || comorbidityValues.includes("cholesterol")) {
        insights.push(
            "Managing BP and cholesterol alongside blood sugar dramatically protects heart and kidney health—add a Lipid Profile & KFT to your checkup."
        );
    }
    if (comorbidityValues.includes("thyroid")) {
        insights.push(
            "Thyroid or hormonal imbalances directly affect metabolism and insulin sensitivity—include a TSH / Thyroid review with an Endocrinologist."
        );
    }

    if (routine === "dietCravings") {
        insights.push(
            "Swapping refined carbs and sweets for low-GI Indian meals stabilizes energy and prevents sharp glucose swings."
        );
    } else if (routine === "sedentary") {
        insights.push(
            "Adding 25–30 minutes of daily brisk walking helps muscles absorb glucose naturally and lowers fasting sugar."
        );
    } else if (routine === "missedMeds") {
        insights.push(
            "Skipping doses or running out of test strips causes unpredictable spikes—set monthly refill reminders and track readings consistently."
        );
    }

    if (annualScreening === "overdue") {
        insights.push(
            "Your annual complication screening is due—prioritize Kidney Function (KFT + Microalbumin), Retina, and Foot tests."
        );
    }

    if (insights.length === 0) {
        insights.push(
            "Your responses reflect a proactive, well-balanced diabetes routine. Continue routine HbA1c checks and low-GI nutrition."
        );
    }

    // Status Tier calculation
    const hasUrgentFlag =
        sugarLevel === "high" ||
        status === "gestational" ||
        symptomValues.includes("footKidney") ||
        totalScore >= 13;

    let tier;
    if (hasUrgentFlag) {
        tier = {
            badge: "High Priority Care Review",
            headline: "Specialist Review & Comprehensive Screening Advised",
            summary:
                "Based on your age, readings, symptoms, or associated conditions, we recommend scheduling a Diabetologist consultation and lab review soon.",
            badgeClass: "bg-red-50 text-red-600 border-red-200",
            barClass: "bg-red-500",
            percent: Math.min(100, Math.max(76, Math.round((totalScore / 24) * 100))),
            icon: AlertTriangle,
            iconColor: "text-red-500"
        };
    } else if (totalScore >= 6) {
        tier = {
            badge: "Moderate Attention Needed",
            headline: "Fine-Tune Your Sugar, Diet & Screening Routine",
            summary:
                "A few risk factors or routine gaps can be improved effectively with targeted doctor follow-ups, low-GI meals, and timely tests.",
            badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
            barClass: "bg-amber-500",
            percent: Math.min(72, Math.max(45, Math.round((totalScore / 24) * 100))),
            icon: Activity,
            iconColor: "text-amber-500"
        };
    } else {
        tier = {
            badge: "Well-Managed Profile",
            headline: "Keep Up Your Steady Diabetes Routine",
            summary:
                "Your current habits, age risk, and sugar control look healthy. Maintain preventive checkups and balanced low-GI nutrition.",
            badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
            barClass: "bg-emerald-500",
            percent: Math.max(20, Math.round((totalScore / 24) * 100)),
            icon: CheckCircle2,
            iconColor: "text-emerald-500"
        };
    }

    // Profile summary tags shown at top of result
    const profileTags = [
        answers.age?.shortLabel ? `Age: ${answers.age.shortLabel}` : null,
        answers.status?.shortLabel || null,
        answers.sugarLevel?.shortLabel || null,
        comorbidityValues.includes("bp") ? "BP Care" : null,
        comorbidityValues.includes("thyroid") ? "Thyroid/PCOS" : null
    ].filter(Boolean);

    // Tailored Action Cards mapped to platform routes
    const actions = [];

    let doctorSpeciality = "Diabetologist";
    if (symptomValues.includes("neuropathy") || symptomValues.includes("footKidney")) {
        doctorSpeciality = "Podiatrist";
    } else if (symptomValues.includes("retina")) {
        doctorSpeciality = "Ophthalmologist";
    } else if (status === "gestational" || comorbidityValues.includes("thyroid")) {
        doctorSpeciality = "Endocrinologist";
    } else if (comorbidityValues.includes("bp") || comorbidityValues.includes("cholesterol")) {
        doctorSpeciality = "Cardiologist";
    }

    actions.push({
        id: "action-doctor",
        title: `Consult a ${doctorSpeciality}`,
        desc:
            age === "60plus"
                ? "Home visit, video, or clinic slots with verified specialists"
                : "Video, clinic, or home visit with verified specialists",
        href: `/doctor/seealldoctors?speciality=${encodeURIComponent(doctorSpeciality)}`,
        cta: "Find Doctor",
        icon: Stethoscope,
        priority: goal === "doctor" || hasUrgentFlag ? 1 : 2,
        accentClass: "bg-indigo-50 text-[#3d3f96]"
    });

    if (
        sugarLevel === "unknown" ||
        sugarLevel === "high" ||
        annualScreening === "overdue" ||
        comorbidityValues.includes("bp") ||
        comorbidityValues.includes("cholesterol") ||
        goal === "lab"
    ) {
        actions.push({
            id: "action-lab",
            title: "Book HbA1c & Complication Panel",
            desc: "HbA1c, KFT, Lipid & Retina/Foot checks near you",
            href: "/clinic/allclinics?facility=lab",
            cta: "Book Lab",
            icon: FlaskConical,
            priority: goal === "lab" || sugarLevel === "unknown" ? 1 : 2,
            accentClass: "bg-red-50 text-red-500"
        });
    }

    if (
        routine === "dietCravings" ||
        symptomValues.includes("sugarSpike") ||
        goal === "food"
    ) {
        actions.push({
            id: "action-food",
            title: "Explore Low-GI Diabetes Food",
            desc: "Dietitian-curated tiffins, diabetic atta & snacks",
            href: "/food",
            cta: "Explore Food",
            icon: Utensils,
            priority: goal === "food" || routine === "dietCravings" ? 1 : 3,
            accentClass: "bg-emerald-50 text-emerald-600"
        });
    }

    if (routine === "missedMeds" || goal === "pharmacy" || actions.length < 3) {
        actions.push({
            id: "action-pharmacy",
            title: "Order Meds, Strips & Glucometers",
            desc: "Batch-verified diabetes essentials in 24 hrs",
            href: "/pharmacy/allproductsandmedicines",
            cta: "Open Store",
            icon: ShoppingBag,
            priority: goal === "pharmacy" || routine === "missedMeds" ? 1 : 4,
            accentClass: "bg-amber-50 text-amber-600"
        });
    }

    actions.sort((a, b) => a.priority - b.priority);

    return {
        tier,
        profileTags,
        insights: insights.slice(0, 5),
        recommendedActions: actions.slice(0, 3)
    };
}

function DiabeticHealthQuiz() {
    const [stepIndex, setStepIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [isComplete, setIsComplete] = useState(false);

    const totalSteps = QUESTIONS.length;
    const currentQuestion = QUESTIONS[stepIndex];
    const progress = isComplete
        ? 100
        : Math.round(((stepIndex + 1) / totalSteps) * 100);

    const handleSingleSelect = (option) => {
        const nextAnswers = {
            ...answers,
            [currentQuestion.id]: option
        };
        setAnswers(nextAnswers);

        if (stepIndex < totalSteps - 1) {
            setStepIndex((prev) => prev + 1);
        } else {
            setIsComplete(true);
        }
    };

    const handleMultiToggle = (option) => {
        const currentSelected = Array.isArray(answers[currentQuestion.id])
            ? answers[currentQuestion.id]
            : [];

        let updated;
        if (option.exclusive) {
            updated = [option];
        } else {
            const withoutExclusive = currentSelected.filter((o) => !o.exclusive);
            const exists = withoutExclusive.some((o) => o.value === option.value);
            updated = exists
                ? withoutExclusive.filter((o) => o.value !== option.value)
                : [...withoutExclusive, option];
        }

        setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: updated
        }));
    };

    const handleNextFromMulti = () => {
        if (stepIndex < totalSteps - 1) {
            setStepIndex((prev) => prev + 1);
        } else {
            setIsComplete(true);
        }
    };

    const handleBack = () => {
        if (isComplete) {
            setIsComplete(false);
            return;
        }
        if (stepIndex > 0) {
            setStepIndex((prev) => prev - 1);
        }
    };

    const handleReset = () => {
        setAnswers({});
        setStepIndex(0);
        setIsComplete(false);
    };

    const multiSelection = Array.isArray(answers[currentQuestion?.id])
        ? answers[currentQuestion.id]
        : [];

    const report = useMemo(() => {
        if (!isComplete) return null;
        return buildPersonalizedReport(answers);
    }, [isComplete, answers]);

    return (
        <section className="py-10 sm:py-14 bg-gradient-to-b from-white via-[#f8faff] to-white select-none">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-200/80 shadow-[0_18px_50px_rgba(61,63,150,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                    {/* ================= LEFT INFO PANEL (5 Cols) ================= */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-[#3d3f96] via-[#2f317c] to-[#1e2058] p-6 sm:p-9 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute -top-20 -right-20 w-56 h-56 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                                <Droplet size={12} className="text-red-400 fill-red-400" />
                                Interactive Diabetic Health Check
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-3">
                                Get Your Personalized{" "}
                                <span className="text-amber-300">Diabetes Action Plan</span>
                            </h2>

                            <p className="text-xs sm:text-sm text-indigo-100 font-medium leading-relaxed mb-6">
                                Starting from your age and family history to your latest HbA1c, symptoms, and daily routine—get instant guidance tailored to your responses.
                            </p>

                            <div className="space-y-3">
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-50">
                                    <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                                        <Sparkles size={14} className="text-amber-300" />
                                    </div>
                                    <span>Takes under 60 seconds · Dynamic advice</span>
                                </div>
                                <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-50">
                                    <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                                        <ShieldCheck size={14} className="text-emerald-400" />
                                    </div>
                                    <span>100% private — no signup or phone required</span>
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="relative z-10 mt-8 pt-6 border-t border-white/15">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-indigo-200 mb-2">
                                <span>
                                    {isComplete
                                        ? "Personalized Report Ready"
                                        : `Question ${stepIndex + 1} of ${totalSteps}`}
                                </span>
                                <span>{progress}%</span>
                            </div>
                            <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-red-500 rounded-full transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* ================= RIGHT INTERACTIVE QUIZ / RESULT (7 Cols) ================= */}
                    <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between bg-white">
                        <AnimatePresence mode="wait">
                            {!isComplete ? (
                                <motion.div
                                    key={currentQuestion.id}
                                    initial={{ opacity: 0, x: 16 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -16 }}
                                    transition={{ duration: 0.2 }}
                                    className="flex flex-col justify-between h-full"
                                >
                                    <div>
                                        {/* Step Dots & Back */}
                                        <div className="flex items-center justify-between mb-5">
                                            <div className="flex items-center gap-1">
                                                {QUESTIONS.map((q, idx) => (
                                                    <span
                                                        key={q.id}
                                                        className={`h-1.5 rounded-full transition-all duration-300 ${
                                                            idx === stepIndex
                                                                ? "w-6 bg-[#3d3f96]"
                                                                : idx < stepIndex
                                                                ? "w-3 bg-emerald-400"
                                                                : "w-3 bg-slate-200"
                                                        }`}
                                                    />
                                                ))}
                                            </div>

                                            {stepIndex > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={handleBack}
                                                    className="text-xs font-bold text-slate-500 hover:text-[#3d3f96] flex items-center gap-1 cursor-pointer transition-colors"
                                                >
                                                    <ChevronLeft size={14} /> Back
                                                </button>
                                            )}
                                        </div>

                                        {/* Question */}
                                        <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug mb-1.5">
                                            {currentQuestion.question}
                                        </h3>
                                        <p className="text-xs font-medium text-slate-500 mb-6">
                                            {currentQuestion.helper}
                                        </p>

                                        {/* Options */}
                                        <div className="space-y-2.5 sm:space-y-3">
                                            {currentQuestion.options.map((opt, idx) => {
                                                const isSelected =
                                                    currentQuestion.type === "multi"
                                                        ? multiSelection.some(
                                                              (s) => s.value === opt.value
                                                          )
                                                        : answers[currentQuestion.id]?.value ===
                                                          opt.value;

                                                return (
                                                    <button
                                                        key={opt.value}
                                                        type="button"
                                                        onClick={() =>
                                                            currentQuestion.type === "multi"
                                                                ? handleMultiToggle(opt)
                                                                : handleSingleSelect(opt)
                                                        }
                                                        className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 group cursor-pointer active:scale-[0.99] ${
                                                            isSelected
                                                                ? "border-[#3d3f96] bg-indigo-50/70 shadow-sm"
                                                                : "border-slate-200 bg-white hover:border-[#3d3f96] hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span
                                                                className={`w-6 h-6 rounded-full border text-[11px] font-black flex items-center justify-center shrink-0 transition-colors ${
                                                                    isSelected
                                                                        ? "bg-[#3d3f96] border-[#3d3f96] text-white"
                                                                        : "border-slate-300 text-slate-500 group-hover:border-[#3d3f96] group-hover:text-[#3d3f96]"
                                                                }`}
                                                            >
                                                                {isSelected ? (
                                                                    <CheckCircle2 size={13} />
                                                                ) : (
                                                                    String.fromCharCode(65 + idx)
                                                                )}
                                                            </span>
                                                            <span className="text-xs sm:text-sm font-bold text-slate-800">
                                                                {opt.label}
                                                            </span>
                                                        </div>

                                                        {currentQuestion.type === "single" && (
                                                            <ChevronRight
                                                                size={16}
                                                                className={`shrink-0 transition-transform ${
                                                                    isSelected
                                                                        ? "text-[#3d3f96]"
                                                                        : "text-slate-300 group-hover:text-red-500 group-hover:translate-x-1"
                                                                }`}
                                                            />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Continue button for multi-select steps */}
                                    {currentQuestion.type === "multi" && (
                                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                            <span className="text-[11px] font-semibold text-slate-400">
                                                {multiSelection.length === 0
                                                    ? "Select 1 or more options to continue"
                                                    : `${multiSelection.length} selected`}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={multiSelection.length === 0}
                                                onClick={handleNextFromMulti}
                                                className="bg-[#3d3f96] hover:bg-red-500 disabled:opacity-40 disabled:pointer-events-none text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                                <span>Continue</span>
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </motion.div>
                            ) : (
                                /* ================= PERSONALIZED RESULT VIEW ================= */
                                report && (
                                    <motion.div
                                        key="quiz-result"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        transition={{ duration: 0.25 }}
                                        className="flex flex-col justify-between h-full space-y-5"
                                    >
                                        <div>
                                            {/* Top Status Badge & Retake */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                                <span
                                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-black uppercase tracking-wider ${report.tier.badgeClass}`}
                                                >
                                                    <report.tier.icon
                                                        size={15}
                                                        className={report.tier.iconColor}
                                                    />
                                                    {report.tier.badge}
                                                </span>

                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={handleBack}
                                                        className="text-xs font-bold text-slate-500 hover:text-[#3d3f96] cursor-pointer"
                                                    >
                                                        Edit Answers
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleReset}
                                                        className="text-xs font-bold text-red-500 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                                                    >
                                                        <RotateCcw size={13} /> Retake
                                                    </button>
                                                </div>
                                            </div>

                                            {/* User Profile Summary Chips */}
                                            {report.profileTags.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                                                    {report.profileTags.map((tag) => (
                                                        <span
                                                            key={tag}
                                                            className="bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold"
                                                        >
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Gauge */}
                                            <div className="mb-4">
                                                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-700 ${report.tier.barClass}`}
                                                        style={{ width: `${report.tier.percent}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <h3 className="text-lg sm:text-xl font-black text-slate-900">
                                                {report.tier.headline}
                                            </h3>
                                            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 mb-4">
                                                {report.tier.summary}
                                            </p>

                                            {/* Tailored Insights Based on User Responses */}
                                            <div className="bg-slate-50/90 border border-slate-200/70 rounded-2xl p-4 space-y-2.5 mb-5">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-[#3d3f96]">
                                                    Based on Your Responses
                                                </p>
                                                {report.insights.map((line, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex items-start gap-2 text-xs font-semibold text-slate-700 leading-relaxed"
                                                    >
                                                        <CheckCircle2
                                                            size={14}
                                                            className="text-emerald-500 shrink-0 mt-0.5"
                                                        />
                                                        <span>{line}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Personalized Next-Step Cards */}
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">
                                                Recommended Next Steps for You
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                {report.recommendedActions.map((act) => {
                                                    const ActIcon = act.icon;
                                                    return (
                                                        <Link
                                                            key={act.id}
                                                            href={act.href}
                                                            className="group bg-white border border-slate-200/90 hover:border-[#3d3f96] rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3"
                                                        >
                                                            <div>
                                                                <div
                                                                    className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${act.accentClass}`}
                                                                >
                                                                    <ActIcon size={17} />
                                                                </div>
                                                                <h4 className="text-xs font-black text-slate-900 group-hover:text-[#3d3f96] leading-snug">
                                                                    {act.title}
                                                                </h4>
                                                                <p className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-2">
                                                                    {act.desc}
                                                                </p>
                                                            </div>

                                                            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#3d3f96] group-hover:text-red-500">
                                                                {act.cta}
                                                                <ArrowRight
                                                                    size={11}
                                                                    className="group-hover:translate-x-0.5 transition-transform"
                                                                />
                                                            </span>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <p className="text-[10px] text-slate-400 font-medium pt-2 border-t border-slate-100">
                                            *Educational self-check only, not a clinical diagnosis. Always consult a certified doctor before changing medicines or insulin doses.
                                        </p>
                                    </motion.div>
                                )
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default DiabeticHealthQuiz;