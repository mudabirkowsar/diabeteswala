"use client";

import React, { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Search,
  X,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Clock,
  Droplets,
  Building2,
  FileText,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
  Users,
  ShieldCheck,
  RefreshCw,
  Eye,
  ChevronDown,
  UtensilsCrossed,
  BadgeCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed
import { useNotification } from "../../../context/NotificationContext"; // Adjust relative path as needed

const MAIN_CATEGORIES = ["All", "Pathology", "Radiology"];

const SUB_CATEGORIES = [
  "All",
  "Full Body",
  "Diabetes",
  "Thyroid",
  "Cardiac",
  "Liver",
  "Kidney",
  "Hormonal",
  "Vitamins",
  "Fever",
  "General",
];

const GENDERS = [
  { label: "All Genders", value: "" },
  { label: "Both", value: "Both" },
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
};

function AllLabPackagesContent() {
  const searchParams = useSearchParams();
  const { showNotification } = useNotification();
  const notifyRef = useRef(showNotification);
  notifyRef.current = showNotification;

  // Read optional initial filters from URL (e.g. /labs/allpackages?labId=...&category=Diabetes)
  const initialLabId = searchParams.get("labId") || "";
  const initialMainCategory = searchParams.get("mainCategory") || "All";
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  // Filter & Pagination States
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [mainCategory, setMainCategory] = useState(initialMainCategory);
  const [category, setCategory] = useState(initialCategory);
  const [gender, setGender] = useState("");
  const [labId, setLabId] = useState(initialLabId);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // API Data States
  const [packages, setPackages] = useState([]);
  const [meta, setMeta] = useState({
    total: 0,
    inventoryPackagesCount: 0,
    otherPackagesCount: 0,
    currentPage: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState({
    hasError: false,
    message: "",
    isAuthError: false,
  });

  // Quick-view modal state to preview labs offering a package
  const [selectedPkgForLabs, setSelectedPkgForLabs] = useState(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch packages from GET /user/labs/all-packages
  const fetchAllPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError({ hasError: false, message: "", isAuthError: false });

      const params = {
        page,
        limit,
      };

      if (debouncedSearch) params.search = debouncedSearch;
      if (mainCategory && mainCategory !== "All") params.mainCategory = mainCategory;
      if (category && category !== "All") params.category = category;
      if (gender) params.gender = gender;
      if (labId) params.labId = labId;

      const response = await UserAPI.getUserAllLabPackages(params);

      if (response && response.success) {
        setPackages(response.data || []);
        setMeta({
          total: response.total ?? 0,
          inventoryPackagesCount: response.inventoryPackagesCount ?? 0,
          otherPackagesCount: response.otherPackagesCount ?? 0,
          currentPage: response.currentPage ?? page,
          totalPages: response.totalPages ?? 1,
        });
      } else {
        setError({
          hasError: true,
          message: response?.message || "Unable to fetch health packages.",
          isAuthError: false,
        });
      }
    } catch (err) {
      console.error("Error loading all lab packages:", err);
      const status = err?.response?.status;
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load lab packages. Please try again.";

      setError({
        hasError: true,
        message: errMsg,
        isAuthError: status === 401 || status === 403,
      });

      if (notifyRef.current) {
        notifyRef.current(errMsg, "error");
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, mainCategory, category, gender, labId]);

  useEffect(() => {
    fetchAllPackages();
  }, [fetchAllPackages]);

  // Handlers
  const handleMainCategoryChange = (val) => {
    setMainCategory(val);
    setPage(1);
  };

  const handleCategoryChange = (val) => {
    setCategory(val);
    setPage(1);
  };

  const handleGenderChange = (val) => {
    setGender(val);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > meta.totalPages || newPage === page) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setMainCategory("All");
    setCategory("All");
    setGender("");
    setLabId("");
    setPage(1);
  };

  const activeDrawerFiltersCount =
    (category !== "All" ? 1 : 0) + (gender ? 1 : 0) + (labId ? 1 : 0);

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    mainCategory !== "All" ||
    category !== "All" ||
    Boolean(gender) ||
    Boolean(labId);

  const getPageNumbers = () => {
    const total = meta.totalPages || 1;
    const current = meta.currentPage || 1;
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, current - Math.floor(maxVisible / 2));
    let end = Math.min(total, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#f8f9ff] via-white to-[#fdfeff] py-5 sm:py-8 lg:py-12">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-16">
        {/* --- TOP NAVIGATION & HEADER --- */}
        <div className="mb-5 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#3d3f96] transition-colors mb-3 sm:mb-4 py-1"
          >
            <ArrowLeft size={14} />
            Back to Home
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/60 px-2.5 sm:px-3 py-1 rounded-full mb-2.5 sm:mb-3">
                <Sparkles size={11} className="text-[#3d3f96] fill-[#3d3f96] shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-black text-[#3d3f96] uppercase tracking-wider">
                  Preventive &amp; Custom Health Checkups
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                All Health <span className="text-[#3d3f96]">Lab Packages</span>
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 sm:mt-2 max-w-2xl leading-relaxed">
                Curated full-body checkups &amp; custom lab bundles offered by certified labs appear first, followed by our standard catalog packages.
              </p>
            </div>

            {/* Responsive Summary Stats */}
            {!loading && !error.hasError && (
              <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
                <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl px-2.5 sm:px-4 py-2 shadow-sm flex flex-col sm:flex-row items-center sm:gap-2 text-center">
                  <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Total
                  </span>
                  <span className="text-xs sm:text-sm font-black text-slate-900">
                    {meta.total}
                  </span>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-100 rounded-xl sm:rounded-2xl px-2.5 sm:px-4 py-2 flex flex-col sm:flex-row items-center justify-center sm:gap-2 text-center">
                  <span className="inline-flex items-center gap-1 text-[9px] sm:text-[11px] font-bold text-emerald-700">
                    <ShieldCheck size={12} className="text-emerald-600 hidden sm:inline shrink-0" />
                    Available
                  </span>
                  <span className="text-xs sm:text-sm font-black text-emerald-700">
                    {meta.inventoryPackagesCount}
                  </span>
                </div>

                <div className="bg-slate-100/80 border border-slate-200/60 rounded-xl sm:rounded-2xl px-2.5 sm:px-4 py-2 flex flex-col sm:flex-row items-center justify-center sm:gap-2 text-center">
                  <span className="text-[9px] sm:text-[11px] font-bold text-slate-500">
                    Catalog
                  </span>
                  <span className="text-xs sm:text-sm font-black text-slate-700">
                    {meta.otherPackagesCount}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* --- RESPONSIVE SEARCH & FILTER BAR --- */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3 sm:p-5 lg:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.03)] mb-5 sm:mb-8 space-y-3 sm:space-y-4">
          {/* MOBILE / TABLET FILTER HEADER (< lg) */}
          <div className="lg:hidden space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search packages, tests, tags..."
                  className="w-full h-10 sm:h-11 pl-10 pr-9 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96] focus:bg-white transition-all"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1.5"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                className={`h-10 sm:h-11 px-3 sm:px-3.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition-all ${
                  showMobileFilters || activeDrawerFiltersCount > 0
                    ? "bg-indigo-50 border-[#3d3f96]/30 text-[#3d3f96]"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">Filters</span>
                {activeDrawerFiltersCount > 0 && (
                  <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#3d3f96] text-white text-[10px] font-black flex items-center justify-center">
                    {activeDrawerFiltersCount}
                  </span>
                )}
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    showMobileFilters ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* Main Category Segmented Tabs */}
            <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-xl p-1">
              {MAIN_CATEGORIES.map((item) => {
                const active = mainCategory.toLowerCase() === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleMainCategoryChange(item)}
                    className={`flex-1 py-1.5 sm:py-2 px-2 rounded-lg text-[11px] sm:text-xs font-extrabold transition-all ${
                      active
                        ? "bg-[#3d3f96] text-white shadow-sm shadow-[#3d3f96]/25"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Collapsible Secondary Mobile Filters */}
            <AnimatePresence>
              {showMobileFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="relative">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96]"
                      >
                        {SUB_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat === "All" ? "All Categories" : cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => handleGenderChange(e.target.value)}
                        className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96]"
                      >
                        {GENDERS.map((g) => (
                          <option key={g.label} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Packages per page
                      </label>
                      <select
                        value={limit}
                        onChange={(e) => {
                          setLimit(Number(e.target.value));
                          setPage(1);
                        }}
                        className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96]"
                      >
                        <option value={12}>12 per page</option>
                        <option value={20}>20 per page</option>
                        <option value={40}>40 per page</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* DESKTOP INLINE TOOLBAR (>= lg) */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-5 relative">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search package name, category, or included tests..."
                className="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96] focus:bg-white transition-all"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="lg:col-span-3 flex items-center bg-slate-50 border border-slate-200/80 rounded-2xl p-1">
              {MAIN_CATEGORIES.map((item) => {
                const active = mainCategory.toLowerCase() === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleMainCategoryChange(item)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
                      active
                        ? "bg-[#3d3f96] text-white shadow-sm shadow-[#3d3f96]/25"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2 relative">
              <SlidersHorizontal
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96] cursor-pointer"
              >
                {SUB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 relative">
              <Users
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                value={gender}
                onChange={(e) => handleGenderChange(e.target.value)}
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96] cursor-pointer"
              >
                {GENDERS.map((g) => (
                  <option key={g.label} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filter Chips & Desktop Per-Page */}
          <div
            className={`flex-wrap items-center justify-between gap-2.5 pt-1 ${
              !hasActiveFilters ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {labId && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-3 py-1 rounded-full">
                  <Building2 size={12} />
                  Prioritizing Selected Lab
                  <button
                    type="button"
                    onClick={() => {
                      setLabId("");
                      setPage(1);
                    }}
                    className="ml-1 hover:text-rose-600"
                    aria-label="Remove lab priority"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/70 px-3 py-1.5 rounded-full transition-colors"
                >
                  <RotateCcw size={11} />
                  Reset Filters
                </button>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-500 ml-auto">
              <span>Show:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value={12}>12</option>
                <option value={20}>20</option>
                <option value={40}>40</option>
              </select>
            </div>
          </div>
        </div>

        {/* --- LOADING SKELETON GRID (2 Columns on Mobile) --- */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 p-3 sm:p-5 lg:p-6 flex flex-col space-y-3 sm:space-y-4 animate-pulse"
              >
                <div className="flex justify-between items-center">
                  <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-slate-100" />
                  <div className="h-4 sm:h-5 bg-slate-100 rounded-full w-16 sm:w-24" />
                </div>
                <div className="h-4 sm:h-5 bg-slate-200 rounded w-4/5" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
                <div className="h-16 sm:h-20 bg-slate-50 rounded-xl sm:rounded-2xl w-full" />
                <div className="flex gap-1.5">
                  <div className="h-4 sm:h-5 bg-slate-100 rounded-md w-14 sm:w-20" />
                  <div className="h-4 sm:h-5 bg-slate-100 rounded-md w-12 sm:w-16" />
                </div>
                <div className="h-9 sm:h-10 bg-slate-200 rounded-xl w-full mt-1" />
              </div>
            ))}
          </div>
        )}

        {/* --- ERROR STATE --- */}
        {!loading && error.hasError && (
          <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 rounded-2xl sm:rounded-3xl bg-rose-50/50 border border-rose-100 text-center">
            <AlertCircle className="text-rose-500 mb-3" size={34} />
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              {error.isAuthError
                ? "Sign in required to view health packages"
                : "Unable to load lab packages"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md">
              {error.message}
            </p>
            <div className="flex items-center gap-3 mt-5">
              {error.isAuthError ? (
                <Link
                  href="/login"
                  className="bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  Go to Login
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={fetchAllPackages}
                  className="inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  <RefreshCw size={14} />
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}

        {/* --- EMPTY STATE --- */}
        {!loading && !error.hasError && packages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 text-center shadow-sm">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#3d3f96] mb-3.5">
              <Package size={24} />
            </div>
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              No matching packages found
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md">
              Try adjusting your search keywords, category, or gender filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
              >
                <RotateCcw size={13} />
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* --- PACKAGES GRID (2 Columns on Mobile, 3 on Tablet, 4 on Desktop) --- */}
        {!loading && !error.hasError && packages.length > 0 && (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6"
            >
              {packages.map((pkg) => {
                const targetId = pkg.packageId || pkg._id;
                const effectivePrice = pkg.minPrice ?? pkg.standardMRP;
                const hasDiscount =
                  pkg.standardMRP &&
                  effectivePrice != null &&
                  pkg.standardMRP > effectivePrice;
                const discountPercent = hasDiscount
                  ? Math.round(
                      ((pkg.standardMRP - effectivePrice) / pkg.standardMRP) * 100
                    )
                  : 0;

                const isBookable = Boolean(
                  pkg.inLabInventory && pkg.labs && pkg.labs.length > 0
                );
                const topLab = pkg.labs && pkg.labs.length > 0 ? pkg.labs[0] : null;
                const displayReportTime = topLab?.reportTime || pkg.reportTime;
                const sampleText =
                  Array.isArray(pkg.sampleTypes) && pkg.sampleTypes.length > 0
                    ? pkg.sampleTypes.join(", ")
                    : "Blood";
                const totalIncludedTests =
                  pkg.testCount ?? (pkg.testNames ? pkg.testNames.length : 0);

                return (
                  <motion.div
                    key={targetId}
                    variants={cardVariants}
                    className={`min-w-0 bg-white rounded-2xl sm:rounded-3xl border p-3 sm:p-5 lg:p-6 shadow-[0_6px_20px_rgba(0,0,0,0.03)] sm:shadow-[0_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(61,63,150,0.08)] sm:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between ${
                      isBookable
                        ? "border-slate-200/80"
                        : "border-slate-200/60 bg-slate-50/30"
                    }`}
                  >
                    <div className="min-w-0">
                      {/* Top Icon & Category / Custom Badges */}
                      <div className="flex justify-between items-start gap-1.5 sm:gap-2 mb-2.5 sm:mb-4">
                        <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-indigo-50 border border-indigo-100/60 flex items-center justify-center text-[#3d3f96] group-hover:scale-105 transition-transform shrink-0">
                          <Package className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>

                        <div className="flex flex-wrap justify-end gap-1 min-w-0">
                          {pkg.isCustom && (
                            <span className="inline-flex items-center gap-0.5 text-[8px] sm:text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200/70 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg shrink-0">
                              <BadgeCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                              <span className="hidden sm:inline">Lab Special</span>
                              <span className="sm:hidden">Custom</span>
                            </span>
                          )}
                          <span className="text-[8px] sm:text-[10px] font-extrabold bg-slate-100 text-slate-700 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg uppercase tracking-wider truncate max-w-[85px] sm:max-w-none">
                            {pkg.category || pkg.mainCategory || "Package"}
                          </span>
                        </div>
                      </div>

                      {/* Target Gender & Age Group */}
                      <div className="flex items-center justify-between gap-1.5 min-w-0">
                        {pkg.ageGroup && pkg.ageGroup !== "All" ? (
                          <span className="text-[9px] sm:text-[10px] font-bold text-indigo-600 bg-indigo-50/70 px-1.5 sm:px-2 py-0.5 rounded-md truncate">
                            {pkg.ageGroup}
                          </span>
                        ) : (
                          <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                            {pkg.mainCategory || "Pathology"}
                          </span>
                        )}

                        {pkg.gender && (
                          <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 sm:px-2 py-0.5 rounded-md shrink-0">
                            <span className="sm:hidden">
                              {pkg.gender === "Both" ? "M/F" : pkg.gender}
                            </span>
                            <span className="hidden sm:inline">
                              {pkg.gender === "Both" ? "Male & Female" : pkg.gender}
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Package Name */}
                      <h3
                        className="text-xs sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors leading-snug line-clamp-2 min-h-[2.1rem] sm:min-h-[2.75rem] mt-1 break-words"
                        title={pkg.packageName}
                      >
                        {pkg.packageName}
                      </h3>

                      {/* Short Description (Hidden on ultra-small cards to keep 2-col height crisp, visible sm+) */}
                      {pkg.shortDescription && (
                        <p className="hidden sm:line-clamp-2 text-xs text-slate-500 font-medium mt-1.5 leading-relaxed">
                          {pkg.shortDescription}
                        </p>
                      )}

                      {/* Package Specifications Box */}
                      <div className="bg-slate-50 border border-slate-100 rounded-xl sm:rounded-2xl p-2 sm:p-3 my-2.5 sm:my-4 space-y-1 sm:space-y-2">
                        <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-slate-600 min-w-0">
                          <Droplets className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-500 shrink-0" />
                          <span className="truncate">{sampleText}</span>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-medium text-slate-500 min-w-0">
                          <UtensilsCrossed className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                          <span className="truncate">
                            {pkg.isFastingRequired
                              ? "Fasting required"
                              : "No fasting required"}
                          </span>
                        </div>
                        {displayReportTime && (
                          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-semibold text-emerald-700 min-w-0">
                            <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">
                              Report: {displayReportTime}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Included Tests Preview */}
                      {pkg.testNames && pkg.testNames.length > 0 && (
                        <div className="mb-2.5 sm:mb-4">
                          <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 sm:mb-1.5 flex items-center gap-1">
                            <FileText size={10} className="shrink-0 sm:w-[11px] sm:h-[11px]" />
                            <span className="truncate">
                              Includes {totalIncludedTests} Test
                              {totalIncludedTests > 1 ? "s" : ""}
                            </span>
                          </p>
                          <div className="flex flex-wrap gap-1 sm:gap-1.5">
                            {pkg.testNames.slice(0, 3).map((testName, idx) => (
                              <span
                                key={idx}
                                className={`text-[9px] sm:text-[10px] font-bold bg-indigo-50/60 text-[#3d3f96] border border-indigo-100/50 px-1.5 sm:px-2 py-0.5 rounded-md truncate max-w-full sm:max-w-[150px] ${
                                  idx >= 2 ? "hidden sm:inline-block" : ""
                                }`}
                              >
                                {testName}
                              </span>
                            ))}
                            {pkg.testNames.length > 2 && (
                              <span className="sm:hidden text-[9px] font-bold text-slate-400 self-center">
                                +{pkg.testNames.length - 2} more
                              </span>
                            )}
                            {pkg.testNames.length > 3 && (
                              <span className="hidden sm:inline text-[10px] font-bold text-slate-400 self-center">
                                +{pkg.testNames.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Pricing, Labs Availability & Action CTA */}
                    <div className="pt-2.5 sm:pt-4 border-t border-slate-100">
                      <div className="flex items-start justify-between gap-1 mb-2.5 sm:mb-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-1 sm:gap-2">
                            <span className="text-base sm:text-xl font-black text-slate-900">
                              ₹{effectivePrice}
                            </span>
                            {hasDiscount && (
                              <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                ₹{pkg.standardMRP}
                              </span>
                            )}
                          </div>

                          {isBookable ? (
                            <button
                              type="button"
                              onClick={() => setSelectedPkgForLabs(pkg)}
                              className="text-[10px] sm:text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 mt-0.5 underline decoration-emerald-300 underline-offset-2 text-left max-w-full"
                            >
                              <Building2 size={10} className="shrink-0 sm:w-[11px] sm:h-[11px]" />
                              <span className="truncate">
                                {pkg.vendorCount}{" "}
                                <span className="hidden sm:inline">certified </span>
                                lab{pkg.vendorCount > 1 ? "s" : ""}
                              </span>
                            </button>
                          ) : (
                            <p
                              className="text-[9px] sm:text-[10px] font-bold text-amber-600 mt-0.5 truncate"
                              title="Currently Not Offered by Nearby Labs"
                            >
                              <span className="sm:hidden">Not offered nearby</span>
                              <span className="hidden sm:inline">
                                Currently Not Offered by Nearby Labs
                              </span>
                            </p>
                          )}
                        </div>

                        {discountPercent > 0 ? (
                          <span className="text-[8px] sm:text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-100 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg shrink-0">
                            {discountPercent}% OFF
                          </span>
                        ) : (
                          !isBookable && (
                            <span className="text-[8px] sm:text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg shrink-0">
                              Catalog
                            </span>
                          )
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <Link
                          href={`/labs/packagedetail/${targetId}`}
                          className="flex-1 min-w-0"
                        >
                          <button
                            type="button"
                            className={`w-full min-h-[36px] sm:min-h-[42px] py-2 sm:py-2.5 px-2.5 sm:px-4 rounded-xl font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition-all active:scale-95 ${
                              isBookable
                                ? "bg-[#3d3f96] hover:bg-[#2d2f75] text-white shadow-sm sm:shadow-md shadow-[#3d3f96]/20"
                                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                            }`}
                          >
                            <span className="sm:hidden truncate">
                              {isBookable ? "Book" : "Details"}
                            </span>
                            <span className="hidden sm:inline truncate">
                              {isBookable
                                ? "Select Lab & Book"
                                : "View Package Details"}
                            </span>
                            <ArrowRight
                              size={12}
                              className="stroke-[2.5] shrink-0 sm:w-[13px] sm:h-[13px]"
                            />
                          </button>
                        </Link>

                        {isBookable && pkg.labs?.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedPkgForLabs(pkg)}
                            title="Compare Labs"
                            aria-label="Compare Labs"
                            className="min-h-[36px] min-w-[36px] sm:min-h-[42px] sm:min-w-[42px] p-2 sm:p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] transition-colors flex items-center justify-center shrink-0"
                          >
                            <Eye size={14} className="sm:w-4 sm:h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* --- RESPONSIVE PAGINATION --- */}
            {meta.totalPages > 1 && (
              <div className="mt-7 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 bg-white border border-slate-200/80 rounded-2xl px-4 sm:px-5 py-3.5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 text-center sm:text-left">
                  Page{" "}
                  <span className="font-black text-slate-900">
                    {meta.currentPage}
                  </span>{" "}
                  of{" "}
                  <span className="font-black text-slate-900">
                    {meta.totalPages}
                  </span>{" "}
                  <span className="text-slate-400">
                    ({meta.total} packages)
                  </span>
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                    className="h-9 sm:h-10 px-3 sm:px-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 text-xs font-bold"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                    <span className="sm:hidden">Prev</span>
                  </button>

                  <div className="hidden sm:flex items-center gap-1.5">
                    {getPageNumbers().map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        className={`min-w-[38px] h-10 px-2.5 rounded-xl text-xs font-extrabold transition-all ${
                          pageNum === meta.currentPage
                            ? "bg-[#3d3f96] text-white shadow-sm shadow-[#3d3f96]/25"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <span className="sm:hidden px-3 text-xs font-black text-slate-800">
                    {meta.currentPage} / {meta.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className="h-9 sm:h-10 px-3 sm:px-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 text-xs font-bold"
                    aria-label="Next page"
                  >
                    <span className="sm:hidden">Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* --- RESPONSIVE LABS COMPARISON MODAL (Bottom Sheet on Mobile, Centered on Desktop) --- */}
      <AnimatePresence>
        {selectedPkgForLabs && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPkgForLabs(null)}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 w-full sm:max-w-2xl max-h-[88vh] sm:max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            >
              {/* Mobile Drag Handle */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1">
                <div className="w-10 h-1 rounded-full bg-slate-200" />
              </div>

              {/* Modal Header */}
              <div className="px-4 py-3.5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block text-[10px] font-extrabold text-[#3d3f96] uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-full">
                    {selectedPkgForLabs.vendorCount} Certified Lab
                    {selectedPkgForLabs.vendorCount > 1 ? "s" : ""} Offering
                  </span>
                  <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1.5 sm:mt-2 leading-snug break-words">
                    {selectedPkgForLabs.packageName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPkgForLabs(null)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
                  aria-label="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Body - Lab Options */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-3 pb-8 sm:pb-6">
                {(selectedPkgForLabs.labs || []).map((lab) => {
                  const labPrice = lab.offerPrice ?? lab.mrp;
                  const hasLabDiscount = lab.mrp && labPrice != null && lab.mrp > labPrice;

                  return (
                    <div
                      key={lab.labPackageId || lab.labId}
                      className="rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 hover:border-[#3d3f96]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-extrabold text-slate-900 break-words">
                            {lab.labName}
                          </h4>
                          {lab.city && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                              <MapPin size={10} />
                              {lab.city}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500">
                          {lab.reportTime && (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <Clock size={12} className="shrink-0" />
                              Report: {lab.reportTime}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[#3d3f96]">
                            <ShieldCheck size={12} className="shrink-0" />
                            {selectedPkgForLabs.testCount || 0} Tests Included
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                        <div className="text-left sm:text-right">
                          <div className="flex items-baseline gap-1.5 sm:justify-end">
                            <span className="text-lg font-black text-slate-900">
                              ₹{labPrice}
                            </span>
                            {hasLabDiscount && (
                              <span className="text-xs text-slate-400 line-through font-semibold">
                                ₹{lab.mrp}
                              </span>
                            )}
                          </div>
                          {lab.discountPercent > 0 && (
                            <span className="text-[10px] font-extrabold text-rose-600">
                              {lab.discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/labs/packagedetail/${
                            selectedPkgForLabs.packageId || selectedPkgForLabs._id
                          }?labId=${lab.labId}`}
                        >
                          <button
                            type="button"
                            className="min-h-[40px] bg-[#3d3f96] hover:bg-[#2d2f75] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all active:scale-95"
                          >
                            Book Package
                            <ArrowRight size={13} />
                          </button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AllLabPackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="w-8 h-8 border-4 border-[#3d3f96] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AllLabPackagesContent />
    </Suspense>
  );
}