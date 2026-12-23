"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

const FALLBACK_BANNER_IMG =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop";

// Non-medicine promotional banners (Clinics, Labs, Consultation, Emergency, Wellness)
// Tip: Omit `tag`/`title`/`subtitle` if you use designed .webp posters that already have text inside the image.
const DEFAULT_BANNERS = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1000&auto=format&fit=crop",
    alt: "Home Blood Sample Collection & HbA1c Diagnostics",
    link: "/clinic/allclinics?facility=lab",
    tag: "Home Diagnostics",
    title: "HbA1c & Full Body Health Checkup",
    subtitle: "60-min doorstep sample pickup · Same-day digital reports",
    tagClass: "bg-[#3d3f96] text-white",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1000&auto=format&fit=crop",
    alt: "100+ Certified OPD and IPD Partner Clinics",
    link: "/clinic/allclinics",
    tag: "100+ Clinics Network",
    title: "Book Verified OPD & IPD Clinics Nearby",
    subtitle: "Senior Diabetologists, day-care beds & cashless TPA",
    tagClass: "bg-emerald-600 text-white",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1000&auto=format&fit=crop",
    alt: "Online Doctor and Dietitian Consultation",
    link: "/clinic/allclinics?service=opd",
    tag: "Tele-Consultation",
    title: "Video Consult a Specialist in 15 Mins",
    subtitle: "Endocrinologists, physicians & diabetic dietitians",
    tagClass: "bg-amber-400 text-slate-950",
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=1000&auto=format&fit=crop",
    alt: "24x7 Emergency & Stabilization Care",
    link: "/clinic/allclinics?emergency=true",
    tag: "24x7 Acute Care",
    title: "Find Nearest 24x7 Emergency Clinic",
    subtitle: "Immediate triage for sugar spikes, BP & urgent care",
    tagClass: "bg-red-500 text-white",
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop",
    alt: "Personalized Diabetic Nutrition and Lifestyle Program",
    link: "/clinic/allclinics?speciality=diet-nutrition",
    tag: "Care Program",
    title: "3-Month Sugar Control & Diet Plan",
    subtitle: "Custom Indian meal charts & regular follow-ups",
    tagClass: "bg-slate-900 text-white",
  },
];

function AddBanners({ banners = DEFAULT_BANNERS, autoPlayMs = 4500 }) {
  const bannerData =
    Array.isArray(banners) && banners.length > 0 ? banners : DEFAULT_BANNERS;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const total = bannerData.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-play interval (pauses on hover)
  useEffect(() => {
    if (isPaused || total <= 1) return;
    const interval = setInterval(() => {
      nextSlide();
    }, autoPlayMs);
    return () => clearInterval(interval);
  }, [nextSlide, isPaused, autoPlayMs, total]);

  // Touch swipe handlers for mobile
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

  // Calculate position of each slide relative to currentIndex
  const getSlideConfig = (index) => {
    const diff = (index - currentIndex + total) % total;

    if (diff === 0) {
      return {
        x: "0%",
        scale: 1,
        opacity: 1,
        zIndex: 20,
        pointerEvents: "auto",
        isClickableToNav: false,
      };
    }
    if (diff === 1 || (total === 2 && diff === 1)) {
      return {
        x: "72%",
        scale: 0.86,
        opacity: 0.55,
        zIndex: 10,
        pointerEvents: "auto",
        isClickableToNav: true,
      };
    }
    if (diff === total - 1) {
      return {
        x: "-72%",
        scale: 0.86,
        opacity: 0.55,
        zIndex: 10,
        pointerEvents: "auto",
        isClickableToNav: true,
      };
    }

    return {
      x: diff > 1 ? "120%" : "-120%",
      scale: 0.7,
      opacity: 0,
      zIndex: 0,
      pointerEvents: "none",
      isClickableToNav: false,
    };
  };

  return (
    <section
      className="relative z-10 w-full lg:h-[30vh] lg:min-h-[210px] bg-white border-b border-slate-200/70 py-4 lg:py-2 flex flex-col justify-center overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-width wrapper to contain peeking side banners */}
      <div className="w-full relative">
        {/* =====================================================================
            CENTERED CAROUSEL STAGE
            Sized cleanly to fit inside 30vh on desktop while staying sharp on mobile
           ===================================================================== */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative mx-auto w-[86%] sm:w-[72%] md:w-[60%] lg:w-[50%] max-w-[780px] aspect-[3.1/1] lg:aspect-auto lg:h-[22vh] lg:min-h-[155px] lg:max-h-[215px]"
        >
          {bannerData.map((banner, index) => {
            const config = getSlideConfig(index);
            const isActive = index === currentIndex;
            const hasOverlayContent = Boolean(banner.title || banner.tag);

            const slideInner = (
              <div className="relative w-full h-full">
                <img
                  src={banner.image || FALLBACK_BANNER_IMG}
                  alt={banner.alt || banner.title || "Featured banner"}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_BANNER_IMG;
                  }}
                  className="w-full h-full object-cover object-center pointer-events-none"
                />

                {/* Optional clean editorial overlay (auto-hidden if pure graphic poster) */}
                {hasOverlayContent && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/50 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between pointer-events-none">
                      <div className="flex items-center justify-between gap-2">
                        {banner.tag && (
                          <span
                            className={`inline-block px-2.5 py-0.5 sm:py-1 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-xs ${
                              banner.tagClass || "bg-[#3d3f96] text-white"
                            }`}
                          >
                            {banner.tag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <div className="max-w-[82%] text-white">
                          {banner.title && (
                            <h3 className="text-sm sm:text-base md:text-lg font-black leading-tight line-clamp-1">
                              {banner.title}
                            </h3>
                          )}
                          {banner.subtitle && (
                            <p className="text-[10px] sm:text-xs font-medium text-slate-200 line-clamp-1 mt-0.5">
                              {banner.subtitle}
                            </p>
                          )}
                        </div>

                        {isActive && (
                          <span className="hidden sm:inline-flex w-8 h-8 rounded-xl bg-white/95 text-[#3d3f96] items-center justify-center shrink-0 shadow-sm">
                            <ArrowRight size={15} />
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );

            return (
              <motion.div
                key={banner.id || index}
                animate={{
                  x: config.x,
                  scale: config.scale,
                  opacity: config.opacity,
                  zIndex: config.zIndex,
                }}
                transition={{
                  duration: 0.5,
                  ease: [0.25, 1, 0.5, 1],
                }}
                onClick={() => {
                  if (config.isClickableToNav) {
                    setCurrentIndex(index);
                  }
                }}
                className={`absolute inset-0 w-full h-full rounded-2xl md:rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] bg-white ${
                  config.isClickableToNav ? "cursor-pointer hover:opacity-75" : ""
                }`}
                style={{ pointerEvents: config.pointerEvents }}
              >
                {isActive && banner.link ? (
                  <Link href={banner.link} className="block w-full h-full cursor-pointer">
                    {slideInner}
                  </Link>
                ) : (
                  slideInner
                )}
              </motion.div>
            );
          })}

          {/* Left Arrow Button (Anchored to center banner) */}
          {total > 1 && (
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="absolute -left-4 sm:-left-5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#3d3f96] hover:text-red-500 shadow-[0_4px_16px_rgba(0,0,0,0.15)] border border-slate-200 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              <ChevronLeft size={20} className="stroke-[2.5] -translate-x-[1px]" />
            </button>
          )}

          {/* Right Arrow Button (Anchored to center banner) */}
          {total > 1 && (
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Slide"
              className="absolute -right-4 sm:-right-5 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#3d3f96] hover:text-red-500 shadow-[0_4px_16px_rgba(0,0,0,0.15)] border border-slate-200 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              <ChevronRight size={20} className="stroke-[2.5] translate-x-[1px]" />
            </button>
          )}
        </div>

        {/* Soft edge fade masks on outer screen edges */}
        <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-r from-white via-white/80 to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-20 bg-gradient-to-l from-white via-white/80 to-transparent z-20 pointer-events-none" />
      </div>

      {/* --- PAGINATION DOTS --- */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3 sm:mt-4">
          {bannerData.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`transition-all duration-300 rounded-full h-1.5 cursor-pointer ${
                currentIndex === idx
                  ? "w-6 bg-[#3d3f96]"
                  : "w-1.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default AddBanners;