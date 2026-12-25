"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Stethoscope,
  Star,
  ArrowRight,
  CheckCircle2,
  CalendarCheck,
  Search,
  X,
  Loader2,
  Sparkles,
  Video,
  MapPin,
  Home
} from "lucide-react";
import UserAPI from "../../../services/UserAPI";

const TYPING_PHRASES = [
  "Endocrinologist or Diabetologist...",
  "High HbA1c & Sugar Management...",
  "Clinical Dietitian & Nutrition...",
  "Video, Clinic or Home Visit...",
  "Dr. Sharma or Cardiologist..."
];

const DOCTOR_FALLBACK_IMG =
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1000&auto=format&fit=crop";

const AVATAR_FALLBACK_IMG =
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop";

const Hero = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Typewriter states
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);

  const quickSearches = [
    "Endocrinologist",
    "Nutritionist",
    "Diabetologist",
    "Dietitian"
  ];

  // Safe image resolver
  const getImageSrc = (imgPath) => {
    if (!imgPath) return AVATAR_FALLBACK_IMG;
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
      return imgPath;
    }
    const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
    const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
    return `${baseUrl}${cleanPath}`;
  };

  // Typing placeholder effect (runs only when input is empty & unfocused)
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

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Debounced Live Suggestions Fetch (>= 2 characters)
  useEffect(() => {
    const queryTrimmed = searchQuery.trim();

    if (queryTrimmed.length < 2) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      setShowDropdown(false);
      setHighlightedIndex(-1);
      return;
    }

    // Set loading immediately so dropdown never flashes "No results" before debounce fires
    setLoadingSuggestions(true);

    const timer = setTimeout(async () => {
      try {
        const res = await UserAPI.getDoctorSearchSuggestions({
          query: queryTrimmed,
          limit: 8
        });

        if (res && res.success && Array.isArray(res.data)) {
          setSuggestions(res.data);
          setHighlightedIndex(-1);
          setShowDropdown(true);
        } else {
          setSuggestions([]);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error("Error fetching search suggestions:", err);
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (
      showDropdown &&
      highlightedIndex >= 0 &&
      suggestions[highlightedIndex]
    ) {
      handleSuggestionClick(suggestions[highlightedIndex]);
      return;
    }

    setShowDropdown(false);
    if (searchQuery.trim()) {
      router.push(
        `/doctor/seealldoctors?search=${encodeURIComponent(searchQuery.trim())}`
      );
    } else {
      router.push("/doctor/seealldoctors");
    }
  };

  // Popular pill click handler
  const handlePopularClick = (item) => {
    setSearchQuery(item);
    setLoadingSuggestions(true);
    setShowDropdown(true);
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (item) => {
    setShowDropdown(false);

    if (item.itemType === "Doctor") {
      const docId = item.id || item._id;
      router.push(`/doctor/doctordetail/${docId}`);
    } else if (item.itemType === "Speciality") {
      if (item.redirectPath) {
        router.push(item.redirectPath);
      } else {
        router.push(
          `/doctor/seealldoctors?speciality=${encodeURIComponent(
            item.name || item.speciality
          )}`
        );
      }
    } else if (item.redirectPath) {
      router.push(item.redirectPath);
    } else {
      const docId = item.id || item._id;
      router.push(`/doctor/doctordetail/${docId}`);
    }
  };

  const handleInputKeyDown = (e) => {
    if (!showDropdown || suggestions.length === 0) {
      if (e.key === "Escape") setShowDropdown(false);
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
      setShowDropdown(false);
      setHighlightedIndex(-1);
    }
  };

  const handleFindDoctor = () => {
    router.push("/doctor/seealldoctors");
  };

  return (
    <section className="relative w-full min-h-[calc(100vh-72px)] bg-gradient-to-b from-[#f8fbff] via-white to-white flex items-center pt-24 pb-14 lg:py-20 antialiased z-30">
      {/* --- Background Mesh Gradients --- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[60%] sm:w-[50%] h-[55%] bg-blue-50 rounded-full blur-[100px] sm:blur-[130px] opacity-70" />
        <div className="absolute bottom-0 left-0 w-[40%] sm:w-[30%] h-[40%] bg-indigo-50 rounded-full blur-[80px] sm:blur-[100px] opacity-70" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,#000_65%,transparent_100%)] opacity-25" />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center z-10 w-full">
        {/* --- LEFT SIDE: CONTENT & SEARCH (7 Cols) --- */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-left relative z-40">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <div className="inline-flex items-center gap-2 bg-[#3d3f96]/5 border border-[#3d3f96]/15 px-3.5 py-1.5 rounded-full mb-4 sm:mb-5 select-none">
              <Sparkles size={13} className="text-red-500 shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-bold text-[#3d3f96] uppercase tracking-widest">
                Instant Booking · Verified Panel
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] xl:text-[4.1rem] font-black text-slate-900 leading-[1.1] tracking-tight">
              Expert Care for Your <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] via-[#5053b5] to-red-500">
                Diabetes Journey.
              </span>
            </h1>

            <p className="mt-3 sm:mt-5 text-sm sm:text-base md:text-lg text-slate-600 max-w-xl leading-relaxed font-medium">
              Access India&apos;s most experienced diabetes and multi-speciality doctors. Book Video, Clinic, or Home visits in seconds.
            </p>
          </motion.div>

          {/* --- DOCTOR SEARCH BAR WITH TYPING EFFECT & AUTO-SUGGESTIONS --- */}
          <motion.div
            ref={searchContainerRef}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="space-y-3 max-w-xl relative z-50"
          >
            <div className="relative">
              <form
                onSubmit={handleSearchSubmit}
                className="relative flex items-center bg-white rounded-2xl border border-slate-200/90 shadow-[0_14px_38px_rgba(15,23,42,0.07)] focus-within:border-[#3d3f96] focus-within:ring-4 focus-within:ring-[#3d3f96]/10 transition-all p-1.5"
              >
                <div
                  onClick={() => inputRef.current?.focus()}
                  className="relative flex-1 flex items-center min-w-0 cursor-text"
                >
                  <Search
                    size={19}
                    className="ml-3 text-[#3d3f96] shrink-0 pointer-events-none"
                  />

                  <div className="relative flex-1 min-w-0 mx-3">
                    {/* Animated Typing Overlay */}
                    {!searchQuery && !isInputFocused && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center text-xs sm:text-sm md:text-base font-medium text-slate-400 truncate pr-2"
                      >
                        <span className="truncate">
                          Search &ldquo;{typedPlaceholder}&rdquo;
                        </span>
                        <span className="inline-block w-[2px] h-4 bg-[#3d3f96]/80 ml-0.5 animate-pulse shrink-0" />
                      </div>
                    )}

                    <input
                      ref={inputRef}
                      type="text"
                      value={searchQuery}
                      onFocus={() => {
                        setIsInputFocused(true);
                        if (searchQuery.trim().length >= 2) {
                          setShowDropdown(true);
                        }
                      }}
                      onBlur={() => setIsInputFocused(false)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      autoComplete="off"
                      aria-label="Search doctor, speciality, or condition"
                      placeholder={
                        isInputFocused
                          ? "Search doctor, speciality, or condition..."
                          : ""
                      }
                      className="w-full bg-transparent text-slate-800 text-xs sm:text-sm md:text-base font-semibold placeholder:text-slate-400 placeholder:font-normal py-2.5 sm:py-3 outline-none"
                    />
                  </div>

                  {/* Right Input Controls (Loader / Clear) */}
                  <div className="flex items-center gap-1 pr-1.5 shrink-0">
                    {loadingSuggestions && (
                      <Loader2
                        size={16}
                        className="text-[#3d3f96] animate-spin"
                      />
                    )}
                    {searchQuery && !loadingSuggestions && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setSearchQuery("");
                          setSuggestions([]);
                          setShowDropdown(false);
                          inputRef.current?.focus();
                        }}
                        className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Visible on both Mobile (compact) and Desktop */}
                <button
                  type="submit"
                  className="bg-[#3d3f96] hover:bg-red-500 text-white px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-md shrink-0"
                >
                  <span className="hidden sm:inline">Search</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              {/* --- AUTO-COMPLETE LIVE DROPDOWN --- */}
              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.99 }}
                    transition={{ duration: 0.18 }}
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-2 bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] overflow-hidden z-[100] max-h-[380px] overflow-y-auto divide-y divide-slate-100"
                  >
                    {loadingSuggestions && suggestions.length === 0 ? (
                      <div className="p-6 flex items-center justify-center gap-2.5 text-slate-500">
                        <Loader2
                          size={18}
                          className="animate-spin text-[#3d3f96]"
                        />
                        <span className="text-xs font-bold">
                          Searching doctors &amp; specialties...
                        </span>
                      </div>
                    ) : suggestions.length > 0 ? (
                      suggestions.map((item, idx) => {
                        const isDoctor = item.itemType === "Doctor";
                        const isHighlighted = idx === highlightedIndex;

                        return (
                          <div
                            key={item.id || item._id || idx}
                            role="option"
                            aria-selected={isHighlighted}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => handleSuggestionClick(item)}
                            className={`p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 group ${
                              isHighlighted
                                ? "bg-indigo-50/80"
                                : "hover:bg-indigo-50/60 active:bg-indigo-100/60"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {isDoctor ? (
                                <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                                  <img
                                    src={getImageSrc(item.imageUrl)}
                                    alt={item.name || "Doctor"}
                                    className="w-full h-full object-cover object-top"
                                    onError={(e) => {
                                      e.currentTarget.src = AVATAR_FALLBACK_IMG;
                                    }}
                                  />
                                </div>
                              ) : (
                                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96] shrink-0">
                                  <Stethoscope size={20} />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-bold text-slate-900 truncate group-hover:text-[#3d3f96] transition-colors">
                                    {item.name}
                                  </p>
                                  <span
                                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                                      isDoctor
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                                        : "bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                                    }`}
                                  >
                                    {item.itemType || "Doctor"}
                                  </span>
                                </div>

                                <p className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                                  {item.description ||
                                    item.speciality ||
                                    item.qualification ||
                                    "Specialist Consultant"}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              {isDoctor && item.price ? (
                                <div>
                                  <span className="text-xs font-extrabold text-[#3d3f96]">
                                    ₹{item.price}
                                  </span>
                                  {item.rating && (
                                    <div className="flex items-center justify-end gap-1 text-[10px] font-bold text-amber-500 mt-0.5">
                                      <Star size={10} fill="currentColor" />
                                      <span>
                                        {Number(item.rating).toFixed(1)}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-[#3d3f96] group-hover:text-white text-slate-400 flex items-center justify-center transition-all">
                                  <ArrowRight size={13} />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center text-slate-500">
                        <p className="text-xs font-bold text-slate-700">
                          No results found for &ldquo;{searchQuery}&rdquo;
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Try searching with a different speciality or doctor name
                        </p>
                      </div>
                    )}

                    {/* Footer View All Results Action */}
                    <div
                      onClick={handleSearchSubmit}
                      className="p-2.5 bg-slate-50 hover:bg-slate-100 text-center text-xs font-bold text-[#3d3f96] cursor-pointer flex items-center justify-center gap-1.5 border-t border-slate-100"
                    >
                      <span>View all matching results</span>
                      <ArrowRight size={13} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick search pills */}
            <div className="flex items-center gap-2 flex-wrap pt-1 select-none">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Popular:
              </span>
              {quickSearches.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePopularClick(item)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    searchQuery === item
                      ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                      : "text-slate-600 hover:text-[#3d3f96] bg-slate-100/70 hover:bg-indigo-50/60 border-slate-200/60"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>

          {/* --- ACTION BUTTON & CONSULTATION MODES SUMMARY --- */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1 select-none">
            <button
              type="button"
              onClick={handleFindDoctor}
              className="w-full sm:w-auto justify-center bg-[#3d3f96] hover:bg-red-500 text-white px-7 sm:px-9 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base flex items-center gap-2.5 shadow-xl shadow-indigo-100/70 transition-all active:scale-95 cursor-pointer"
            >
              <span>Browse All Doctors</span>
              <ArrowRight size={18} />
            </button>

            <div className="flex items-center flex-wrap gap-3 text-xs font-bold text-slate-500">
              <span className="inline-flex items-center gap-1 text-[#3d3f96]">
                <Video size={14} /> Video
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-red-500">
                <MapPin size={14} /> Clinic
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-amber-600">
                <Home size={14} /> Home Visit
              </span>
            </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: INTERACTIVE DOCTOR CARD (5 Cols) --- */}
        <div className="lg:col-span-5 relative flex justify-center lg:justify-end mt-4 lg:mt-0 select-none">
          {/* Main Doctor Image with Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[430px] aspect-[4/5] rounded-[2rem] sm:rounded-[3rem] overflow-hidden border-[6px] sm:border-[10px] border-white shadow-2xl bg-slate-100"
          >
            <img
              src={DOCTOR_FALLBACK_IMG}
              alt="Dr. Ananya Sharma - Senior Endocrinologist"
              onError={(e) => {
                e.currentTarget.src = AVATAR_FALLBACK_IMG;
              }}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />

            {/* Glassmorphic Doctor Info Overlay */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 backdrop-blur-xl bg-white/90 p-4 sm:p-5 rounded-2xl sm:rounded-[1.75rem] border border-white/60 shadow-xl">
              <div className="flex justify-between items-start gap-2 mb-1 sm:mb-2">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-800">
                    Dr. Ananya Sharma
                  </h3>
                  <p className="text-[10px] sm:text-xs font-bold text-[#3d3f96] uppercase tracking-wider">
                    Senior Endocrinologist
                  </p>
                </div>
                <div className="bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[9px] sm:text-[10px] font-black shrink-0 shadow-sm">
                  AVAILABLE
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-4 mt-3 pt-3 border-t border-slate-200/70">
                <div className="flex items-center gap-1">
                  <Star
                    size={12}
                    className="text-amber-400 fill-amber-400 sm:w-3.5 sm:h-3.5"
                  />
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700">
                    4.9 (2k+)
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2
                    size={12}
                    className="text-blue-500 sm:w-3.5 sm:h-3.5"
                  />
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700">
                    MCI Verified
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating "Next Available Slot" Card */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-4 left-2 sm:-top-5 sm:left-0 lg:-left-8 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-3xl shadow-xl border border-slate-100 min-w-[165px] sm:min-w-[205px] z-20"
          >
            <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
              Next Available Slot
            </p>
            <div className="flex items-center gap-2.5">
              <div className="bg-indigo-50 p-1.5 sm:p-2 rounded-xl text-[#3d3f96] shrink-0">
                <CalendarCheck size={16} className="sm:w-5 sm:h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-black text-slate-800">
                  Today, 04:30 PM
                </p>
                <p className="text-[9px] sm:text-[10px] font-bold text-emerald-600">
                  Instant Confirmation
                </p>
              </div>
            </div>
          </motion.div>

          {/* Decorative Dot Pattern */}
          <div
            className="absolute -bottom-6 -right-6 w-28 h-28 opacity-20 pointer-events-none hidden lg:block"
            style={{
              backgroundImage:
                "radial-gradient(#3d3f96 2px, transparent 2px)",
              backgroundSize: "15px 15px"
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;