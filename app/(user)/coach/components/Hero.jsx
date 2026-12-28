"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplet,
  Loader2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingDown,
  Users,
  X
} from "lucide-react";

const HERO_CGM_IMAGE =
  "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1000&auto=format&fit=crop";

const FALLBACK_CGM_IMAGE =
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1000&auto=format&fit=crop";

const INTEREST_OPTIONS = [
  { id: "both", label: "CGM Device + Coach Plan" },
  { id: "cgm", label: "CGM Sensor Device Only" },
  { id: "coach", label: "Dedicated Diabetes Coach" }
];

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (custom) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.1,
      type: "spring",
      stiffness: 110,
      damping: 22
    }
  })
};

function Hero({ onExploreClick }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInterest, setSelectedInterest] = useState("both");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Close modal on Escape key
  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const handleExplore = () => {
    if (typeof onExploreClick === "function") {
      onExploreClick();
      return;
    }
    const target =
      document.getElementById("cgm-devices") ||
      document.getElementById("coach-plans");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      setIsModalOpen(true);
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
      // TODO: Connect your backend endpoint here, e.g.:
      // await UserAPI.requestCgmCoachCallback({ phone, interest: selectedInterest });
      await new Promise((res) => setTimeout(res, 650));
      setSubmitted(true);
    } catch (err) {
      console.error("CGM & Coach enquiry error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openModal = () => {
    setSubmitted(false);
    setError("");
    setIsModalOpen(true);
  };

  return (
    <section className="relative w-full min-h-[calc(100vh-72px)] bg-gradient-to-b from-[#f8fbff] via-white to-[#f8fafc] overflow-hidden flex items-center pt-24 pb-16 lg:py-20 antialiased">
      {/* Subtle Ambient Background Effects */}
      <div className="absolute -top-24 right-0 w-[560px] h-[560px] bg-indigo-100/55 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 -left-24 w-[420px] h-[420px] bg-emerald-100/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_65%,transparent_100%)] opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">

        {/* ================= LEFT COLUMN: CONTENT & ACTIONS (7 Cols) ================= */}
        <div className="lg:col-span-7 flex flex-col text-left">
          {/* Top Status Pill */}
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center gap-2.5 mb-5 select-none"
          >
            <div className="inline-flex items-center gap-2 bg-white border border-indigo-100 px-3.5 py-1.5 rounded-full shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] sm:text-[11px] font-black text-[#3d3f96] uppercase tracking-wider">
                24x7 CGM Sensors &amp; Dedicated Diabetes Coach
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-100 px-3 py-1.5 rounded-full text-[11px] font-extrabold text-red-600">
              <Sparkles size={12} />
              Zero Finger-Pricks
            </div>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-3xl sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-black text-slate-900 leading-[1.09] tracking-tight mb-4"
          >
            Live Sugar Insights, <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] via-[#5053b5] to-red-500">
              Guided by Your Coach.
            </span>
          </motion.h1>

          {/* Value Proposition Subheadline */}
          <motion.p
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mb-6 leading-relaxed font-medium"
          >
            Track how every Indian meal, walk, and medication affects your glucose in real time using clinical CGM sensors—paired with a personal Diabetes Coach who helps lower your HbA1c sustainably.
          </motion.p>

          {/* Dual Feature Highlights (CGM Device + Diabetes Coach) */}
          <motion.div
            custom={3}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7 max-w-2xl"
          >
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center shrink-0">
                <Smartphone size={20} />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  14-Day Painless CGM Patch
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5 leading-snug">
                  Water-resistant sensor with minute-by-minute smartphone glucose alerts.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  1-on-1 Human Diabetes Coach
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5 leading-snug">
                  Daily food-spike feedback, habit plans &amp; doctor-synced weekly check-ins.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            custom={4}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-8 select-none"
          >
            <button
              type="button"
              onClick={handleExplore}
              className="bg-[#3d3f96] hover:bg-red-500 text-white px-7 py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-indigo-900/15 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95 group"
            >
              <span>Explore CGM &amp; Coach Plans</span>
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>

            <button
              type="button"
              onClick={openModal}
              className="bg-white hover:bg-indigo-50/70 text-[#3d3f96] border border-indigo-200 hover:border-[#3d3f96] px-6 py-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <PhoneCall size={16} className="text-red-500" />
              <span>Book Free Coach Call</span>
            </button>
          </motion.div>

          {/* Trust Bar */}
          <motion.div
            custom={5}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-200/80 select-none max-w-2xl"
          >
            <div className="flex items-center gap-2">
              <div className="bg-indigo-50 text-[#3d3f96] p-1.5 rounded-lg shrink-0">
                <Activity size={15} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 leading-tight">
                  1,440 Scans/Day
                </p>
                <p className="text-[10px] text-slate-500">Auto CGM tracking</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg shrink-0">
                <TrendingDown size={15} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 leading-tight">
                  Time-in-Range
                </p>
                <p className="text-[10px] text-slate-500">Spike control focus</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-red-50 text-red-500 p-1.5 rounded-lg shrink-0">
                <ShieldCheck size={15} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 leading-tight">
                  Clinical Devices
                </p>
                <p className="text-[10px] text-slate-500">100% genuine kits</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-amber-50 text-amber-600 p-1.5 rounded-lg shrink-0">
                <Clock size={15} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 leading-tight">
                  Quick Setup
                </p>
                <p className="text-[10px] text-slate-500">Guided onboarding</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================= RIGHT COLUMN: LIVE CGM + COACH VISUAL (5 Cols) ================= */}
        <div className="lg:col-span-5 relative flex justify-center lg:justify-end select-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[420px] lg:max-w-[460px]"
          >
            {/* Main Visual Card */}
            <div className="relative rounded-[2.25rem] sm:rounded-[3rem] overflow-hidden border-[8px] border-white shadow-[0_28px_70px_rgba(15,23,42,0.14)] aspect-[4/4.7] bg-slate-100">
              <img
                src={HERO_CGM_IMAGE}
                alt="Continuous Glucose Monitoring sensor and dedicated diabetes coaching"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_CGM_IMAGE;
                }}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

              {/* Top-Left Live Sensor Tag */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl shadow-md border border-white/70 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider leading-none">
                    CGM Sensor Active
                  </p>
                  <p className="text-xs font-black text-slate-900 mt-0.5">
                    Day 6 of 14 · Synced
                  </p>
                </div>
              </div>

              {/* Bottom Glass Dashboard: Live Glucose Curve + Coach Message */}
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 shadow-xl border border-white/80 space-y-3">
                {/* Glucose Reading Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Droplet size={18} className="fill-emerald-500/20" />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-black text-slate-900 leading-none">
                          118
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          mg/dL
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-emerald-600 mt-0.5">
                        In Target Range · Steady
                      </p>
                    </div>
                  </div>

                  <span className="bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-2.5 py-1 rounded-xl text-[10px] font-black">
                    84% TIR ↑
                  </span>
                </div>

                {/* Mini Smooth Glucose Trend SVG */}
                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl px-3 py-2">
                  <svg
                    viewBox="0 0 260 44"
                    className="w-full h-9 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 0 28 C 30 28, 45 14, 75 18 C 105 22, 125 32, 155 24 C 185 16, 210 12, 260 18"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="260" cy="18" r="4.5" fill="#3d3f96" />
                  </svg>
                </div>

                {/* Coach Note */}
                <div className="flex items-start gap-2.5 pt-1 border-t border-slate-100">
                  <div className="w-7 h-7 rounded-lg bg-[#3d3f96] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <MessageCircle size={13} />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                    <span className="font-black text-[#3d3f96]">Coach Tip:</span>{" "}
                    Great post-lunch stability! Your 15-min walk kept the spike under 135 mg/dL.
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Top-Right Coach Badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-4 -right-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-slate-100 items-center gap-2.5 z-20"
            >
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                <CheckCircle2 size={17} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider leading-none">
                  Guided Care
                </p>
                <p className="text-xs font-black text-slate-900 mt-0.5">
                  Daily Coach Sync
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ================= FREE COACH & CGM CALLBACK MODAL ================= */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-red-500 hover:text-white text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-3">
              <Sparkles size={11} className="text-red-500" />
              Free CGM &amp; Coach Guidance
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-1">
              Talk to a Diabetes Coach
            </h3>
            <p className="text-xs font-medium text-slate-500 mb-5">
              Choose what you are looking for and get a quick callback on CGM pricing, sensor setup, and coaching plans.
            </p>

            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3">
                <CheckCircle2 size={32} className="text-emerald-500 mx-auto" />
                <div>
                  <p className="text-sm font-black text-slate-900">
                    Callback Scheduled!
                  </p>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    Our Diabetes Coach team will reach out to{" "}
                    <span className="font-bold">+91 {phone}</span> shortly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-[#3d3f96] text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleCallbackSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">
                    I am interested in
                  </label>
                  <div className="space-y-2">
                    {INTEREST_OPTIONS.map((opt) => {
                      const active = selectedInterest === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedInterest(opt.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                            active
                              ? "border-[#3d3f96] bg-indigo-50/70 text-[#3d3f96]"
                              : "border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <CheckCircle2 size={14} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="flex items-center border border-slate-200 rounded-xl px-3.5 focus-within:border-[#3d3f96]">
                    <span className="text-xs font-black text-slate-500 pr-2.5 border-r border-slate-200">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                        if (error) setError("");
                      }}
                      placeholder="10-digit mobile number"
                      className="w-full pl-3 py-3 text-xs font-bold text-slate-800 focus:outline-none"
                    />
                  </div>
                  {error && (
                    <p className="text-[11px] font-bold text-red-500 mt-1.5">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#3d3f96] hover:bg-red-500 disabled:opacity-70 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <PhoneCall size={14} />
                      Request Free Consultation
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Hero;