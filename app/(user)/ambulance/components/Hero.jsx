"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Ambulance,
  PhoneCall,
  Navigation,
  ShieldCheck,
  Clock,
  Activity,
  ArrowRight,
  HeartPulse,
  Zap,
  Radio,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Sparkles,
  MapPin,
  X,
  Loader2,
  CheckCircle2
} from "lucide-react";

const EMERGENCY_PHONE = "+919876543210";
const FALLBACK_AMBULANCE_IMG =
  "https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=1200&auto=format&fit=crop";

const BANNERS = [
  {
    id: 1,
    badge: "Flagship Service",
    title: "Diabetic Emergency ICU on Wheels",
    subtitle:
      "Dedicated critical-care unit for severe hypoglycemia, DKA & sudden blood sugar crises.",
    stats: "10–12 Min",
    statsLabel: "Average GPS Arrival",
    image:
      "https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=1200&auto=format&fit=crop",
    features: [
      "IV Glucose & Insulin Stabilization",
      "Continuous Glucose & Vitals Telemetry",
      "On-Call Diabetologist Support",
      "Direct Hospital ER Handover"
    ],
    icon: Droplets
  },
  {
    id: 2,
    badge: "Advanced Life Support",
    title: "ACLS Cardiac & Critical Care Unit",
    subtitle:
      "Hospital-grade mobile ICU equipped with transport ventilators, defibrillators & oxygen.",
    stats: "100% ICU",
    statsLabel: "Mobile Life Support",
    image:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1200&auto=format&fit=crop",
    features: [
      "Transport Ventilator & Central Oxygen",
      "Multipara Cardiac & ECG Monitor",
      "ACLS Certified Paramedic Crew",
      "Live Emergency Physician Link"
    ],
    icon: HeartPulse
  },
  {
    id: 3,
    badge: "Zero Delay Protocol",
    title: "Green Corridor Rapid Response",
    subtitle:
      "Smart GPS dispatch with pre-arrival emergency room alerts for faster admission.",
    stats: "< 8 Mins",
    statsLabel: "Rapid Responder Units",
    image:
      "https://images.unsplash.com/photo-1583912267670-6575ad36248b?q=80&w=1200&auto=format&fit=crop",
    features: [
      "GPS Nearest Unit Auto-Routing",
      "Pre-Admission Hospital ER Alert",
      "Point-of-Care Sugar & Lactate Check",
      "24x7 Family Live Tracking Link"
    ],
    icon: Zap
  }
];

const TICKER_ITEMS = [
  { label: "24x7 Live GPS Dispatch", icon: Navigation },
  { label: "Diabetic Coma & DKA Stabilization Kits", icon: Droplets },
  { label: "10–12 Min Rapid Response Target", icon: Zap },
  { label: "Direct Admission to 250+ Partner Hospitals", icon: ShieldCheck },
  { label: "Point-of-Care Blood Sugar & ECG Labs", icon: Activity },
  { label: "ACLS Certified Paramedics Onboard", icon: HeartPulse }
];

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userCity, setUserCity] = useState("Delhi NCR, Mumbai & Bengaluru");

  // Quick Dispatch Modal States
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [pickupCity, setPickupCity] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyType, setEmergencyType] = useState(BANNERS[0].title);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dispatched, setDispatched] = useState(false);

  const touchStartX = useRef(null);

  // Read saved city from Navbar localStorage safely on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCity = localStorage.getItem("userLocationName");
      if (savedCity && savedCity !== "Detecting...") {
        setUserCity(savedCity);
        setPickupCity(savedCity);
      }
    }
  }, []);

  // Auto-play timer (pauses on hover or when modal is open)
  useEffect(() => {
    if (isPaused || isDispatchModalOpen) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, isDispatchModalOpen]);

  // Escape key closes modal
  useEffect(() => {
    if (!isDispatchModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsDispatchModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDispatchModalOpen]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % BANNERS.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  const openDispatchModal = (bannerTitle) => {
    setEmergencyType(bannerTitle || BANNERS[currentSlide].title);
    setDispatched(false);
    setFormError("");
    setIsDispatchModalOpen(true);
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      // TODO: Connect your ambulance dispatch API endpoint here, e.g.:
      // await UserAPI.requestAmbulanceDispatch({ phone, pickupCity, emergencyType });
      await new Promise((res) => setTimeout(res, 700));
      setDispatched(true);
    } catch (err) {
      console.error("Dispatch request failed:", err);
      setFormError("Unable to submit online. Please call 24x7 Helpline directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentBanner = BANNERS[currentSlide];
  const BannerIcon = currentBanner.icon;

  return (
    <section className="relative w-full lg:min-h-[calc(100vh-72px)] flex flex-col justify-between overflow-hidden bg-[#F8FAFC] select-none">
      {/* ========================================================
          1. TOP LIVE EMERGENCY ALERT BAR
         ======================================================== */}
      <div className="w-full bg-gradient-to-r from-red-700 via-red-600 to-rose-700 text-white px-4 py-2 shadow-sm relative z-30">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-300" />
            </span>
            <span className="font-black uppercase text-[10px] bg-black/25 px-2 py-0.5 rounded border border-white/20 shrink-0">
              24x7 Live
            </span>
            <p className="text-red-50 truncate text-xs font-medium">
              Critical Care &amp; Diabetic Ambulances active in{" "}
              <strong className="text-white underline decoration-amber-300">
                {userCity}
              </strong>
            </p>
          </div>

          <a
            href={`tel:${EMERGENCY_PHONE}`}
            className="hidden md:inline-flex items-center gap-1.5 font-bold hover:text-amber-200 transition-colors shrink-0 text-xs"
          >
            <Radio size={14} className="text-amber-300" />
            <span>Helpline: 1800-DIABETES</span>
          </a>
        </div>
      </div>

      {/* ========================================================
          2. MAIN HERO HEADER + ROTATING SHOWCASE BANNER
         ======================================================== */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 w-full z-10 relative flex-1 flex flex-col justify-center py-6 sm:py-8">
        {/* Top Title + Direct 1-Tap Call Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-7">
          <div>
            <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1 rounded-full mb-2.5 shadow-sm">
              <Sparkles size={13} className="text-red-600" />
              <span className="text-[10px] sm:text-[11px] font-black text-red-700 uppercase tracking-widest">
                24x7 Specialized Emergency Fleet
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Diabetes Wala{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-600 to-[#3d3f96]">
                On Wheels.
              </span>
            </h1>
          </div>

          {/* Emergency Direct Call Button */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${EMERGENCY_PHONE}`}
              className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-2xl shadow-lg shadow-red-600/25 transition-all hover:-translate-y-0.5 active:scale-95 group w-full sm:w-auto justify-center sm:justify-start"
            >
              <div className="bg-white/20 p-2 rounded-xl group-hover:scale-105 transition-transform">
                <PhoneCall size={18} />
              </div>
              <div className="text-left">
                <p className="text-[9px] uppercase font-black text-red-100 tracking-widest leading-none">
                  1-Tap Emergency Call
                </p>
                <p className="text-sm sm:text-base font-black tracking-tight mt-0.5">
                  +91 98765 43210
                </p>
              </div>
            </a>
          </div>
        </div>

        {/* ========================================================
            3. DYNAMIC ROTATING SLIDE BANNER (Zero Mobile Clipping)
           ======================================================== */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-slate-950"
        >
          {/* Auto-Rotation Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-white/15 z-30">
            <motion.div
              key={`${currentSlide}-${isPaused}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isPaused ? 0 : 1 }}
              transition={{ duration: 5, ease: "linear" }}
              className="w-full h-full origin-left bg-gradient-to-r from-red-500 via-rose-400 to-amber-300"
            />
          </div>

          {/* Slide Background Layer */}
          <div className="absolute inset-0 z-0">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentBanner.image}
                src={currentBanner.image}
                alt={currentBanner.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_AMBULANCE_IMG;
                }}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 0.34, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950 via-slate-950/90 to-[#1e2058]/70" />
          </div>

          {/* Natural-Flow Slide Content Container (Never Clips on Mobile) */}
          <div className="relative z-10 min-h-[380px] sm:min-h-[420px] lg:min-h-[430px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-full flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 p-5 pb-16 sm:p-8 sm:pb-16 md:px-16 lg:px-20 lg:py-10"
              >
                {/* Left Content */}
                <div className="max-w-2xl space-y-4 text-white">
                  <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full">
                    <BannerIcon size={15} className="text-red-400" />
                    <span className="text-[11px] font-bold tracking-wider uppercase text-slate-100">
                      {currentBanner.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-[2.75rem] font-black tracking-tight leading-tight">
                      {currentBanner.title}
                    </h2>
                    <p className="text-xs sm:text-sm md:text-base text-slate-300 font-medium leading-relaxed">
                      {currentBanner.subtitle}
                    </p>
                  </div>

                  {/* Bullet Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {currentBanner.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200"
                      >
                        <ShieldCheck
                          size={15}
                          className="text-emerald-400 shrink-0"
                        />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Dual Actions inside Banner */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => openDispatchModal(currentBanner.title)}
                      className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm px-5 sm:px-6 py-3.5 rounded-xl shadow-lg shadow-red-950/30 transition-all cursor-pointer active:scale-95"
                    >
                      <Ambulance size={18} />
                      <span>BOOK THIS AMBULANCE</span>
                      <ArrowRight size={15} />
                    </button>

                    <div className="flex items-center gap-1.5 text-slate-300 text-xs font-medium">
                      <Clock size={14} className="text-amber-400 shrink-0" />
                      <span>Live GPS tracking included</span>
                    </div>
                  </div>
                </div>

                {/* Right Stats Glass Card */}
                <div className="flex items-center justify-start lg:justify-end shrink-0">
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-5 sm:p-6 rounded-3xl shadow-2xl text-center w-full sm:w-auto sm:min-w-[230px]">
                    <div className="w-11 h-11 mx-auto bg-red-600/30 border border-red-400/40 rounded-2xl flex items-center justify-center text-red-400 mb-2.5">
                      <Activity size={22} />
                    </div>
                    <p className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {currentBanner.stats}
                    </p>
                    <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mt-1">
                      {currentBanner.statsLabel}
                    </p>
                    <div className="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Ready for Deployment</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Side Arrows (Clear of text due to md:px-16 lg:px-20) */}
          <button
            type="button"
            onClick={handlePrev}
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-sm border border-white/20 transition-all hover:scale-110 cursor-pointer"
            aria-label="Previous Banner"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-sm border border-white/20 transition-all hover:scale-110 cursor-pointer"
            aria-label="Next Banner"
          >
            <ChevronRight size={20} />
          </button>

          {/* Bottom Control Bar (Dots + Mobile Arrows) */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Banner"
              className="md:hidden text-white/80 hover:text-white p-0.5 cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>

            <div className="flex items-center gap-1.5">
              {BANNERS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    currentSlide === idx
                      ? "w-7 h-2 bg-gradient-to-r from-red-500 to-amber-400"
                      : "w-2 h-2 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Banner"
              className="md:hidden text-white/80 hover:text-white p-0.5 cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          4. INFINITE MOVING TICKER STRIP AT BOTTOM
         ======================================================== */}
      <div className="w-full bg-slate-900 text-white py-3 overflow-hidden border-t border-slate-800 relative z-20">
        <style>{`
          @keyframes ambulanceTickerScroll {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          .ambulance-ticker-track {
            display: flex;
            width: max-content;
            animation: ambulanceTickerScroll 30s linear infinite;
          }
          .ambulance-ticker-wrap:hover .ambulance-ticker-track {
            animation-play-state: paused;
          }
        `}</style>

        <div className="ambulance-ticker-wrap relative overflow-hidden">
          <div className="ambulance-ticker-track items-center">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => {
              const TickerIcon = item.icon;
              return (
                <div
                  key={i}
                  className="inline-flex items-center gap-2 px-5 sm:px-7 text-xs sm:text-sm font-bold tracking-wide text-slate-200 whitespace-nowrap shrink-0"
                >
                  <TickerIcon size={14} className="text-red-400 shrink-0" />
                  <span>{item.label}</span>
                  <span className="text-red-500 ml-3 font-black">•</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ========================================================
          5. QUICK AMBULANCE DISPATCH MODAL
         ======================================================== */}
      {isDispatchModalOpen && (
        <div
          onClick={() => setIsDispatchModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setIsDispatchModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-red-500 hover:text-white text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-3">
              <Ambulance size={12} />
              Rapid GPS Dispatch
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-1">
              Request Ambulance Now
            </h3>
            <p className="text-xs font-medium text-slate-500 mb-5">
              Unit:{" "}
              <span className="font-bold text-[#3d3f96]">{emergencyType}</span>
            </p>

            {dispatched ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3">
                <CheckCircle2 size={32} className="text-emerald-500 mx-auto" />
                <div>
                  <p className="text-sm font-black text-slate-900">
                    Dispatch Alert Sent!
                  </p>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    Our emergency coordinator is calling{" "}
                    <span className="font-bold">+91 {phone}</span> right away to confirm exact pickup pin.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <a
                    href={`tel:${EMERGENCY_PHONE}`}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    <PhoneCall size={14} />
                    Call Helpline Directly
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsDispatchModalOpen(false)}
                    className="w-full border border-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleDispatchSubmit}
                className="space-y-3.5"
                noValidate
              >
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                    Pickup City / Landmark
                  </label>
                  <div className="relative">
                    <MapPin
                      size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={pickupCity}
                      onChange={(e) => setPickupCity(e.target.value)}
                      placeholder="Enter pickup area or landmark"
                      className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                    Emergency Contact Number *
                  </label>
                  <div className="flex items-center border border-slate-200 rounded-xl px-3.5 focus-within:border-red-500">
                    <span className="text-xs font-black text-slate-500 pr-2.5 border-r border-slate-200">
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
                        if (formError) setFormError("");
                      }}
                      placeholder="10-digit mobile number"
                      className="w-full pl-3 py-3 text-xs font-bold text-slate-800 focus:outline-none"
                    />
                  </div>
                  {formError && (
                    <p className="text-[11px] font-bold text-red-500 mt-1.5">
                      {formError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Ambulance size={15} />
                      Confirm Priority Callback
                    </>
                  )}
                </button>

                <div className="text-center pt-1">
                  <a
                    href={`tel:${EMERGENCY_PHONE}`}
                    className="text-[11px] font-bold text-[#3d3f96] hover:text-red-600 hover:underline inline-flex items-center gap-1"
                  >
                    <PhoneCall size={12} />
                    Or call 24x7 desk directly: +91 98765 43210
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;