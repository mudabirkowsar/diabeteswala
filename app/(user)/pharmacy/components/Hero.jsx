"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Truck,
  ShieldCheck,
  UploadCloud,
  ArrowRight,
  Clock,
  ShoppingBag,
  CheckCircle2,
  Percent,
  Loader2,
  X,
  Store,
  Pill,
  Star,
  ChevronRight,
  Package,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const springTransition = {
  type: "spring",
  stiffness: 110,
  damping: 22,
  mass: 0.9,
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (custom) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.08,
      ...springTransition,
    },
  }),
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=400&auto=format&fit=crop";

const POPULAR_SEARCHES = [
  "Dolo 650",
  "Metformin",
  "Pan-D",
  "Shelcal 500",
  "Insulin",
];

const PharmacyHero = () => {
  const router = useRouter();
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // 300ms Debounced Search API Trigger
  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await UserAPI.searchMedicines({
          query: query.trim(),
          category: "All",
          page: 1,
        });

        if (response && response.success) {
          setSearchResults(response.data || []);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Medicine search failed:", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside & Escape key listener to dismiss search dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        searchInputRef.current?.blur();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsDropdownOpen(false);
    router.push(
      `/pharmacy/allproductsandmedicines?search=${encodeURIComponent(
        query.trim()
      )}`
    );
  };

  const handleSelectMedicine = (id) => {
    if (!id) return;
    setIsDropdownOpen(false);
    router.push(`/pharmacy/productdetail/${id}`);
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    setIsDropdownOpen(true);
    searchInputRef.current?.focus();
  };

  return (
    <section className="relative w-full bg-gradient-to-b from-[#f8fbff] via-white to-[#f8fafc] overflow-x-clip pt-24 pb-16 lg:pt-28 lg:pb-20 border-b border-slate-200/70">
      {/* Subtle Ambient Healthcare Backdrops */}
      <div className="absolute -top-24 right-0 w-[560px] h-[560px] bg-indigo-100/50 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 -left-24 w-[420px] h-[420px] bg-sky-100/50 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_50%_at_50%_0%,#000_65%,transparent_100%)] opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* --- LEFT COLUMN: SEARCH, CONVERSION & TRUST (Span 7/12) --- */}
        <div className="lg:col-span-7 flex flex-col">
          {/* Top Trust & Social Proof Row */}
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center gap-3 mb-5"
          >
            <div className="inline-flex items-center gap-2 bg-white border border-indigo-100 px-3.5 py-1.5 rounded-full shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Licensed Pharmacy · 100% Genuine
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-amber-50/90 border border-amber-200/70 px-3 py-1.5 rounded-full">
              <Star
                size={13}
                className="text-amber-500 fill-amber-500 shrink-0"
              />
              <span className="text-xs font-bold text-slate-800">4.9</span>
              <span className="text-xs text-slate-500 font-medium">
                (50k+ Orders Delivered)
              </span>
            </div>
          </motion.div>

          {/* Main E-Commerce Headline */}
          <motion.h1
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-3xl sm:text-5xl xl:text-[3.75rem] font-extrabold text-slate-900 leading-[1.1] tracking-tight mb-4"
          >
            Order Genuine Medicines,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] to-[#5a5dbd]">
              Delivered in 24 Hours.
            </span>
          </motion.h1>

          {/* Value Proposition Subheadline */}
          <motion.p
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-base sm:text-lg text-slate-600 max-w-2xl mb-7 leading-relaxed"
          >
            Shop prescription medicines, diabetes essentials, cold-chain
            insulin, and daily health supplements from verified pharmacies at
            best-in-class prices.
          </motion.p>

          {/* --- PRIMARY CONVERSION: LIVE MEDICINE SEARCH BAR --- */}
          <div ref={searchContainerRef} className="relative w-full mb-4 z-40">
            <motion.form
              onSubmit={handleManualSearch}
              custom={3}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="bg-white p-2 rounded-2xl shadow-[0_14px_40px_rgba(15,23,42,0.08)] border border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-[#3d3f96] focus-within:ring-4 focus-within:ring-[#3d3f96]/10 transition-all duration-200"
            >
              <div className="flex items-center gap-3 px-3 py-1.5 w-full min-w-0">
                {isSearching ? (
                  <Loader2
                    className="text-[#3d3f96] animate-spin shrink-0"
                    size={20}
                  />
                ) : (
                  <Search className="text-[#3d3f96] shrink-0" size={20} />
                )}

                <div className="flex flex-col w-full min-w-0">
                  <label
                    htmlFor="hero-medicine-search"
                    className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none"
                  >
                    Search Medicine, Salt or Health Product
                  </label>
                  <input
                    id="hero-medicine-search"
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="e.g. Dolo 650, Metformin, Insulin, Shelcal..."
                    autoComplete="off"
                    className="bg-transparent outline-none text-sm sm:text-base font-semibold text-slate-900 w-full placeholder:text-slate-400 placeholder:font-normal mt-1"
                  />
                </div>

                {query.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      setSearchResults([]);
                      setIsDropdownOpen(false);
                      searchInputRef.current?.focus();
                    }}
                    className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="bg-[#3d3f96] hover:bg-[#2f317c] text-white py-3.5 px-7 rounded-xl font-bold text-sm shadow-md shadow-indigo-900/15 active:scale-[0.98] transition-all duration-200 w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>Search Medicines</span>
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </button>
            </motion.form>

            {/* --- LIVE SEARCH RESULTS POPUP DROPDOWN --- */}
            <AnimatePresence>
              {isDropdownOpen && query.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.99 }}
                  transition={{ duration: 0.18 }}
                  className="absolute top-full left-0 right-0 mt-2.5 bg-white border border-slate-200 rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.16)] overflow-hidden z-50 flex flex-col"
                >
                  {/* Results Header */}
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {isSearching
                        ? "Searching pharmacy inventory..."
                        : `${searchResults.length} Medicine${searchResults.length === 1 ? "" : "s"
                        } Found`}
                    </span>
                    <span className="text-[11px] text-[#3d3f96] font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      Best Live Prices
                    </span>
                  </div>

                  {/* Results List */}
                  <div className="overflow-y-auto divide-y divide-slate-100 max-h-[340px] p-1.5">
                    {!isSearching && searchResults.length === 0 && (
                      <div className="py-10 text-center px-4">
                        <Pill
                          size={30}
                          className="mx-auto text-slate-300 mb-2"
                        />
                        <p className="text-sm font-bold text-slate-700">
                          No matching medicines found
                        </p>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                          We couldn&apos;t find matches for &ldquo;{query}
                          &rdquo;. Try searching by generic salt name or upload
                          your prescription directly.
                        </p>
                      </div>
                    )}

                    {searchResults.map((med) => {
                      const medId = med._id || med.Id;
                      const image =
                        med.image_url && med.image_url.length > 0
                          ? med.image_url[0]
                          : FALLBACK_IMAGE;
                      const hasDiscount =
                        med.isAvailable &&
                        med.discont_percent &&
                        med.discont_percent !== "0%" &&
                        med.discont_percent !== "0";
                      const sellingPrice =
                        med.best_vendor_price || med.best_price;
                      const isRxRequired =
                        (med.prescription_required || "").toUpperCase() ===
                        "YES";

                      return (
                        <button
                          key={medId}
                          type="button"
                          onClick={() => handleSelectMedicine(medId)}
                          className="w-full text-left p-2.5 sm:p-3 hover:bg-indigo-50/60 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-3 group"
                        >
                          {/* Left: Thumbnail & Details */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center">
                              <img
                                src={image}
                                alt={med.name}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_IMAGE;
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#3d3f96] transition-colors truncate">
                                  {med.name}
                                </h4>
                                {isRxRequired ? (
                                  <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded uppercase">
                                    Rx Req
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded uppercase">
                                    OTC
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-500 truncate mt-0.5">
                                {med.salt_composition ||
                                  med.packaging ||
                                  "Standard Pack"}
                              </p>

                              {med.pharmacy_name ? (
                                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                  <Store
                                    size={11}
                                    className="text-indigo-500 shrink-0"
                                  />
                                  Sold by{" "}
                                  <span className="font-semibold text-slate-600">
                                    {med.pharmacy_name}
                                  </span>
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  {med.packaging || "1 Unit"}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Right: Pricing & Action */}
                          <div className="flex items-center gap-3 shrink-0 pl-2">
                            <div className="flex flex-col items-end">
                              {med.isAvailable ? (
                                <>
                                  <div className="flex items-baseline gap-1.5">
                                    <span className="text-sm sm:text-base font-extrabold text-slate-900">
                                      ₹{sellingPrice}
                                    </span>
                                    {parseFloat(med.mrp) >
                                      parseFloat(sellingPrice) && (
                                        <span className="text-xs text-slate-400 line-through">
                                          ₹{med.mrp}
                                        </span>
                                      )}
                                  </div>
                                  {hasDiscount && (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-0.5">
                                      {med.discont_percent} OFF
                                    </span>
                                  )}
                                </>
                              ) : (
                                <div className="text-right">
                                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                                    Out of Stock
                                  </span>
                                  {med.mrp && (
                                    <p className="text-[10px] text-slate-400 line-through mt-0.5">
                                      ₹{med.mrp}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                            <ChevronRight
                              size={16}
                              className="text-slate-300 group-hover:text-[#3d3f96] group-hover:translate-x-0.5 transition-all hidden sm:block"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Sticky Dropdown Footer */}
                  {searchResults.length > 0 && (
                    <button
                      type="button"
                      onClick={handleManualSearch}
                      className="w-full px-4 py-2.5 bg-slate-50 hover:bg-indigo-50/70 border-t border-slate-100 text-xs font-bold text-[#3d3f96] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>View all results for &ldquo;{query}&rdquo;</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Popular Quick-Search Pills */}
          <motion.div
            custom={4}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center gap-2 mb-7"
          >
            <span className="text-xs font-semibold text-slate-400 mr-1">
              Popular:
            </span>
            {POPULAR_SEARCHES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleQuickSearch(item)}
                className="text-xs font-semibold text-slate-600 hover:text-[#3d3f96] bg-white hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
              >
                {item}
              </button>
            ))}
          </motion.div>

          {/* --- DUAL E-COMMERCE ACTION CARDS (Rx Upload + Shop Catalog) --- */}
          <motion.div
            custom={5}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8"
          >
            <Link
              href="/pharmacy/uploadprescription"
              className="group flex items-center justify-between gap-3 bg-white hover:bg-indigo-50/40 border border-slate-200 hover:border-[#3d3f96]/40 p-3.5 rounded-2xl shadow-xs transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-indigo-50 text-[#3d3f96] p-2.5 rounded-xl shrink-0 group-hover:bg-[#3d3f96] group-hover:text-white transition-colors">
                  <UploadCloud size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    Order with Prescription
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    Upload Rx &amp; let pharmacists pack it
                  </p>
                </div>
              </div>
              <ChevronRight
                size={18}
                className="text-slate-400 group-hover:text-[#3d3f96] group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </Link>

            <Link
              href="/pharmacy/allproductsandmedicines"
              className="group flex items-center justify-between gap-3 bg-gradient-to-r from-amber-50/90 to-orange-50/70 hover:from-amber-100/80 hover:to-orange-100/60 border border-amber-200/80 p-3.5 rounded-2xl shadow-xs transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-amber-500 text-white p-2.5 rounded-xl shrink-0">
                  <Percent size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    Flat 20% Off First Order
                  </p>
                  <p className="text-xs text-amber-800/80 font-medium truncate">
                    Browse full medicine catalog
                  </p>
                </div>
              </div>
              <ChevronRight
                size={18}
                className="text-amber-700 group-hover:translate-x-0.5 transition-transform shrink-0"
              />
            </Link>
          </motion.div>

          {/* --- E-COMMERCE TRUST PILLARS --- */}
          <motion.div
            custom={6}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200/80"
          >
            <div className="flex items-center gap-2.5">
              <div className="bg-blue-50 text-[#3d3f96] p-2 rounded-xl shrink-0">
                <Truck size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  24-Hr Delivery
                </p>
                <p className="text-[11px] text-slate-500">Express dispatch</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl shrink-0">
                <ShieldCheck size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  100% Genuine
                </p>
                <p className="text-[11px] text-slate-500">Batch verified</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="bg-sky-50 text-sky-600 p-2 rounded-xl shrink-0">
                <Package size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  Cold-Chain Care
                </p>
                <p className="text-[11px] text-slate-500">Temp controlled</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="bg-amber-50 text-amber-600 p-2 rounded-xl shrink-0">
                <Clock size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  Easy Returns
                </p>
                <p className="text-[11px] text-slate-500">Hassle-free policy</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* --- RIGHT COLUMN: STOREFRONT SHOWCASE CARD (Span 5/12) --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative flex justify-center"
        >
          <div className="relative w-full max-w-[460px] rounded-3xl bg-white p-3 shadow-[0_24px_60px_rgba(15,23,42,0.1)] border border-slate-200/80">
            {/* Main Pharmacy Image */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/4.6] bg-slate-100">
              <img
                src="https://images.pexels.com/photos/19471014/pexels-photo-19471014/free-photo-of-woman-working-in-a-laboratory.jpeg?cs=tinysrgb&dpr=1&w=500"
                alt="Verified pharmacy store and cold-chain medicine packaging"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />

              {/* Top-Left Live Dispatch Pill */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-md border border-white/60 flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Same-Day Dispatch
                  </p>
                  <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                    Pharmacist Online Now
                  </p>
                </div>
              </div>

              {/* Bottom Storefront Promo & Quick Shop Card */}
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/70">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg">
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        Verified Partner Pharmacies
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Free delivery on orders above ₹499
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-indigo-50 text-[#3d3f96] p-2 rounded-xl">
                      <ShoppingBag size={18} />
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-slate-900 leading-none">
                        Save up to 20%
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        On all prescription &amp; OTC meds
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/pharmacy/allproductsandmedicines"
                    className="bg-[#3d3f96] hover:bg-[#2f317c] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shrink-0 inline-flex items-center gap-1"
                  >
                    <span>Shop Now</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PharmacyHero;