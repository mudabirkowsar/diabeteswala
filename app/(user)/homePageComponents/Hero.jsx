"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  UploadCloud,
  Truck,
  ShieldCheck,
  Pill,
  Activity,
  Stethoscope,
  Percent,
  Ambulance,
  Apple,
  Building2,
  PhoneCall,
  Star,
  CheckCircle2,
  X
} from 'lucide-react';
import Link from 'next/link';

const TYPING_PHRASES = [
  "Medicines, Insulin or Metformin...",
  "CGM Sensors & Glucometers...",
  "HbA1c & Blood Diagnostics...",
  "Diabetologists & Endocrinologists...",
  "Certified OPD & IPD Clinics...",
  "Low-GI Diabetic Food & Tiffins..."
];

const Hero = () => {
  const router = useRouter();
  const inputRef = useRef(null);

  const [currentBg, setCurrentBg] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Typewriter states
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const bgImages = [
    "https://www.shutterstock.com/image-photo/diabetes-concept-blood-sugar-meter-260nw-2464647841.jpg",
    "https://images.unsplash.com/photo-1624454002429-40ed87a5ec04?q=80&w=1920&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1920&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?q=80&w=1920&auto=format&fit=crop"
  ];

  // Content that changes with the background
  const contentData = [
    {
      badge: "India's Trusted Diabetes Platform",
      title: "Your Health,",
      titleAccent: "Our Primary Mission.",
      description: "Access genuine medicines, 24/7 specialist consultations, and certified diagnostics. Join the movement for Diabetes Reversal."
    },
    {
      badge: "Expert Medical Guidance",
      title: "Consult Top",
      titleAccent: "Endocrinologists.",
      description: "Book video or in-clinic appointments with India's leading specialists. Personalized care plans tailored to your hormonal profile."
    },
    {
      badge: "100% Genuine Pharmacy",
      title: "Medicines Delivered",
      titleAccent: "In 24 Hours.",
      description: "Get authentic diabetes medications and CGMs delivered cold-chain to your doorstep. Flat 20% off on your first order."
    },
    {
      badge: "NABL Accredited Labs",
      title: "Accurate Lab",
      titleAccent: "Diagnostics.",
      description: "Book HbA1c and complete metabolic panels with free home sample collection. Get digital reports within 24 hours."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % bgImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [bgImages.length]);

  // Smooth typewriter effect (pauses when typing or focused)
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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/pharmacy/allproductsandmedicines?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/pharmacy/allproductsandmedicines');
    }
  };

  const categories = [
    { name: "Medicines", href: "/pharmacy", icon: <Pill size={18} />, color: "text-blue-600", bg: "bg-blue-50" },
    { name: "CGM Devices", href: "/shop/cgmdevices", icon: <Activity size={18} />, color: "text-orange-600", bg: "bg-orange-50" },
    { name: "Doctor", href: "/doctor", icon: <Stethoscope size={18} />, color: "text-purple-600", bg: "bg-purple-50" },
    { name: "Lab Tests", href: "/labs", icon: <ShieldCheck size={18} />, color: "text-emerald-600", bg: "bg-emerald-50" },
    { name: "Clinics", href: "/clinic", icon: <Building2 size={18} />, color: "text-indigo-600", bg: "bg-indigo-50" },
    { name: "Nutrition", href: "/food-nutrition", icon: <Apple size={18} />, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  return (
    <section className="relative w-full min-h-[85vh] lg:min-h-screen flex items-center overflow-hidden bg-white">

      {/* --- 1. DYNAMIC BACKGROUND SLIDER --- */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentBg}
            src={bgImages[currentBg]}
            alt={contentData[currentBg].badge}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>
        {/* Professional Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/20 lg:block hidden" />
        <div className="absolute inset-0 bg-white/90 lg:hidden block" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full z-10 relative py-0 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* --- 2. LEFT CONTENT: DYNAMIC & PROFESSIONAL --- */}
          <div className="lg:col-span-8 xl:col-span-7 space-y-8">

            <AnimatePresence mode="wait">
              <motion.div
                key={currentBg}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
              >
                {/* Minimalist Badges */}
                <div className="flex flex-wrap gap-3">
                  <div className="inline-flex items-center gap-2 bg-[#3d3f96]/10 text-[#3d3f96] px-3 py-1.5 rounded-full border border-[#3d3f96]/20 text-[10px] font-bold uppercase tracking-wider">
                    <Star size={12} className="fill-[#3d3f96]" />
                    {contentData[currentBg].badge}
                  </div>
                  <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
                    <Percent size={12} />
                    Flat 20% Off First Order
                  </div>
                </div>

                {/* Professional Headline Scale */}
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                    {contentData[currentBg].title} <br />
                    <span className="text-[#3d3f96]">{contentData[currentBg].titleAccent}</span>
                  </h1>
                  <p className="text-base md:text-lg text-slate-600 font-medium max-w-xl leading-relaxed">
                    {contentData[currentBg].description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* --- TYPEWRITER SEARCH & EMERGENCY ACTION --- */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row gap-4 max-w-3xl">
                <form onSubmit={handleSearchSubmit} className="relative flex-1 group">
                  <div
                    onClick={() => inputRef.current?.focus()}
                    className="relative flex items-center bg-white border border-slate-200 group-focus-within:border-[#3d3f96] group-focus-within:ring-4 group-focus-within:ring-[#3d3f96]/5 rounded-2xl p-1.5 shadow-sm transition-all cursor-text"
                  >
                    <div className="pl-4 pr-2 text-[#3d3f96] shrink-0">
                      <Search size={20} />
                    </div>

                    <div className="relative flex-1 min-w-0">
                      {/* Animated Typewriter Overlay */}
                      {!searchQuery && !isInputFocused && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center text-slate-400 font-medium text-sm truncate pr-4"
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
                        placeholder={isInputFocused ? "Search Medicines, CGMs, Labs..." : ""}
                        className="w-full bg-transparent outline-none text-slate-800 font-semibold text-sm py-3 pr-8"
                        value={searchQuery}
                        onFocus={() => setIsInputFocused(true)}
                        onBlur={() => setIsInputFocused(false)}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />

                      {searchQuery && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchQuery("");
                            inputRef.current?.focus();
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-red-500 rounded-full cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 sm:px-8 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 active:scale-95"
                    >
                      SEARCH
                    </button>
                  </div>
                </form>

                <Link href='/ambulance' className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-3 shadow-lg shadow-red-100 transition-all active:scale-95 shrink-0">
                  <Ambulance size={20} />
                  BOOK AMBULANCE
                </Link>
              </div>

              {/* Quick Links */}
              <div className="flex flex-wrap items-center gap-6 px-2">
                <Link href="/pharmacy/uploadprescription" className="flex items-center gap-2 text-[#3d3f96] font-bold text-xs uppercase tracking-widest hover:underline">
                  <UploadCloud size={18} />
                  Upload Prescription
                </Link>
                <div className="h-4 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                  <PhoneCall size={16} className="text-emerald-500" />
                  Emergency: 1800-DIABETES
                </div>
              </div>
            </motion.div>

            {/* --- CATEGORY GRID --- */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4"
            >
              {categories.map((cat, i) => (
                <Link key={i} href={cat.href}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="group bg-white border border-slate-100 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 shadow-sm hover:shadow-md hover:border-[#3d3f96]/20 transition-all cursor-pointer"
                  >
                    <div className={`${cat.bg} ${cat.color} p-2.5 rounded-xl transition-colors group-hover:bg-[#3d3f96] group-hover:text-white`}>
                      {cat.icon}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tight text-slate-700">{cat.name}</span>
                  </motion.div>
                </Link>
              ))}
            </motion.div>

            {/* Trust Footer */}
            <div className="pt-8 flex flex-wrap gap-8 border-t border-slate-100">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <CheckCircle2 size={14} className="text-emerald-500" /> 100% Genuine
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Truck size={14} className="text-blue-500" /> 24h Delivery
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <ShieldCheck size={14} className="text-purple-500" /> NABL Certified
              </div>
            </div>

          </div>

          {/* --- RIGHT SIDE: CLEAN STATS OVERLAY --- */}
          <div className="hidden lg:col-span-4 xl:col-span-5 lg:flex flex-col items-end justify-center gap-6">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-xl border border-white flex items-center gap-4 min-w-[220px]"
            >
              <div className="bg-blue-50 p-3 rounded-2xl text-[#3d3f96]">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Active Care</p>
                <p className="text-base font-black text-slate-800">50k+ Patients</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="bg-[#3d3f96] p-5 rounded-3xl shadow-xl flex items-center gap-4 min-w-[220px] text-white"
            >
              <div className="bg-white/10 p-3 rounded-2xl">
                <Building2 size={24} className="text-blue-200" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-blue-200 uppercase">Network</p>
                <p className="text-base font-black">25+ Premium Clinics</p>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;