"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplet,
  AlertTriangle,
  HeartPulse,
  Activity,
  CheckCircle2,
  XCircle,
  PhoneCall,
  ShieldAlert,
  Clock,
  FileText,
  Ambulance
} from "lucide-react";

const EMERGENCY_PHONE = "+919876543210";

const FIRST_AID_SCENARIOS = [
  {
    id: "low-sugar",
    tabLabel: "Severe Low Sugar (<55)",
    badge: "Hypoglycemia Protocol",
    title: "When Blood Sugar Drops Critically Low",
    summary:
      "Sudden sweating, trembling, confusion, or fainting can signal dangerous hypoglycemia. Act fast and safely while our unit is en route.",
    icon: Droplet,
    doSteps: [
      "If FULLY AWAKE and able to swallow safely, give 15g fast-acting sugar (3–4 glucose tablets, 1 tbsp honey/sugar in water, or half a glass of fruit juice).",
      "Help the patient sit or lie down comfortably and recheck sugar after 15 minutes if a glucometer is handy.",
      "If drowsy or unconscious, gently turn them onto their side (recovery position) to keep the airway clear.",
      "Keep current insulin pens and tablet list ready to hand over to the arriving paramedic."
    ],
    dontSteps: [
      "NEVER force water, juice, or food into the mouth if the patient is unconscious, slurring, or unable to swallow (high choking risk).",
      "Do NOT inject insulin or give any diabetes tablets.",
      "Do NOT give chocolate or heavy oily snacks first—fat slows down sugar absorption.",
      "Do NOT leave the patient alone while waiting for the ambulance."
    ]
  },
  {
    id: "high-sugar",
    tabLabel: "Extreme High Sugar / DKA",
    badge: "Hyperglycemia & DKA Alert",
    title: "When Sugar Is >300 mg/dL with Vomiting or Weakness",
    summary:
      "Severe high blood sugar paired with nausea, rapid breathing, or confusion requires hospital-grade IV fluids and electrolyte care.",
    icon: AlertTriangle,
    doSteps: [
      "Keep the patient resting calmly and monitor alertness and breathing rate.",
      "Give small sips of plain water ONLY if the patient is fully awake and not vomiting.",
      "Check blood ketone levels if a ketone meter is available and note the reading for the paramedic.",
      "Keep recent lab reports (HbA1c, KFT) and insulin prescription ready."
    ],
    dontSteps: [
      "Do NOT inject extra unprescribed insulin doses blindly—rapid potassium/sugar shifts require clinical monitoring.",
      "Do NOT give sugary drinks, ORS with excess glucose, or fruit juices.",
      "Do NOT delay calling an ambulance if there is persistent vomiting, abdominal pain, or fruity breath odor.",
      "Do NOT let the patient walk up or down stairs unsupported."
    ]
  },
  {
    id: "chest-pain",
    tabLabel: "Chest Pain / Breathlessness",
    badge: "Cardiac Emergency Protocol",
    title: "Chest Pressure, Sweating or Sudden Breathlessness",
    summary:
      "In diabetic patients, cardiac events can also feel like sudden upper-stomach discomfort, jaw/arm ache, or unexplained cold sweats.",
    icon: HeartPulse,
    doSteps: [
      "Help the patient sit upright or semi-reclined in a calm, airy space.",
      "Loosen tight collars, ties, belts, or restrictive clothing immediately.",
      "Keep past ECGs, heart medications, and emergency ID ready for the ACLS ambulance team.",
      "Stay on the phone with our emergency coordinator if symptoms worsen."
    ],
    dontSteps: [
      "Do NOT let the patient walk, climb stairs, or exert themselves—wait for the ambulance stretcher crew.",
      "Do NOT dismiss chest tightness or upper-belly burning as 'simple gas/acidity' in someone with diabetes.",
      "Do NOT give any unverified medication without speaking to the emergency doctor on call.",
      "Do NOT attempt to drive the patient yourself in heavy traffic if an ICU ambulance is available."
    ]
  },
  {
    id: "stroke-check",
    tabLabel: "Stroke Check (BE-FAST)",
    badge: "Time-Critical Neuro Alert",
    title: "Sudden Face Droop, Arm Weakness or Slurred Speech",
    summary:
      "Noting the exact minute symptoms started helps the emergency hospital team act faster on arrival.",
    icon: Activity,
    doSteps: [
      "Note the EXACT time the symptoms were first noticed—tell the paramedic immediately.",
      "Check BE-FAST: Balance loss, Eye vision change, Face drooping, Arm weakness, Speech slurring.",
      "Keep the patient lying safely on their side with the head slightly supported if nauseated.",
      "Clear the home entrance/lift path so the stretcher team can reach the patient in seconds."
    ],
    dontSteps: [
      "Do NOT give water, tea, or oral tablets—swallowing reflexes may be impaired.",
      "Do NOT let the patient stand up or walk to test their balance.",
      "Do NOT wait to see if numbness or slurred speech goes away on its own.",
      "Do NOT delay Pre-ER hospital alert—share symptoms clearly during dispatch."
    ]
  }
];

function EmergencyFirstAidGuide() {
  const [activeId, setActiveId] = useState(FIRST_AID_SCENARIOS[0].id);

  const activeScenario =
    FIRST_AID_SCENARIOS.find((item) => item.id === activeId) ||
    FIRST_AID_SCENARIOS[0];

  return (
    <section className="py-12 sm:py-16 bg-slate-50/70 border-y border-slate-200/70 relative overflow-hidden select-none">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-7 sm:space-y-9">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-3.5 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest">
              <ShieldAlert size={13} />
              <span>While the Ambulance Is on the Way</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Emergency <span className="text-[#3d3f96]">First-Aid Guide</span>
            </h2>

            <p className="text-slate-500 text-xs sm:text-sm md:text-base font-medium max-w-2xl">
              Follow these calm, medically safe Do&apos;s and Don&apos;ts during the critical 10-minute wait for our paramedic crew.
            </p>
          </div>

          <a
            href={`tel:${EMERGENCY_PHONE}`}
            className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md shadow-red-600/20 transition-all active:scale-95 shrink-0 w-full sm:w-auto"
          >
            <PhoneCall size={15} />
            <span>Call 24x7 Medical Desk</span>
          </a>
        </div>

        {/* Scenario Switcher Tabs */}
        <div className="bg-white border border-slate-200/80 p-1.5 rounded-2xl flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] shadow-sm">
          {FIRST_AID_SCENARIOS.map((item) => {
            const TabIcon = item.icon;
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`relative px-4 py-2.5 sm:py-3 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer flex-1 justify-center shrink-0 ${
                  isActive
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="firstAidActiveTab"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-[#3d3f96] rounded-xl shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <TabIcon
                    size={14}
                    className={isActive ? "text-amber-300" : "text-red-500"}
                  />
                  <span>{item.tabLabel}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Active Scenario Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScenario.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="bg-white rounded-3xl sm:rounded-[2.25rem] border border-slate-200/80 shadow-lg shadow-slate-200/40 p-5 sm:p-8 space-y-6"
          >
            {/* Scenario Title Header */}
            <div className="border-b border-slate-100 pb-4">
              <span className="inline-block bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider mb-2">
                {activeScenario.badge}
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                {activeScenario.title}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 max-w-3xl">
                {activeScenario.summary}
              </p>
            </div>

            {/* Split DO vs DO NOT Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* DO Card */}
              <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-xs sm:text-sm uppercase tracking-wider mb-4">
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                  <span>Do This Immediately</span>
                </div>

                <div className="space-y-3">
                  {activeScenario.doSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 bg-white/90 border border-emerald-100 rounded-xl p-3"
                    >
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* DO NOT Card */}
              <div className="bg-red-50/60 border border-red-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6">
                <div className="flex items-center gap-2 text-red-700 font-black text-xs sm:text-sm uppercase tracking-wider mb-4">
                  <XCircle size={18} className="text-red-600 shrink-0" />
                  <span>Never Do This</span>
                </div>

                <div className="space-y-3">
                  {activeScenario.dontSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 bg-white/90 border border-red-100 rounded-xl p-3"
                    >
                      <XCircle
                        size={16}
                        className="text-red-500 shrink-0 mt-0.5"
                      />
                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Keep-Ready Checklist + Bookings Link */}
            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#3d3f96]">
                  Keep Ready for Crew:
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <FileText size={13} className="text-[#3d3f96]" />
                  Prescriptions &amp; ID
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock size={13} className="text-red-500" />
                  Symptom Start Time
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Ambulance size={13} className="text-emerald-600" />
                  Clear Gate / Lift Access
                </span>
              </div>

              <Link
                href="/otherscreens/myambulancebookings"
                className="text-xs font-black text-[#3d3f96] hover:text-red-600 hover:underline whitespace-nowrap shrink-0"
              >
                Track Active Ambulance Booking →
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        <p className="text-[11px] text-slate-400 font-medium text-center sm:text-left">
          *General emergency awareness guidance while waiting for medical responders—always follow live instructions from our on-call doctor or paramedic.
        </p>
      </div>
    </section>
  );
}

export default EmergencyFirstAidGuide;