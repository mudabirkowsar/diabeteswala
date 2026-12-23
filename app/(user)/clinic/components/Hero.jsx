"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Stethoscope,
  ShieldCheck,
  ArrowRight,
  Building2,
  CheckCircle2,
  Users,
  Clock,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  ShieldAlert,
  BedDouble,
  FlaskConical
} from "lucide-react";

import UserAPI from "../../../services/UserAPI";

// --- BASE MEDIA HELPER ---
const BASE_SERVER_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";

const getMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const cleanPath = path.startsWith("/") ? path.substring(1) : path;
  return `${BASE_SERVER_URL}/${cleanPath}`;
};

const CLINIC_PLACEHOLDER =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=600&auto=format&fit=crop";
const DOC_PLACEHOLDER =
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=300&auto=format&fit=crop";

// --- TYPING PLACEHOLDER PHRASES ---
const TYPING_PHRASES = [
  "Diabetes & Endocrinology OPD...",
  "24x7 Emergency & IPD Care...",
  "HbA1c, Thyroid & Lab Checkups...",
  "Diabetic Foot & Wound Clinic...",
  "Senior Physicians Near You..."
];

const QUICK_CARE_LINKS = [
  {
    label: "OPD Consultations",
    icon: Stethoscope,
    href: "/clinic/allclinics",
    style: "hover:border-[#3d3f96] hover:text-[#3d3f96]"
  },
  {
    label: "IPD & Day-Care",
    icon: BedDouble,
    href: "/clinic/allclinics?service=ipd",
    style: "hover:border-[#3d3f96] hover:text-[#3d3f96]"
  },
  {
    label: "24x7 Emergency",
    icon: ShieldAlert,
    href: "/clinic/allclinics?emergency=true",
    style: "text-red-600 border-red-200 bg-red-50/70 hover:bg-red-500 hover:text-white hover:border-red-500"
  },
  {
    label: "Diagnostics & Lab",
    icon: FlaskConical,
    href: "/clinic/allclinics?speciality=diagnostics-kidney",
    style: "hover:border-[#3d3f96] hover:text-[#3d3f96]"
  }
];

// Spring transition configs
const springTransition = {
  type: "spring",
  stiffness: 100,
  damping: 20,
  mass: 1
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (custom) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.12,
      ...springTransition
    }
  })
};

export default function Hero() {
  const router = useRouter();

  // --- Search & Autocomplete States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // --- Typewriter States ---
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);

  // --- Smooth Typing Effect (runs only when input is empty & unfocused) ---
  useEffect(() => {
    if (searchQuery.trim().length > 0 || isInputFocused) return;

    const currentPhrase = TYPING_PHRASES[phraseIndex];
    let timeout;

    if (!isDeleting && charIndex < currentPhrase.length) {
      timeout = setTimeout(() => {
        setCharIndex((prev) => prev + 1);
      }, 55);
    } else if (!isDeleting && charIndex === currentPhrase.length) {
      timeout = setTimeout(() => {
        setIsDeleting(true);
      }, 1500);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => {
        setCharIndex((prev) => prev - 1);
      }, 28);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
    }

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, phraseIndex, searchQuery, isInputFocused]);

  const typedPlaceholder = TYPING_PHRASES[phraseIndex].slice(0, charIndex);

  // --- Fetch Search Suggestions from API ---
  const fetchSuggestions = useCallback(async (queryText) => {
    if (!queryText || queryText.trim().length < 2) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      setLoadingSuggestions(false);
      return;
    }

    setLoadingSuggestions(true);
    try {
      const response = await UserAPI.getClinicSearchSuggestions({
        query: queryText.trim(),
        limit: 8
      });

      if (response && response.success) {
        setSuggestions(response.data || []);
        setHighlightedIndex(-1);
        setIsDropdownOpen(true);
      } else {
        setSuggestions([]);
        setIsDropdownOpen(true);
      }
    } catch (err) {
      console.error("Error fetching clinic search suggestions:", err);
      setSuggestions([]);
    } finally {
      setLoadingSuggestions(false);
    }
  }, []);

  // Debounced Search Effect (250ms delay)
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    const timer = setTimeout(() => {
      fetchSuggestions(searchQuery);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, fetchSuggestions]);

  // Handle Outside Click to Close Dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // --- Navigate via redirectPath from API ---
  const handleSelectSuggestion = (item) => {
    const targetPath =
      item?.redirectPath || `/clinic/clinicdetail/${item?.id || item?._id}`;
    if (!targetPath) return;

    setIsDropdownOpen(false);
    router.push(targetPath);
  };

  // --- Form Submit / Primary CTA ---
  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (
      isDropdownOpen &&
      highlightedIndex >= 0 &&
      suggestions[highlightedIndex]
    ) {
      handleSelectSuggestion(suggestions[highlightedIndex]);
      return;
    }

    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
      return;
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      setIsDropdownOpen(false);
      router.push(`/clinic/allclinics?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/clinic/allclinics");
    }
  };

  // --- Keyboard Navigation in Dropdown ---
  const handleInputKeyDown = (e) => {
    if (!isDropdownOpen || suggestions.length === 0) {
      if (e.key === "Escape") setIsDropdownOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === "Escape") {
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <section className="relative w-full min-h-[calc(100vh-72px)] bg-[#f8fbff] overflow-hidden flex items-center pt-24 pb-16 lg:py-20">
      {/* --- PREMIUM BACKGROUND PATTERNS --- */}
      <div className="absolute top-0 right-0 w-full lg:w-[55%] h-full bg-gradient-to-bl from-blue-50/70 via-indigo-50/30 to-transparent rounded-bl-[100px] lg:rounded-bl-[200px] pointer-events-none z-0" />
      <div className="absolute top-1/4 left-10 w-[420px] h-[420px] bg-blue-200/20 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute bottom-10 right-1/4 w-[320px] h-[320px] bg-indigo-200/20 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none z-0" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center z-10 w-full">
        {/* --- LEFT SIDE: CONTENT & CLINIC SEARCH (Span 7/12) --- */}
        <div className="lg:col-span-7 flex flex-col justify-center text-left">
          {/* Tagline Badge */}
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2.5 bg-white/90 backdrop-blur-md border border-blue-100 px-3.5 py-2 rounded-2xl shadow-sm mb-6 w-fit select-none"
          >
            <div className="bg-gradient-to-br from-indigo-500 to-[#3d3f96] p-1.5 rounded-xl text-white">
              <Building2 size={13} />
            </div>
            <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              OPD • IPD • 24x7 Emergency Clinics
              <Sparkles size={12} className="text-amber-500 fill-amber-500" />
            </span>
          </motion.div>

          {/* Core Headline */}
          <motion.h1
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] font-black text-slate-900 leading-[1.08] mb-5 tracking-tight"
          >
            Complete Care Clinics <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] via-[#5053b5] to-red-500">
              Near Your Home.
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-sm sm:text-base md:text-lg text-slate-600 max-w-xl mb-7 leading-relaxed font-medium"
          >
            From scheduled OPD specialist consultations and in-house diagnostics to IPD admissions and 24x7 emergency care—certified treatment right in your neighborhood.
          </motion.p>

          {/* --- CLINIC SEARCH BAR WITH TYPING EFFECT & LIVE AUTO-SUGGEST --- */}
          <div
            ref={searchContainerRef}
            className="relative z-30 mb-5 w-full max-w-2xl"
          >
            <motion.form
              onSubmit={handleSearchSubmit}
              custom={3}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="bg-white p-2 sm:p-2.5 rounded-3xl lg:rounded-[2rem] shadow-[0_20px_50px_rgba(61,63,150,0.09)] border border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center gap-2 transition-all duration-300 focus-within:shadow-[0_24px_60px_rgba(61,63,150,0.16)] focus-within:border-[#3d3f96]/40"
            >
              {/* Live Search Input */}
              <div
                onClick={() => inputRef.current?.focus()}
                className="flex items-center gap-3 px-3.5 py-2 w-full flex-1 cursor-text"
              >
                <Search className="text-[#3d3f96] shrink-0" size={20} />
                <div className="flex flex-col w-full min-w-0">
                  <label
                    htmlFor="hero-clinic-search"
                    className="text-[9px] font-black text-slate-400 uppercase tracking-widest select-none"
                  >
                    Search Clinics, Doctors or Specialties
                  </label>

                  <div className="relative flex items-center mt-0.5">
                    {/* Animated Typing Placeholder Overlay */}
                    {!searchQuery && !isInputFocused && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center text-sm font-semibold text-slate-400 truncate pr-6"
                      >
                        <span className="truncate">
                          Try &ldquo;{typedPlaceholder}&rdquo;
                        </span>
                        <span className="inline-block w-[2px] h-4 bg-[#3d3f96]/80 ml-0.5 animate-pulse shrink-0" />
                      </div>
                    )}

                    <input
                      ref={inputRef}
                      id="hero-clinic-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => {
                        setIsInputFocused(true);
                        if (suggestions.length > 0) setIsDropdownOpen(true);
                      }}
                      onBlur={() => setIsInputFocused(false)}
                      onKeyDown={handleInputKeyDown}
                      autoComplete="off"
                      aria-label="Search clinics, doctors, or specialties"
                      placeholder={
                        isInputFocused
                          ? "Type clinic name, doctor, or specialty..."
                          : ""
                      }
                      className="bg-transparent outline-none text-sm font-bold text-slate-800 w-full placeholder:text-slate-400 placeholder:font-medium pr-6"
                    />

                    {searchQuery && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchQuery("");
                          setSuggestions([]);
                          setIsDropdownOpen(false);
                          inputRef.current?.focus();
                        }}
                        className="absolute right-0 text-slate-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                className="bg-[#3d3f96] hover:bg-red-500 text-white py-3.5 px-7 rounded-2xl md:rounded-[1.45rem] font-black text-xs uppercase tracking-wider shadow-md shadow-indigo-950/15 active:scale-[0.98] transition-all duration-300 w-full md:w-auto shrink-0 flex items-center justify-center gap-2 cursor-pointer group/btn"
              >
                {loadingSuggestions ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-white" />
                    <span>Searching</span>
                  </>
                ) : (
                  <>
                    <span>Find Clinic</span>
                    <ArrowRight
                      size={16}
                      className="group-hover/btn:translate-x-1 transition-transform"
                    />
                  </>
                )}
              </button>
            </motion.form>

            {/* --- AUTO-SUGGEST DROPDOWN RESULTS --- */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.99 }}
                  transition={{ duration: 0.18 }}
                  role="listbox"
                  className="absolute top-full left-0 right-0 mt-2.5 bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-[0_25px_60px_rgba(15,23,42,0.16)] overflow-hidden z-50 p-2.5 max-h-[380px] overflow-y-auto [&::-webkit-scrollbar]:hidden"
                >
                  <div className="px-3 py-2 flex items-center justify-between border-b border-slate-100 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Results for &ldquo;{searchQuery}&rdquo;
                    </span>
                    <span className="text-[10px] font-bold text-[#3d3f96]">
                      {suggestions.length}{" "}
                      {suggestions.length === 1 ? "Match" : "Matches"}
                    </span>
                  </div>

                  {suggestions.length === 0 && !loadingSuggestions ? (
                    <div className="py-7 px-4 text-center space-y-2">
                      <p className="text-slate-600 text-xs font-bold">
                        No instant match found for &ldquo;{searchQuery}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          router.push(
                            `/clinic/allclinics?search=${encodeURIComponent(
                              searchQuery.trim()
                            )}`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#3d3f96] hover:text-red-500 transition-colors cursor-pointer"
                      >
                        Browse all clinics instead <ChevronRight size={13} />
                      </button>
                    </div>
                  ) : (
                    suggestions.map((item, idx) => {
                      const isDoctor =
                        item.itemType?.toLowerCase() === "doctor";
                      const imageSrc =
                        getMediaUrl(item.imageUrl) ||
                        (isDoctor ? DOC_PLACEHOLDER : CLINIC_PLACEHOLDER);
                      const isHighlighted = idx === highlightedIndex;

                      return (
                        <div
                          key={item.id || item._id || idx}
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseEnter={() => setHighlightedIndex(idx)}
                          onClick={() => handleSelectSuggestion(item)}
                          className={`p-3 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer group ${isHighlighted
                              ? "bg-indigo-50/90"
                              : "hover:bg-slate-50/90"
                            }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                              <img
                                src={imageSrc}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  e.target.src = isDoctor
                                    ? DOC_PLACEHOLDER
                                    : CLINIC_PLACEHOLDER;
                                }}
                              />
                            </div>

                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-black text-slate-900 truncate group-hover:text-[#3d3f96] transition-colors">
                                  {item.name}
                                </h4>
                                <span
                                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md shrink-0 ${isDoctor
                                      ? "bg-blue-50 text-[#3d3f96] border border-blue-100"
                                      : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    }`}
                                >
                                  {item.itemType || "Clinic"}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium truncate max-w-sm">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors shrink-0 ${isHighlighted
                                ? "bg-[#3d3f96] text-white"
                                : "bg-slate-100 group-hover:bg-[#3d3f96] group-hover:text-white text-slate-400"
                              }`}
                          >
                            <ChevronRight size={14} />
                          </div>
                        </div>
                      );
                    })
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Service Access Pills */}
          <motion.div
            custom={3.5}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center gap-2 mb-8 select-none"
          >
            {QUICK_CARE_LINKS.map((pill) => {
              const PillIcon = pill.icon;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => router.push(pill.href)}
                  className={`inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shadow-xs cursor-pointer active:scale-95 ${pill.style}`}
                >
                  <PillIcon size={13} />
                  {pill.label}
                </button>
              );
            })}
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            custom={4}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center gap-y-4 gap-x-8 border-t border-slate-200/70 pt-6 select-none"
          >
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-2xl border border-emerald-100">
                <ShieldCheck size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-800">
                  ISO 9001 Certified
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Accredited Safety
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-blue-50 text-[#3d3f96] p-2.5 rounded-2xl border border-blue-100">
                <Users size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-800">
                  Expert Medical Team
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  OPD &amp; IPD Care
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-red-50 text-red-500 p-2.5 rounded-2xl border border-red-100">
                <Clock size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-800">
                  24x7 Emergency
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Rapid Triage Desk
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* --- RIGHT SIDE: PREMIUM VISUALS (Span 5/12) --- */}
        <div className="lg:col-span-5 relative mt-4 lg:mt-0 flex justify-center items-center select-none">
          {/* Main Visual Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, rotate: -1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 rounded-[2.5rem] sm:rounded-[3.5rem] overflow-hidden border-[8px] sm:border-[10px] border-white shadow-[0_30px_70px_rgba(15,23,42,0.14)] aspect-[4/5] w-full max-w-[400px]"
          >
            <img
              src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1200&auto=format&fit=crop"
              alt="Modern certified clinic interior with OPD and emergency care"
              className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-[2000ms] ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3d3f96]/30 via-transparent to-transparent" />
          </motion.div>

          {/* Floating Card 1: Safety / Sanitized */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-8 sm:top-14 left-1 sm:-left-4 lg:-left-8 z-20 bg-white/95 backdrop-blur-xl p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl shadow-[0_15px_35px_rgba(0,0,0,0.08)] border border-white/70 flex items-center gap-3.5 min-w-[195px] sm:min-w-[215px] pointer-events-none"
          >
            <div className="bg-emerald-500 text-white p-2.5 sm:p-3 rounded-xl sm:rounded-2xl shadow-md shadow-emerald-500/20">
              <CheckCircle2 size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                Care Standards
              </p>
              <p className="text-sm sm:text-base font-black text-slate-800">
                100% Sanitized
              </p>
            </div>
          </motion.div>

          {/* Floating Card 2: OPD + IPD + Emergency Ready */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5
            }}
            className="absolute bottom-8 sm:bottom-12 right-1 sm:-right-3 lg:-right-6 z-20 bg-white/95 backdrop-blur-xl p-4 sm:p-5 rounded-3xl sm:rounded-[2rem] shadow-[0_20px_40px_rgba(0,0,0,0.1)] border border-white/70 flex flex-col gap-2.5 min-w-[195px] sm:min-w-[215px] pointer-events-none"
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
              </span>
              <span className="text-[10px] font-black text-red-500 uppercase tracking-wider">
                24x7 Emergency Active
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-indigo-50 text-[#3d3f96] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl">
                <Building2 size={20} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none">
                  25+
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-1">
                  OPD &amp; IPD Centers
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}