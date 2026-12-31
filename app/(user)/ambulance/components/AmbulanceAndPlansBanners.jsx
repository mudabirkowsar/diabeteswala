"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Ambulance,
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  HeartPulse,
  ShieldCheck,
  Sparkles
} from "lucide-react";

const FALLBACK_BANNER_IMG =
  "https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=900&auto=format&fit=crop";

// 7 landscape items for seamless 3D coverflow rotation (2 left + 1 center + 2 right visible)
const DEFAULT_BANNERS = [
  {
    id: "amb-icu",
    tag: "24x7 Ambulance",
    highlight: "10–12 Min Arrival",
    title: "Diabetic Emergency ICU on Wheels",
    subtitle: "Rapid glucose stabilization & GPS-tracked hospital ER handover",
    description:
      "Dedicated emergency unit equipped with IV dextrose, insulin infusion, and live vitals telemetry.",
    ctaText: "Book Ambulance",
    href: "/ambulance",
    image:
      "https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=1000&auto=format&fit=crop",
    icon: Ambulance,
    tagClass: "bg-red-500 text-white",
    highlightClass: "bg-white/95 text-red-600"
  },
  {
    id: "plan-care",
    tag: "Care Plan",
    highlight: "Save up to 40%",
    title: "3-Month Diabetes Control Plan",
    subtitle: "Specialist consultations, HbA1c panels & dietitian sync",
    description:
      "All-in-one care plan combining regular Diabetologist visits, lab panels, and medicine savings.",
    ctaText: "Explore Plans",
    href: "/care-program",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1000&auto=format&fit=crop",
    icon: ShieldCheck,
    tagClass: "bg-[#3d3f96] text-white",
    highlightClass: "bg-amber-300 text-slate-950"
  },
  {
    id: "amb-acls",
    tag: "ACLS Critical Care",
    highlight: "Ventilator Ready",
    title: "Cardiac & Intercity ICU Ambulance",
    subtitle: "Mobile ICU with transport ventilators, AED & central oxygen",
    description:
      "Hospital-grade life support ambulances staffed by ACLS-certified paramedics for critical transfers.",
    ctaText: "View ICU Fleet",
    href: "/ambulance",
    image:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1000&auto=format&fit=crop",
    icon: HeartPulse,
    tagClass: "bg-red-600 text-white",
    highlightClass: "bg-emerald-400 text-slate-950"
  },
  {
    id: "plan-cgm-coach",
    tag: "CGM + Coach",
    highlight: "Zero Finger-Pricks",
    title: "14-Day CGM & Personal Coach Plan",
    subtitle: "Live spike tracking paired with daily Indian meal coaching",
    description:
      "Wear a painless 14-day CGM sensor and get daily habit guidance from a certified Diabetes Coach.",
    ctaText: "View Coach Plans",
    href: "/coach",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1000&auto=format&fit=crop",
    icon: Droplet,
    tagClass: "bg-emerald-600 text-white",
    highlightClass: "bg-white/95 text-emerald-700"
  },
  {
    id: "amb-scheduled",
    tag: "Planned Transfer",
    highlight: "Pre-Book & Save",
    title: "Hospital Discharge & OPD Rides",
    subtitle: "Comfortable stretcher & wheelchair transport for seniors",
    description:
      "Stress-free scheduled rides for dialysis, OPD checkups, or bringing elderly patients home safely.",
    ctaText: "Schedule Ride",
    href: "/otherscreens/myambulancebookings",
    image:
      "https://images.unsplash.com/photo-1583912267670-6575ad36248b?q=80&w=1000&auto=format&fit=crop",
    icon: Clock,
    tagClass: "bg-[#3d3f96] text-white",
    highlightClass: "bg-white/95 text-[#3d3f96]"
  },
  {
    id: "plan-annual-lab",
    tag: "Annual Shield",
    highlight: "Home Pickup",
    title: "Complete Diabetic Lab & Family Plan",
    subtitle: "Quarterly HbA1c, kidney, lipid & retina screening packs",
    description:
      "Stay ahead of complications with scheduled 60-minute doorstep lab sample pickups all year.",
    ctaText: "View Lab Plans",
    href: "/labs",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1000&auto=format&fit=crop",
    icon: CalendarCheck,
    tagClass: "bg-slate-900 text-amber-300",
    highlightClass: "bg-white/95 text-slate-900"
  },
  {
    id: "amb-oxygen",
    tag: "Rapid Oxygen Unit",
    highlight: "24x7 Standby",
    title: "Home Oxygen & Emergency Triage",
    subtitle: "Point-of-care blood sugar, ECG & oxygen support on call",
    description:
      "Immediate doorstep stabilization before or during transfer to any of our 250+ partner hospitals.",
    ctaText: "Call or Book",
    href: "/ambulance",
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop",
    icon: ShieldCheck,
    tagClass: "bg-red-500 text-white",
    highlightClass: "bg-amber-300 text-slate-950"
  }
];

function AmbulanceAndPlansBanners({
  banners = DEFAULT_BANNERS,
  autoPlayMs = 2400,
  showTopLinks = true
}) {
  const items =
    Array.isArray(banners) && banners.length > 0 ? banners : DEFAULT_BANNERS;
  const total = items.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Continuous auto-rotation (pauses only when hovering card stage)
  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [isPaused, total, autoPlayMs, nextSlide]);

  // Touch swipe for mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  const getSignedOffset = (index) => {
    let diff = index - currentIndex;
    const half = Math.floor(total / 2);
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  };

  // 5-Card Landscape Coverflow Config (-2, -1, 0, +1, +2 visible; ±3 smoothly hidden)
  const getCardStyle = (offset) => {
    if (offset === 0) {
      return {
        x: "0%",
        scale: 1.06,
        rotateY: 0,
        opacity: 1,
        zIndex: 30,
        pointerEvents: "auto"
      };
    }
    if (Math.abs(offset) === 1) {
      return {
        x: `${offset * 96}%`,
        scale: 0.84,
        rotateY: offset > 0 ? -12 : 12,
        opacity: 0.9,
        zIndex: 20,
        pointerEvents: "auto"
      };
    }
    if (Math.abs(offset) === 2) {
      return {
        x: `${offset * 88}%`,
        scale: 0.72,
        rotateY: offset > 0 ? -18 : 18,
        opacity: 0.45,
        zIndex: 10,
        pointerEvents: "auto"
      };
    }

    return {
      x: `${offset > 0 ? 240 : -240}%`,
      scale: 0.6,
      rotateY: offset > 0 ? -22 : 22,
      opacity: 0,
      zIndex: 0,
      pointerEvents: "none"
    };
  };

  const activeItem = items[currentIndex];

  return (
    <section className="relative w-full py-12 sm:py-16 bg-gradient-to-b from-white via-[#f9faff] to-slate-50/90 overflow-hidden select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 relative">

        {/* ================= TOP CENTERED DYNAMIC TITLE & SUBTITLE ================= */}
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9 min-h-[82px] flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">
            <Sparkles size={11} />
            <span>Ambulances &amp; Care Plans</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
            >
              <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {activeItem.title}
              </h2>
              <p className="text-xs sm:text-sm md:text-base font-medium text-slate-500 mt-1">
                {activeItem.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ================= LANDSCAPE 3D COVERFLOW STAGE ================= */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{ perspective: "1300px" }}
          className="relative w-full flex items-center justify-center pt-3 pb-20 sm:pb-24"
        >
          {/* Subtle Floor Spotlight Glow Under Center Card */}
          <div
            aria-hidden="true"
            className="absolute bottom-12 left-1/2 -translate-x-1/2 w-72 sm:w-96 h-10 bg-red-500/15 blur-2xl rounded-full pointer-events-none"
          />

          {/* Landscape Center Reference Anchor Box */}
          <div className="relative w-[265px] sm:w-[345px] md:w-[390px] lg:w-[420px] aspect-[16/11]">
            {items.map((item, index) => {
              const offset = getSignedOffset(index);
              const styleConfig = getCardStyle(offset);
              const isCenter = offset === 0;
              const ItemIcon = item.icon || Ambulance;

              const cardFace = (
                <div className="relative w-full h-full">
                  {/* Main Landscape 3D Card */}
                  <div
                    className={`relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 transition-shadow duration-300 ${
                      isCenter
                        ? "ring-2 ring-red-500/35 shadow-[0_26px_55px_-12px_rgba(30,32,88,0.45)]"
                        : "shadow-[0_14px_28px_-10px_rgba(15,23,42,0.28)]"
                    }`}
                  >
                    <img
                      src={item.image || FALLBACK_BANNER_IMG}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_BANNER_IMG;
                      }}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />

                    {/* Dark Readability Gradient */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${
                        isCenter
                          ? "from-slate-950/95 via-slate-950/55 to-black/25"
                          : "from-slate-950/90 via-slate-950/40 to-black/15"
                      }`}
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm ${
                          item.tagClass || "bg-red-500 text-white"
                        }`}
                      >
                        <ItemIcon size={11} />
                        {item.tag}
                      </span>

                      {item.highlight && (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm ${
                            item.highlightClass || "bg-white text-slate-900"
                          }`}
                        >
                          {item.highlight}
                        </span>
                      )}
                    </div>

                    {/* Bottom Card Title, Description & CTA */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 text-white">
                      <h3 className="text-sm sm:text-lg md:text-xl font-black leading-tight line-clamp-1">
                        {item.title}
                      </h3>

                      <p
                        className={`text-[10px] sm:text-xs font-medium leading-snug mt-1 line-clamp-2 ${
                          isCenter ? "text-slate-200" : "text-slate-300/80"
                        }`}
                      >
                        {item.description}
                      </p>

                      {isCenter && (
                        <div className="mt-3 inline-flex items-center gap-1.5 bg-red-500 hover:bg-white text-white hover:text-[#3d3f96] px-3.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-md transition-colors">
                          <span>{item.ctaText}</span>
                          <ArrowRight size={12} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Glass-Floor Mirror Reflection Underneath */}
                  <div
                    aria-hidden="true"
                    className="mt-2 w-full h-12 sm:h-16 rounded-2xl sm:rounded-3xl overflow-hidden opacity-25 pointer-events-none"
                    style={{
                      transform: "scaleY(-1)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 78%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 78%)"
                    }}
                  >
                    <img
                      src={item.image || FALLBACK_BANNER_IMG}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_BANNER_IMG;
                      }}
                      className="w-full h-full object-cover object-bottom blur-[1px]"
                    />
                  </div>
                </div>
              );

              return (
                <motion.div
                  key={item.id}
                  animate={{
                    x: styleConfig.x,
                    scale: styleConfig.scale,
                    rotateY: styleConfig.rotateY,
                    opacity: styleConfig.opacity,
                    zIndex: styleConfig.zIndex
                  }}
                  transition={{
                    duration: 0.75,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  onClick={() => {
                    if (!isCenter) setCurrentIndex(index);
                  }}
                  style={{
                    pointerEvents: styleConfig.pointerEvents,
                    transformStyle: "preserve-3d"
                  }}
                  className="absolute inset-0 w-full h-full cursor-pointer"
                >
                  {isCenter ? (
                    <Link
                      href={item.href || "/ambulance"}
                      className="block w-full h-full"
                    >
                      {cardFace}
                    </Link>
                  ) : (
                    cardFace
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Left Circular Navigation Arrow */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous banner"
            className="absolute left-2 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/70 hover:bg-red-600 text-white backdrop-blur-sm shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Right Circular Navigation Arrow */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banner"
            className="absolute right-2 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/70 hover:bg-red-600 text-white backdrop-blur-sm shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronRight size={22} />
          </button>

          {/* Soft Outer Left & Right Edge Fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 lg:w-44 bg-gradient-to-r from-[#fafbff] via-[#fafbff]/85 to-transparent z-30" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 lg:w-44 bg-gradient-to-l from-[#fafbff] via-[#fafbff]/85 to-transparent z-30" />
        </div>

        {/* Bottom Dots + Quick Directory Links */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Select ${item.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentIndex === idx
                    ? "w-7 bg-red-500"
                    : "w-1.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          {showTopLinks && (
            <div className="flex items-center gap-4 text-xs font-extrabold">
              <Link
                href="/ambulance"
                className="text-red-600 hover:underline uppercase tracking-wider"
              >
                All Ambulances →
              </Link>
              <span className="text-slate-300">|</span>
              <Link
                href="/care-program"
                className="text-[#3d3f96] hover:underline uppercase tracking-wider"
              >
                All Care Plans →
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AmbulanceAndPlansBanners;