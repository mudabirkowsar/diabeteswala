"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Users,
  Video,
  Droplet,
  Utensils,
  HeartPulse,
  GraduationCap,
  Activity,
  Sparkles
} from "lucide-react";

const FALLBACK_COACH_IMG =
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=700&auto=format&fit=crop";

const COACH_PROGRAMS = [
  {
    id: "coach-1on1",
    tag: "1-on-1 Coach",
    title: "Personal Diabetes Coach",
    subtitle: "Daily habit tracking, spike reviews & doctor-synced support",
    description:
      "Work 1-on-1 with a dedicated coach who reviews your daily readings, tweaks routines, and keeps you accountable.",
    ctaText: "Book Coach",
    href: "/coach",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=800&auto=format&fit=crop",
    icon: Users,
    badgeClass: "bg-[#3d3f96] text-white"
  },
  {
    id: "coach-educator",
    tag: "Educator",
    title: "Certified Diabetes Educator",
    subtitle: "Insulin pen training, glucometer habits & hypo rescue rules",
    description:
      "Learn practical insulin dosing, safe low-sugar rescue steps, and confident daily self-care—no CGM required.",
    ctaText: "Find Educator",
    href: "/coach#coach-plans",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop",
    icon: Video,
    badgeClass: "bg-emerald-600 text-white"
  },
  {
    id: "coach-cgm",
    tag: "CGM + Coach",
    title: "14-Day CGM & Spike Coaching",
    subtitle: "Spot Indian meal spikes live with painless sensor guidance",
    description:
      "Pair 1,440 daily CGM readings with expert coaching to uncover which foods spike or stabilize your glucose.",
    ctaText: "Explore Combo",
    href: "/coach#cgm-devices",
    image:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop",
    icon: Droplet,
    badgeClass: "bg-red-500 text-white"
  },
  {
    id: "coach-diet",
    tag: "Meal Coach",
    title: "Indian Diabetic Diet Coaching",
    subtitle: "Enjoy ghar-ka-khana safely with low-GI portion swaps",
    description:
      "Get realistic Indian meal plans built around roti, dal, rice, and seasonal foods without giving up taste.",
    ctaText: "Get Meal Plan",
    href: "/food",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
    icon: Utensils,
    badgeClass: "bg-amber-400 text-slate-950"
  },
  {
    id: "coach-senior",
    tag: "Senior Care",
    title: "Elderly Care & Family Updates",
    subtitle: "Gentle bedside visits & weekly progress reports for parents",
    description:
      "Compassionate home or online coaching for senior parents with regular progress summaries for the whole family.",
    ctaText: "View Care",
    href: "/coach",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=800&auto=format&fit=crop",
    icon: HeartPulse,
    badgeClass: "bg-[#3d3f96] text-white"
  },
  {
    id: "coach-academy",
    tag: "Academy",
    title: "Become a Diabetes Coach",
    subtitle: "4-week live certification classes to join our expert panel",
    description:
      "Join live online training classes on CGM trends and Indian nutrition, earn certification, and consult with us.",
    ctaText: "Apply Now",
    href: "/coach",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=800&auto=format&fit=crop",
    icon: GraduationCap,
    badgeClass: "bg-red-500 text-white"
  },
  {
    id: "coach-reversal",
    tag: "Reversal",
    title: "Pre-Diabetes Reversal Plan",
    subtitle: "Early walking & nutrition protocols for borderline sugar",
    description:
      "Targeted 90-day lifestyle coaching designed to bring borderline HbA1c and fasting glucose back into range.",
    ctaText: "Start Plan",
    href: "/coach",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=800&auto=format&fit=crop",
    icon: Activity,
    badgeClass: "bg-emerald-600 text-white"
  }
];

function DiabetesCoachBanners({
  programs = COACH_PROGRAMS,
  autoPlayMs = 2200
}) {
  const items =
    Array.isArray(programs) && programs.length > 0 ? programs : COACH_PROGRAMS;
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

  // Continuous movement (pauses only when hovering the card stage)
  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [isPaused, total, autoPlayMs, nextSlide]);

  // Mobile swipe support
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
        x: `${offset * 105}%`,
        scale: 0.85,
        rotateY: offset > 0 ? -10 : 10,
        opacity: 0.92,
        zIndex: 20,
        pointerEvents: "auto"
      };
    }
    if (Math.abs(offset) === 2) {
      return {
        x: `${offset * 96}%`,
        scale: 0.78,
        rotateY: offset > 0 ? -14 : 14,
        opacity: 0.65,
        zIndex: 15,
        pointerEvents: "auto"
      };
    }
    if (Math.abs(offset) === 3) {
      return {
        x: `${offset * 90}%`,
        scale: 0.72,
        rotateY: offset > 0 ? -18 : 18,
        opacity: 0.28,
        zIndex: 10,
        pointerEvents: "auto"
      };
    }

    return {
      x: `${offset > 0 ? 330 : -330}%`,
      scale: 0.65,
      rotateY: 0,
      opacity: 0,
      zIndex: 0,
      pointerEvents: "none"
    };
  };

  const activeItem = items[currentIndex];

  return (
    <section className="relative w-full py-12 sm:py-16 bg-gradient-to-b from-[#f4f6fb] via-[#f8fafc] to-[#f1f5f9] overflow-hidden select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 relative">

        {/* ================= TOP CENTERED DYNAMIC TITLE & SUBTITLE ================= */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 min-h-[76px] flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#3d3f96] mb-1.5">
            <Sparkles size={12} className="text-red-500" />
            <span>Diabetes Coaching Programs</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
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

        {/* ================= COVERFLOW STAGE (Bigger Cards + Continuous Motion) ================= */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{ perspective: "1300px" }}
          className="relative w-full flex items-center justify-center pt-3 pb-20 sm:pb-24"
        >
          {/* Bigger Center Reference Anchor Box */}
          <div className="relative w-[215px] sm:w-[250px] md:w-[275px] lg:w-[295px] aspect-[3/3.9]">
            {items.map((item, index) => {
              const offset = getSignedOffset(index);
              const styleConfig = getCardStyle(offset);
              const isCenter = offset === 0;
              const ItemIcon = item.icon || Users;

              const cardFace = (
                <div className="relative w-full h-full">
                  {/* Main Vertical Poster Card */}
                  <div
                    className={`relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 transition-shadow duration-300 ${
                      isCenter
                        ? "ring-2 ring-[#3d3f96]/35 shadow-[0_26px_55px_-12px_rgba(30,32,88,0.48)]"
                        : "shadow-[0_14px_28px_-10px_rgba(15,23,42,0.28)]"
                    }`}
                  >
                    <img
                      src={item.image || FALLBACK_COACH_IMG}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_COACH_IMG;
                      }}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />

                    {/* Gradient Overlay for Crisp Readability */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${
                        isCenter
                          ? "from-[#141645]/95 via-slate-950/55 to-black/15"
                          : "from-slate-950/90 via-slate-950/35 to-transparent"
                      }`}
                    />

                    {/* Top Badge */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm ${
                          item.badgeClass || "bg-[#3d3f96] text-white"
                        }`}
                      >
                        <ItemIcon size={10} />
                        {item.tag}
                      </span>
                    </div>

                    {/* Bottom Card Title, Description & CTA */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 text-white">
                      <h3 className="text-sm sm:text-base md:text-lg font-black leading-snug line-clamp-2">
                        {item.title}
                      </h3>

                      <p
                        className={`text-[10px] sm:text-xs font-medium leading-snug mt-1.5 line-clamp-2 ${
                          isCenter ? "text-slate-200" : "text-slate-300/85"
                        }`}
                      >
                        {item.description}
                      </p>

                      {isCenter && (
                        <div className="mt-3 inline-flex items-center gap-1.5 bg-white text-[#3d3f96] hover:bg-amber-300 hover:text-slate-950 px-3 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-md transition-colors">
                          <span>{item.ctaText}</span>
                          <ArrowRight size={11} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Glass-Floor Mirror Reflection Underneath */}
                  <div
                    aria-hidden="true"
                    className="mt-2 w-full h-14 sm:h-20 rounded-2xl sm:rounded-3xl overflow-hidden opacity-30 pointer-events-none"
                    style={{
                      transform: "scaleY(-1)",
                      maskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 78%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 78%)"
                    }}
                  >
                    <img
                      src={item.image || FALLBACK_COACH_IMG}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_COACH_IMG;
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
                      href={item.href || "/coach"}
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
            aria-label="Previous program"
            className="absolute left-2 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-400/80 hover:bg-[#3d3f96] text-white backdrop-blur-sm shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Right Circular Navigation Arrow */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next program"
            className="absolute right-2 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-400/80 hover:bg-[#3d3f96] text-white backdrop-blur-sm shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronRight size={22} />
          </button>

          {/* Soft Outer Left & Right Fade Masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 lg:w-44 bg-gradient-to-r from-[#f5f7fb] via-[#f5f7fb]/85 to-transparent z-30" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 lg:w-44 bg-gradient-to-l from-[#f5f7fb] via-[#f5f7fb]/85 to-transparent z-30" />
        </div>

        {/* Bottom Subtle Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-1">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Select ${item.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentIndex === idx
                  ? "w-7 bg-[#3d3f96]"
                  : "w-1.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default DiabetesCoachBanners;