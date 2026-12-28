"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  ShieldCheck,
  Star,
  CheckCircle2,
  Quote,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  PhoneCall,
  Loader2,
  Activity,
  Droplet
} from "lucide-react";

const CGM_STORIES = [
  {
    id: "story-1",
    name: "Vikram Joshi",
    age: 44,
    city: "Pune",
    metricLabel: "Time in Range",
    metricChange: "46% → 82%",
    timeframe: "In 4 Weeks",
    planUsed: "14-Day CGM + Coach Plan",
    quote:
      "I always thought my morning poha was harmless. My CGM showed a 208 mg/dL spike every day—my coach helped swap breakfast portions and my energy stabilized within two weeks.",
    rating: 5
  },
  {
    id: "story-2",
    name: "Neha Kapoor",
    age: 38,
    city: "Gurugram",
    metricLabel: "Post-Meal Peak",
    metricChange: "210 → 136 mg/dL",
    timeframe: "In 14 Days",
    planUsed: "Bluetooth CGM + Educator",
    quote:
      "No painful finger pricks at all. Seeing live spikes on my phone after meals motivated me to take a 15-minute walk after dinner—my coach checked my curve every other day.",
    rating: 5
  },
  {
    id: "story-3",
    name: "Ramesh Iyer",
    age: 61,
    city: "Chennai",
    metricLabel: "HbA1c Drop",
    metricChange: "8.9% → 6.7%",
    timeframe: "In 3 Months",
    planUsed: "CGM + Reversal Coaching",
    quote:
      "My CGM caught silent 3 AM sugar dips that morning tests never showed. My coach flagged it immediately and coordinated a safer evening schedule with my doctor.",
    rating: 5
  }
];

const CGM_FAQS = [
  {
    id: "cgm-faq-1",
    question: "Does applying the CGM sensor hurt?",
    answer:
      "No. The sensor uses a quick, one-click spring applicator that places a hair-thin, flexible micro-filament just beneath the skin on the back of your upper arm. Most users feel less than a light tap and forget they are wearing it within minutes."
  },
  {
    id: "cgm-faq-2",
    question: "Can I shower, sleep, or exercise while wearing the CGM patch?",
    answer:
      "Yes. Clinical CGM sensors are water-resistant and designed for everyday life—you can shower, sleep comfortably, walk, and work out at the gym. Just avoid submerging in deep water beyond the manufacturer’s depth/time limit (typically 30 minutes at 1 meter)."
  },
  {
    id: "cgm-faq-3",
    question: "How accurate is a CGM compared to a finger-prick glucometer or lab test?",
    answer:
      "CGMs measure glucose in interstitial fluid rather than blood, providing 1,440 readings a day to show full trends and speed of change. During very rapid spikes or drops, there can be a brief 5–10 minute lag compared to finger-prick blood tests, which is why trend arrows matter most."
  },
  {
    id: "cgm-faq-4",
    question: "Who helps me understand the CGM graphs and daily spikes?",
    answer:
      "Your assigned Certified Diabetes Coach or Educator reviews your glucose curves with you, identifies which specific Indian meals, sleep patterns, or stress triggers cause spikes, and gives you simple daily adjustments."
  },
  {
    id: "cgm-faq-5",
    question: "Which smartphone is compatible with CGM sensors?",
    answer:
      "Most modern Android and iPhone devices supporting NFC or Bluetooth Low Energy (BLE) work seamlessly with CGM companion apps. Each device card in our Bestsellers section lists exact connector and phone compatibility."
  },
  {
    id: "cgm-faq-6",
    question: "Do I need a prescription to order a CGM device?",
    answer:
      "You can order CGM wellness sensors directly for personal glucose tracking without waiting for a prescription. However, any changes to insulin or prescription medicine doses should always be approved by your doctor."
  }
];

function CgmOutcomesAndFaq() {
  const [openFaqId, setOpenFaqId] = useState(CGM_FAQS[0].id);

  // Callback strip states
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedPhone, setSubmittedPhone] = useState("");

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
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
      // TODO: Connect your CGM help callback endpoint here, e.g.:
      // await UserAPI.requestCgmCallback({ phoneNumber: phone });
      await new Promise((res) => setTimeout(res, 650));
      setSubmittedPhone(phone);
      setPhone("");
    } catch (err) {
      console.error("CGM callback request failed:", err);
      setError("Unable to submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-4 bg-gradient-to-b from-white via-[#f8faff] to-white relative overflow-hidden select-none">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">

        {/* ================= PART 1: CGM + COACH OUTCOME STORIES ================= */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-9 pb-5 border-b border-slate-200/70">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[11px] sm:text-xs tracking-widest uppercase bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full">
                <TrendingUp size={13} className="text-emerald-600" />
                <span className="text-emerald-800">Real CGM + Coach Results</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Higher <span className="text-[#3d3f96]">Time-in-Range</span>, Better Energy
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm md:text-base font-normal max-w-2xl">
                See how combining painless 14-day CGM sensors with daily coach guidance helped users flatten sugar spikes.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 shadow-sm px-4 py-2.5 rounded-xl self-start md:self-end shrink-0">
              <Activity size={15} className="text-emerald-600" />
              <span className="text-xs font-extrabold text-slate-800">
                Avg. +32% Time-in-Range Gain
              </span>
            </div>
          </div>

          {/* 3 Stories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {CGM_STORIES.map((story) => (
              <article
                key={story.id}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Top Metric Pill + Timeframe */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/80 text-emerald-700 px-3 py-1.5 rounded-xl">
                      <TrendingUp size={15} className="text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-[9px] font-bold uppercase tracking-wider block leading-none text-emerald-600">
                          {story.metricLabel}
                        </span>
                        <span className="text-xs font-black leading-tight">
                          {story.metricChange}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">
                      {story.timeframe}
                    </span>
                  </div>

                  {/* Rating + Verified */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(story.rating)].map((_, idx) => (
                        <Star key={idx} size={13} fill="currentColor" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3d3f96]">
                      <CheckCircle2 size={12} className="text-emerald-500" />
                      Verified CGM User
                    </span>
                  </div>

                  {/* Quote */}
                  <Quote size={20} className="text-indigo-100 mb-1" />
                  <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed mb-5">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {story.name},{" "}
                      <span className="text-slate-400 font-bold text-xs">
                        {story.age} yrs
                      </span>
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      {story.city}
                    </p>
                  </div>

                  <span className="text-[10px] font-bold text-[#3d3f96] bg-indigo-50 px-2.5 py-1 rounded-lg text-right">
                    {story.planUsed}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 font-medium mt-4">
            *Individual glucose trends and HbA1c improvements vary depending on adherence, diet, and clinical advice.
          </p>
        </div>

        {/* ================= PART 2: CGM & COACHING FAQS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Intro & Quick Links */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              <HelpCircle size={12} className="text-red-500" />
              CGM &amp; Coaching FAQs
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Got Questions About{" "}
              <span className="text-[#3d3f96]">CGM Sensors?</span>
            </h3>

            <p className="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
              Clear answers on sensor comfort, waterproofing, phone compatibility, and how your Diabetes Coach guides you every step of the way.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("cgm-devices")}
                className="inline-flex items-center gap-1.5 bg-white hover:bg-indigo-50 text-[#3d3f96] border border-indigo-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <Droplet size={13} />
                <span>Browse CGMs</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("coach-plans")}
                className="inline-flex items-center gap-1.5 bg-[#3d3f96] hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <span>View Coaches</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* Right Animated Accordion */}
          <div className="lg:col-span-8 space-y-3">
            {CGM_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-2xl border transition-colors duration-200 overflow-hidden ${
                    isOpen
                      ? "border-[#3d3f96]/40 shadow-md shadow-indigo-950/5"
                      : "border-slate-200/80 shadow-sm hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span
                      className={`text-xs sm:text-sm font-extrabold leading-snug ${
                        isOpen ? "text-[#3d3f96]" : "text-slate-900"
                      }`}
                    >
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-[#3d3f96]" : ""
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
      </div>
    </section>
  );
}

export default CgmOutcomesAndFaq;