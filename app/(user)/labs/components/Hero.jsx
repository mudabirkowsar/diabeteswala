"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  FlaskConical,
  Package,
  ShieldCheck,
  UploadCloud,
  ArrowRight,
  Clock,
  Sparkles,
  Loader2,
  X,
  FileText,
  MapPin,
  Building2,
  Percent
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UserAPI from '../../../services/UserAPI';

// Animation configurations
const springTransition = {
  type: "spring",
  stiffness: 100,
  damping: 20,
  mass: 1
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: (custom) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.1,
      ...springTransition
    }
  })
};

const POPULAR_SEARCH_TAGS = [
  "Complete Blood Count (CBC)",
  "Lipid Profile",
  "HbA1c Diabetes",
  "Thyroid (T3 T4 TSH)",
  "Vitamin D3",
  "Full Body Checkup"
];

// Phrases cycled in typewriter effect
const PLACEHOLDER_PHRASES = [
  "Complete Blood Count (CBC)",
  "Lipid Profile (Cholesterol)",
  "HbA1c Diabetes Panel",
  "Thyroid Profile (T3, T4, TSH)",
  "Vitamin D3 & B12",
  "Liver Function Test (LFT)",
  "Full Body Health Checkup"
];

export default function LabHomePage() {
  const router = useRouter();
  const searchContainerRef = useRef(null);

  // --- Search & Autocomplete States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [filterType, setFilterType] = useState("All"); // 'All' | 'LabTest' | 'LabPackage'
  const [isFocused, setIsFocused] = useState(false);

  // --- Typewriter Animated Placeholder States ---
  const [placeholderText, setPlaceholderText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Typewriter Loop Effect
  useEffect(() => {
    // If the user is actively typing, pause placeholder animation
    if (searchQuery.length > 0) return;

    const currentPhrase = PLACEHOLDER_PHRASES[phraseIndex];
    let typingSpeed = isDeleting ? 30 : 60;

    if (!isDeleting && charIndex === currentPhrase.length) {
      // Pause at the end of phrase before deleting
      typingSpeed = 1600;
    } else if (isDeleting && charIndex === 0) {
      // Move to next phrase
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % PLACEHOLDER_PHRASES.length);
      typingSpeed = 300;
    }

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentPhrase.length) {
          setPlaceholderText(currentPhrase.substring(0, charIndex + 1));
          setCharIndex((prev) => prev + 1);
        } else {
          setIsDeleting(true);
        }
      } else {
        if (charIndex > 0) {
          setPlaceholderText(currentPhrase.substring(0, charIndex - 1));
          setCharIndex((prev) => prev - 1);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, phraseIndex, searchQuery]);

  // 300ms Debounced Unified Search Autocomplete
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await UserAPI.searchAllTestsAndPackages({
          search: searchQuery.trim(),
          type: filterType,
          page: 1,
          limit: 12
        });

        if (res && res.success) {
          setSearchResults(res.data || []);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Diagnostic search failed:", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filterType]);

  // Click Outside Listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Item Navigation: LabTest -> /labs/testdetail/[id], LabPackage -> /labs/packagedetail/[id]
  const handleItemSelect = (item) => {
    setIsDropdownOpen(false);
    const targetId = item._id || item.masterId;
    if (!targetId) return;

    if (item.itemType === "LabPackage" || item.productType === "LabPackage") {
      router.push(`/labs/packagedetail/${targetId}`);
    } else {
      router.push(`/labs/testdetail/${targetId}`);
    }
  };

  const handleManualSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsDropdownOpen(false);
    if (searchResults.length > 0) {
      handleItemSelect(searchResults[0]);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#fcfdff] text-slate-800 antialiased select-none font-sans overflow-x-hidden">

      {/* ========================================================= */}
      {/* HERO SECTION                                              */}
      {/* ========================================================= */}
      <section className="relative w-full pt-20 sm:pt-24 pb-14 sm:pb-20 lg:pt-32 lg:pb-24 overflow-visible bg-gradient-to-b from-indigo-50/50 via-white to-transparent">

        {/* Background Ambient Glows */}
        <div className="absolute top-0 right-0 w-full lg:w-[55%] h-[500px] sm:h-[600px] bg-gradient-to-bl from-blue-100/40 via-indigo-100/20 to-transparent rounded-bl-[100px] lg:rounded-bl-[180px] pointer-events-none -z-10" />
        <div className="absolute top-1/4 left-5 w-[300px] sm:w-[450px] h-[300px] sm:h-[450px] bg-indigo-200/20 rounded-full blur-[100px] sm:blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

          {/* --- LEFT COLUMN: CONTENT & SEARCH --- */}
          <div className="lg:col-span-7 flex flex-col justify-center text-left">

            {/* Accreditation Badge */}
            <motion.div
              custom={0}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md border border-indigo-100/80 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-xs mb-5 sm:mb-6 w-fit"
            >
              <div className="bg-[#3d3f96] p-1.5 rounded-xl text-white">
                <ShieldCheck size={13} />
              </div>
              <span className="text-[10px] sm:text-xs font-black text-slate-700 tracking-wider uppercase flex items-center gap-1.5">
                NABL Accredited &amp; ISO Certified <Sparkles size={11} className="text-amber-500 fill-amber-500" />
              </span>
            </motion.div>

            {/* Core Typography */}
            <motion.h1
              custom={1}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="text-3xl sm:text-5xl md:text-6xl xl:text-[4.2rem] font-black text-slate-900 leading-[1.12] sm:leading-[1.08] mb-4 sm:mb-5 tracking-tight"
            >
              Diagnostic Tests <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] via-[#5a5dbd] to-[#3d3f96]">
                At Your Doorstep.
              </span>
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="text-sm sm:text-base md:text-lg text-slate-600 max-w-xl mb-6 sm:mb-8 leading-relaxed font-normal"
            >
              Search 500+ pathology blood tests and comprehensive health checkup packages. Certified phlebotomists collect samples from your home with smart verified reports delivered within 24 hours.
            </motion.p>

            {/* --- UNIFIED SEARCH BAR WITH TYPEWRITER EFFECT --- */}
            <div ref={searchContainerRef} className="relative w-full max-w-2xl mb-5 z-40">
              <motion.form
                onSubmit={handleManualSearchSubmit}
                custom={3}
                variants={fadeUpVariants}
                initial="hidden"
                animate="visible"
                className="bg-white p-2 sm:p-2.5 rounded-2xl sm:rounded-3xl lg:rounded-[2.2rem] shadow-[0_15px_40px_rgba(61,63,150,0.08)] border border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 group focus-within:shadow-[0_20px_50px_rgba(61,63,150,0.14)] focus-within:border-indigo-300 transition-all duration-300"
              >
                {/* Search Input Field */}
                <div className="flex items-center gap-3 px-3 py-1.5 sm:px-4 sm:py-2 w-full">
                  {isSearching ? (
                    <Loader2 className="text-[#3d3f96] animate-spin shrink-0" size={18} />
                  ) : (
                    <Search className="text-indigo-500 shrink-0" size={18} />
                  )}

                  <div className="flex flex-col w-full relative">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Search Diagnostic Test or Package
                    </label>

                    <div className="relative mt-1 flex items-center">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setIsDropdownOpen(true);
                        }}
                        onFocus={() => {
                          setIsFocused(true);
                          setIsDropdownOpen(true);
                        }}
                        onBlur={() => setIsFocused(false)}
                        className="bg-transparent outline-none text-xs sm:text-sm font-bold text-slate-800 w-full z-10"
                      />

                      {/* Animated Typing Placeholder Overlay */}
                      {searchQuery.length === 0 && (
                        <div className="absolute left-0 pointer-events-none flex items-center text-xs sm:text-sm font-semibold text-slate-400 select-none">
                          <span className="truncate">
                            Search {placeholderText}
                          </span>
                          <span className="inline-block w-[1.5px] h-3.5 sm:h-4 bg-indigo-500 ml-0.5 animate-pulse" />
                        </div>
                      )}
                    </div>
                  </div>

                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchResults([]);
                        setIsDropdownOpen(false);
                      }}
                      className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                {/* Filter Selector (All / Tests / Packages) & Submit */}
                <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-2 shrink-0">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold py-2.5 px-3 rounded-xl sm:rounded-2xl outline-none cursor-pointer flex-1 sm:flex-initial"
                  >
                    <option value="All">All Types</option>
                    <option value="LabTest">Tests</option>
                    <option value="LabPackage">Packages</option>
                  </select>

                  <button
                    type="submit"
                    className="bg-[#3d3f96] hover:bg-[#2d2f75] text-white py-2.5 sm:py-3.5 px-5 sm:px-7 rounded-xl sm:rounded-[1.6rem] font-bold text-xs shadow-md shadow-indigo-950/20 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Search</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </motion.form>

              {/* --- AUTOCOMPLETE POPUP DROPDOWN --- */}
              <AnimatePresence>
                {isDropdownOpen && searchQuery.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-2.5 bg-white/98 backdrop-blur-xl border border-slate-200 rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.16)] overflow-hidden z-50 max-h-[380px] sm:max-h-[440px] flex flex-col text-left"
                  >
                    {/* Header */}
                    <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        {isSearching ? "Searching Diagnostic Catalog..." : `${searchResults.length} Investigations Found`}
                      </span>
                      <span className="text-[10px] text-[#3d3f96] font-bold">
                        Verified Pricing
                      </span>
                    </div>

                    {/* Results List */}
                    <div className="overflow-y-auto divide-y divide-slate-100 p-1.5 sm:p-2">
                      {!isSearching && searchResults.length === 0 && (
                        <div className="py-8 text-center px-4">
                          <FlaskConical size={28} className="mx-auto text-slate-300 mb-2 stroke-1" />
                          <p className="text-xs sm:text-sm font-bold text-slate-700">No matching diagnostic tests</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            We couldn't find tests matching &quot;{searchQuery}&quot;. Try searching by CBC, Diabetes, or Lipid.
                          </p>
                        </div>
                      )}

                      {searchResults.map((item) => {
                        const isPackage = item.itemType === "LabPackage" || item.productType === "LabPackage";
                        const displayPrice = item.minPrice || item.standardMRP || 0;
                        const mrp = item.mrp || item.standardMRP || displayPrice;

                        return (
                          <div
                            key={item._id}
                            onClick={() => handleItemSelect(item)}
                            className="p-2.5 sm:p-3 hover:bg-indigo-50/60 rounded-xl sm:rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-3 group"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border ${isPackage
                                  ? 'bg-purple-50 text-purple-600 border-purple-200'
                                  : 'bg-indigo-50 text-[#3d3f96] border-indigo-200'
                                }`}>
                                {isPackage ? <Package size={17} /> : <FlaskConical size={17} />}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors truncate">
                                    {item.name}
                                  </h4>
                                  <span className={`text-[8px] sm:text-[9px] font-black uppercase px-1.5 py-0.2 rounded border ${isPackage
                                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                                      : 'bg-indigo-50 text-[#3d3f96] border-indigo-200'
                                    }`}>
                                    {isPackage ? 'Package' : 'Test'}
                                  </span>
                                </div>

                                <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">
                                  {item.category || item.mainCategory}
                                  {item.sampleType && ` • ${item.sampleType}`}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end shrink-0 pl-2">
                              <div className="flex items-baseline gap-1">
                                <span className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                                  ₹{displayPrice}
                                </span>
                                {mrp > displayPrice && (
                                  <span className="text-[9px] text-slate-400 line-through font-mono">
                                    ₹{mrp}
                                  </span>
                                )}
                              </div>
                              <span className="text-[9px] font-bold text-emerald-600">
                                Book →
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Popular Search Tags */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400">Popular:</span>
              {POPULAR_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(tag);
                    setIsDropdownOpen(true);
                  }}
                  className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-white hover:bg-slate-100 text-slate-600 text-[11px] sm:text-xs font-semibold rounded-lg border border-slate-200/80 transition cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Prescription Fast-Track Banner */}
            <motion.div
              custom={4}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-6 sm:mb-8 text-slate-500 font-medium text-xs sm:text-sm"
            >
              <Link
                href="/labs/uploadprescription"
                className="inline-flex items-center gap-2 text-[#3d3f96] hover:text-[#2d2f75] font-black transition-colors group/upload w-fit"
              >
                <UploadCloud size={18} className="group-hover/upload:-translate-y-0.5 transition-transform" />
                <span>Upload Doctor Prescription</span>
                <ArrowRight size={13} className="group-hover/upload:translate-x-1 transition-transform" />
              </Link>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <div className="flex items-center gap-1.5 bg-amber-50 text-amber-900 px-3 py-1 rounded-full border border-amber-200/60 w-fit">
                <Percent size={12} className="stroke-[3]" />
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-wider">AI OCR reads handwritten tests automatically</p>
              </div>
            </motion.div>

            {/* Value Pillars */}
            <motion.div
              custom={5}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 border-t border-slate-200/70 pt-5 sm:pt-6"
            >
              <div className="flex items-center gap-2.5 sm:gap-3 bg-white/60 sm:bg-transparent p-2 sm:p-0 rounded-xl">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-blue-50 text-[#3d3f96] flex items-center justify-center font-bold shrink-0">
                  <MapPin size={17} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Doorstep Phlebotomy</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Trained professionals</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 bg-white/60 sm:bg-transparent p-2 sm:p-0 rounded-xl">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
                  <Clock size={17} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">24-Hr Reports</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Digital PDF delivery</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 bg-white/60 sm:bg-transparent p-2 sm:p-0 rounded-xl">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold shrink-0">
                  <ShieldCheck size={17} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">100% Certified</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Barcoded vacutainers</p>
                </div>
              </div>
            </motion.div>

          </div>

          {/* --- RIGHT COLUMN: VISUAL COMPOSITION --- */}
          <div className="lg:col-span-5 relative flex items-center justify-center mt-4 lg:mt-0">

            {/* Main Visual Image Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="relative z-10 w-full max-w-[320px] sm:max-w-[400px] aspect-[4/5] rounded-[2.5rem] sm:rounded-[3.5rem] lg:rounded-[4.5rem] overflow-hidden border-[8px] sm:border-[12px] border-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] bg-slate-100"
            >
              <img
                src="https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=2070&auto=format&fit=crop"
                alt="Pathologist analyzing blood samples in laboratory"
                className="w-full h-full object-cover select-none hover:scale-105 transition-transform duration-1000 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e204a]/40 via-transparent to-transparent pointer-events-none" />
            </motion.div>

            {/* Floating Card 1: Report Ready */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-6 sm:top-10 -left-2 sm:-left-8 z-20 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-3xl shadow-[0_15px_35px_-8px_rgba(0,0,0,0.1)] border border-slate-100 flex items-center gap-3 sm:gap-4 max-w-[210px] sm:max-w-[240px] text-left"
            >
              <div className="bg-emerald-500 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl text-white shadow-md shadow-emerald-500/20 shrink-0">
                <FileText size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider truncate">Smart Health Tracker</p>
                <p className="text-xs sm:text-sm font-black text-slate-800 truncate">HbA1c &amp; Lipid Ready</p>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded mt-0.5 inline-block">
                  Verified
                </span>
              </div>
            </motion.div>

            {/* Floating Card 2: Phlebotomist In-Transit */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute bottom-6 sm:bottom-10 -right-2 sm:-right-6 z-20 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] shadow-[0_15px_35px_rgba(61,63,150,0.12)] border border-slate-100 flex flex-col gap-2 max-w-[200px] sm:max-w-[230px] text-left"
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span className="text-[11px] sm:text-xs font-black text-slate-800 truncate">Phlebotomist Dispatched</span>
              </div>
              <div className="flex items-center gap-2.5 pt-1 border-t border-slate-100">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center font-bold shrink-0">
                  <Building2 size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-black text-slate-900 truncate">Arriving in 15 mins</p>
                  <p className="text-[9px] text-slate-400 font-bold truncate">Sterile home visit</p>
                </div>
              </div>
            </motion.div>

          </div>

        </div>
      </section>

    </div>
  );
}