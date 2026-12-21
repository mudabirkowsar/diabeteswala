"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Star,
    MapPin,
    Home,
    Zap,
    ShieldCheck,
    Clock,
    Search,
    X,
    SlidersHorizontal,
    ChevronDown,
    ChevronRight,
    ChevronLeft,
    RotateCcw,
    Navigation,
    Building2,
    Beaker,
    Package,
    ArrowLeft,
    ArrowUpRight,
    AlertCircle,
    RefreshCw,
    Loader2,
    Award,
    Sparkles,
} from "lucide-react";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_LAB_IMAGE =
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=700&auto=format&fit=crop";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.05 },
    },
};

const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 120, damping: 18 },
    },
};

function AllLabsPage() {
    const router = useRouter();

    // Coordinates & GPS States
    const [coords, setCoords] = useState({ lat: undefined, lng: undefined });
    const [coordsReady, setCoordsReady] = useState(false);
    const [detectingGps, setDetectingGps] = useState(false);
    const [hasLiveGps, setHasLiveGps] = useState(false);

    // Filter & Pagination States (matching POST /user/labs/nearby)
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [city, setCity] = useState("");
    const [strictCity, setStrictCity] = useState(false);
    const [stateFilter, setStateFilter] = useState("");
    const [country, setCountry] = useState("");
    const [isHomeCollection, setIsHomeCollection] = useState(false);
    const [isRapidService, setIsRapidService] = useState(false);
    const [is24x7Only, setIs24x7Only] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    // API Data States
    const [labs, setLabs] = useState([]);
    const [meta, setMeta] = useState({
        total: 0,
        count: 0,
        currentPage: 1,
        totalPages: 1,
        locationApplied: "",
        maxServiceRadiusKm: 100,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState({ hasError: false, message: "" });

    // Read saved userCoords from localStorage on mount
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedCoords = localStorage.getItem("userCoords");
            if (savedCoords) {
                try {
                    const parsed = JSON.parse(savedCoords);
                    const lat = Number(parsed.lat);
                    const lng = Number(parsed.lng);
                    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
                        setCoords({ lat, lng });
                        setHasLiveGps(true);
                    }
                } catch (e) {
                    console.error("Error reading stored user coordinates:", e);
                }
            }
        }
        setCoordsReady(true);
    }, []);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Image URL formatter
    const getImageSrc = (imgPath) => {
        if (!imgPath) return FALLBACK_LAB_IMAGE;
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
        const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    // Fetch labs from POST /user/labs/nearby
    const fetchLabs = useCallback(async () => {
        if (!coordsReady) return;

        try {
            setLoading(true);
            setError({ hasError: false, message: "" });

            const payload = {
                page,
                limit,
            };

            if (coords.lat !== undefined && coords.lng !== undefined) {
                payload.lat = coords.lat;
                payload.lng = coords.lng;
            }
            if (debouncedSearch) payload.search = debouncedSearch;
            if (city.trim()) {
                payload.city = city.trim();
                if (strictCity) payload.strictCity = true;
            }
            if (stateFilter.trim()) payload.state = stateFilter.trim();
            if (country.trim()) payload.country = country.trim();

            if (isHomeCollection) payload.isHomeCollectionAvailable = true;
            if (isRapidService) payload.isRapidServiceAvailable = true;
            if (is24x7Only) payload.is24x7 = true;

            const res = await UserAPI.getPublicNearbyLabs(payload);

            if (res && res.success) {
                setLabs(res.data || []);
                setMeta({
                    total: res.total ?? 0,
                    count: res.count ?? (res.data ? res.data.length : 0),
                    currentPage: res.currentPage ?? page,
                    totalPages: res.totalPages ?? 1,
                    locationApplied: res.locationApplied || "",
                    maxServiceRadiusKm: res.maxServiceRadiusKm ?? 100,
                });
            } else {
                setError({
                    hasError: true,
                    message: res?.message || "Failed to fetch diagnostic labs.",
                });
            }
        } catch (err) {
            console.error("Error fetching labs:", err);
            setError({
                hasError: true,
                message:
                    err?.response?.data?.message ||
                    err?.message ||
                    "Unable to load nearby diagnostic labs.",
            });
        } finally {
            setLoading(false);
        }
    }, [
        coordsReady,
        coords,
        page,
        limit,
        debouncedSearch,
        city,
        strictCity,
        stateFilter,
        country,
        isHomeCollection,
        isRapidService,
        is24x7Only,
    ]);

    useEffect(() => {
        fetchLabs();
    }, [fetchLabs]);

    // Detect live GPS coordinates
    const handleDetectLocation = () => {
        if (typeof window === "undefined" || !navigator.geolocation) return;
        setDetectingGps(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const nextCoords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                localStorage.setItem("userCoords", JSON.stringify(nextCoords));
                setCoords(nextCoords);
                setHasLiveGps(true);
                setPage(1);
                setDetectingGps(false);
            },
            (geoErr) => {
                console.error("Geolocation error:", geoErr);
                setDetectingGps(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleResetFilters = () => {
        setSearchInput("");
        setDebouncedSearch("");
        setCity("");
        setStrictCity(false);
        setStateFilter("");
        setCountry("");
        setIsHomeCollection(false);
        setIsRapidService(false);
        setIs24x7Only(false);
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > meta.totalPages || newPage === page) return;
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const activeExtraFiltersCount =
        (city.trim() ? 1 : 0) +
        (stateFilter.trim() ? 1 : 0) +
        (country.trim() ? 1 : 0) +
        (isHomeCollection ? 1 : 0) +
        (isRapidService ? 1 : 0) +
        (is24x7Only ? 1 : 0);

    const hasActiveFilters = Boolean(debouncedSearch) || activeExtraFiltersCount > 0;

    const handleLabClick = (id) => {
        if (id) {
            router.push(`/labs/alllabs/labdetail/${id}`);
        }
    };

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
        for (let i = start; i <= end; i++) pages.push(i);
        return pages;
    };

    return (
        <section className="min-h-screen w-full overflow-x-hidden bg-[#f7f8fc] pb-14 pt-4 sm:pt-8 lg:pt-10 relative">
            {/* Ambient top radial glow */}
            <div className="absolute top-0 inset-x-0 h-[360px] bg-gradient-to-b from-indigo-100/50 via-indigo-50/20 to-transparent pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-14 relative z-10">
                {/* --- TOP BACK LINK --- */}
                <div className="mb-3 sm:mb-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#3d3f96] transition-colors py-1"
                    >
                        <ArrowLeft size={14} />
                        Back to Home
                    </Link>
                </div>

                {/* --- HERO BANNER CARD --- */}
                <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-[0_14px_45px_rgba(15,23,42,0.05)] p-4 sm:p-7 lg:p-9 mb-5 sm:mb-7">
                    {/* Subtle decorative accent circle */}
                    <div className="hidden sm:block absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-50/80 blur-2xl pointer-events-none" />
                    <div className="hidden sm:block absolute -bottom-24 right-44 w-56 h-56 rounded-full bg-rose-50/60 blur-2xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="space-y-2 max-w-2xl min-w-0">
                            <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                                <Sparkles size={11} className="text-[#3d3f96] fill-[#3d3f96] shrink-0" />
                                <span className="text-[10px] font-black text-[#3d3f96] uppercase tracking-wider">
                                    NABL Certified Partner Network
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.12]">
                                Discover Trusted{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3d3f96] to-indigo-500">
                                    Diagnostic Labs
                                </span>{" "}
                                Near You
                            </h1>

                            <p className="text-slate-500 text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                                Compare NABL-accredited pathology &amp; radiology centers sorted by distance, home collection availability, and transparent starting prices.
                            </p>
                        </div>

                        {/* Right Location & Stats Dock */}
                        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={handleDetectLocation}
                                disabled={detectingGps}
                                className="group relative inline-flex items-center justify-center gap-2 text-xs font-extrabold text-white bg-gradient-to-r from-[#3d3f96] to-[#2d2f78] hover:from-[#2d2f78] hover:to-slate-900 px-4 sm:px-5 py-3 rounded-2xl shadow-lg shadow-[#3d3f96]/20 transition-all cursor-pointer active:scale-95 disabled:opacity-60"
                            >
                                {detectingGps ? (
                                    <Loader2 size={15} className="animate-spin" />
                                ) : (
                                    <span className="relative flex items-center justify-center">
                                        {hasLiveGps && (
                                            <span className="absolute inline-flex h-3.5 w-3.5 rounded-full bg-emerald-400 opacity-75 animate-ping" />
                                        )}
                                        <Navigation size={15} className="relative" />
                                    </span>
                                )}
                                <span>
                                    {detectingGps
                                        ? "Detecting Location..."
                                        : hasLiveGps
                                            ? "Update Live GPS"
                                            : "Use My Live GPS"}
                                </span>
                            </button>

                            {!loading && !error.hasError && (
                                <div className="flex items-center justify-center sm:justify-start gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2">
                                    <Building2 size={14} className="text-[#3d3f96] shrink-0" />
                                    <span className="text-xs font-black text-slate-900">
                                        {meta.total} Active Lab{meta.total === 1 ? "" : "s"}
                                    </span>
                                    {meta.locationApplied && (
                                        <span className="text-[10px] font-bold text-slate-500 border-l border-slate-200 pl-2 truncate max-w-[140px]">
                                            {meta.locationApplied}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- ELEVATED SEARCH & FILTER BAR --- */}
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3 sm:p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] mb-6 sm:mb-8 space-y-3">
                    {/* Mobile / Tablet View (< lg) */}
                    <div className="lg:hidden space-y-2.5">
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
                                    placeholder="Search lab, city, or area..."
                                    className="w-full h-11 pl-10 pr-9 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96] focus:bg-white transition-all"
                                />
                                {searchInput && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchInput("")}
                                        aria-label="Clear search"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowMobileFilters((prev) => !prev)}
                                className={`h-11 px-3.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition-all ${showMobileFilters || activeExtraFiltersCount > 0
                                        ? "bg-indigo-50 border-[#3d3f96]/30 text-[#3d3f96]"
                                        : "bg-slate-50 border-slate-200/80 text-slate-700"
                                    }`}
                            >
                                <SlidersHorizontal size={14} />
                                <span className="hidden sm:inline">Location</span>
                                {activeExtraFiltersCount > 0 && (
                                    <span className="w-4 h-4 rounded-full bg-[#3d3f96] text-white text-[10px] font-black flex items-center justify-center">
                                        {activeExtraFiltersCount}
                                    </span>
                                )}
                                <ChevronDown
                                    size={14}
                                    className={`transition-transform duration-200 ${showMobileFilters ? "rotate-180" : ""
                                        }`}
                                />
                            </button>
                        </div>

                        {/* Horizontal Quick Filter Pills */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsHomeCollection((v) => !v);
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 border transition-all ${isHomeCollection
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                                        : "bg-slate-50 text-slate-600 border-slate-200"
                                    }`}
                            >
                                <Home size={11} />
                                Home Collection
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsRapidService((v) => !v);
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 border transition-all ${isRapidService
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                                        : "bg-slate-50 text-slate-600 border-slate-200"
                                    }`}
                            >
                                <Zap size={11} />
                                Rapid Reports
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIs24x7Only((v) => !v);
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 border transition-all ${is24x7Only
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                                        : "bg-slate-50 text-slate-600 border-slate-200"
                                    }`}
                            >
                                <Clock size={11} />
                                24x7 Open
                            </button>
                        </div>

                        <AnimatePresence>
                            {showMobileFilters && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <input
                                                type="text"
                                                value={city}
                                                onChange={(e) => {
                                                    setCity(e.target.value);
                                                    setPage(1);
                                                }}
                                                placeholder="City (e.g. Mohali)"
                                                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96]"
                                            />
                                            <input
                                                type="text"
                                                value={stateFilter}
                                                onChange={(e) => {
                                                    setStateFilter(e.target.value);
                                                    setPage(1);
                                                }}
                                                placeholder="State (e.g. Punjab)"
                                                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96]"
                                            />
                                            <input
                                                type="text"
                                                value={country}
                                                onChange={(e) => {
                                                    setCountry(e.target.value);
                                                    setPage(1);
                                                }}
                                                placeholder="Country (e.g. India)"
                                                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>
                                        {city.trim() && (
                                            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={strictCity}
                                                    onChange={(e) => {
                                                        setStrictCity(e.target.checked);
                                                        setPage(1);
                                                    }}
                                                    className="rounded border-slate-300 text-[#3d3f96] focus:ring-[#3d3f96]"
                                                />
                                                Strictly show labs in {city.trim()} only
                                            </label>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Desktop View (>= lg) */}
                    <div className="hidden lg:block space-y-3">
                        <div className="grid grid-cols-12 gap-3">
                            <div className="col-span-5 relative">
                                <Search
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                                />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="Search lab name, city, state, or address..."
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

                            <div className="col-span-3">
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => {
                                        setCity(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="City (e.g. Mohali)"
                                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96]"
                                />
                            </div>

                            <div className="col-span-2">
                                <input
                                    type="text"
                                    value={stateFilter}
                                    onChange={(e) => {
                                        setStateFilter(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="State (e.g. Punjab)"
                                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96]"
                                />
                            </div>

                            <div className="col-span-2">
                                <input
                                    type="text"
                                    value={country}
                                    onChange={(e) => {
                                        setCountry(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Country (e.g. India)"
                                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/20 focus:border-[#3d3f96]"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsHomeCollection((v) => !v);
                                        setPage(1);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${isHomeCollection
                                            ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm shadow-[#3d3f96]/20"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                        }`}
                                >
                                    <Home size={13} />
                                    Home Collection
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsRapidService((v) => !v);
                                        setPage(1);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${isRapidService
                                            ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm shadow-[#3d3f96]/20"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                        }`}
                                >
                                    <Zap size={13} />
                                    Rapid Reports
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIs24x7Only((v) => !v);
                                        setPage(1);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${is24x7Only
                                            ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm shadow-[#3d3f96]/20"
                                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                        }`}
                                >
                                    <Clock size={13} />
                                    24x7 Open
                                </button>

                                {city.trim() && (
                                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 ml-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={strictCity}
                                            onChange={(e) => {
                                                setStrictCity(e.target.checked);
                                                setPage(1);
                                            }}
                                            className="rounded border-slate-300 text-[#3d3f96] focus:ring-[#3d3f96]"
                                        />
                                        Exact city only
                                    </label>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/70 px-3 py-1.5 rounded-full transition-colors"
                                    >
                                        <RotateCcw size={12} />
                                        Reset Filters
                                    </button>
                                )}

                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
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
                    </div>

                    {hasActiveFilters && (
                        <div className="lg:hidden flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full"
                            >
                                <RotateCcw size={11} />
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>

                {/* --- LOADING SKELETON GRID (2 Columns on Mobile) --- */}
                {loading && (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/70 overflow-hidden animate-pulse"
                            >
                                <div className="h-32 sm:h-44 bg-slate-200/80" />
                                <div className="p-3 sm:p-5 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="h-10 bg-slate-100 rounded-xl" />
                                        <div className="h-10 bg-slate-100 rounded-xl" />
                                    </div>
                                    <div className="h-9 bg-slate-200 rounded-xl w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ERROR STATE --- */}
                {!loading && error.hasError && (
                    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-rose-100 rounded-3xl text-center shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mb-3">
                            <AlertCircle size={26} />
                        </div>
                        <h2 className="text-base font-black text-slate-900">
                            Unable to load labs
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md">
                            {error.message}
                        </p>
                        <button
                            type="button"
                            onClick={fetchLabs}
                            className="mt-5 inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
                        >
                            <RefreshCw size={14} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* --- EMPTY STATE --- */}
                {!loading && !error.hasError && labs.length === 0 && (
                    <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 flex items-center justify-center text-[#3d3f96] mb-3.5">
                            <Building2 size={26} />
                        </div>
                        <h2 className="text-base font-black text-slate-900">
                            No diagnostic labs found
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                            Try clearing your filters or switching your search location.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-5 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-5 py-2.5 rounded-xl text-xs font-bold"
                            >
                                <RotateCcw size={13} />
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}

                {/* --- LABS SHOWCASE GRID (2 Columns on Mobile, 3 on Tablet, 4 on Desktop) --- */}
                {!loading && !error.hasError && labs.length > 0 && (
                    <>
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
                        >
                            {labs.map((lab) => {
                                const distanceLabel = lab.distanceText || "N/A";

                                return (
                                    <motion.article
                                        key={lab._id}
                                        variants={cardVariants}
                                        onClick={() => handleLabClick(lab._id)}
                                        className="min-w-0 group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:shadow-[0_22px_45px_rgba(61,63,150,0.12)] hover:border-indigo-200/80 sm:hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                                    >
                                        {/* --- FULL-BLEED MEDIA HEADER WITH SCRIM --- */}
                                        <div className="relative h-32 sm:h-44 lg:h-48 bg-slate-100 overflow-hidden shrink-0">
                                            <img
                                                src={getImageSrc(lab.profileImage)}
                                                alt={lab.name || "Diagnostic Lab"}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                                onError={(e) => {
                                                    e.currentTarget.src = FALLBACK_LAB_IMAGE;
                                                }}
                                            />

                                            {/* Dark gradient scrim for crisp contrast */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/15" />

                                            {/* Top Row Badges */}
                                            <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between gap-1.5">
                                                <div className="flex flex-wrap gap-1">
                                                    <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-md text-slate-900 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-extrabold shadow-sm">
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${lab.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                                                                }`}
                                                        />
                                                        {lab.isOnline ? "Online" : "Approved"}
                                                    </span>

                                                    {lab.is24x7 && (
                                                        <span className="bg-emerald-600/95 backdrop-blur-md text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-extrabold uppercase">
                                                            24x7
                                                        </span>
                                                    )}
                                                </div>

                                                {lab.isWithinRadius && (
                                                    <span className="hidden sm:inline-flex items-center bg-[#3d3f96]/90 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[9px] font-bold shadow-sm">
                                                        Nearby
                                                    </span>
                                                )}
                                            </div>

                                            {/* Bottom Row: Distance & Rating over Scrim */}
                                            <div className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5">
                                                <span className="inline-flex items-center gap-1 text-white/95 text-[9px] sm:text-[11px] font-bold truncate">
                                                    <Navigation size={10} className="text-indigo-300 shrink-0 sm:w-3 sm:h-3" />
                                                    <span className="truncate">{distanceLabel}</span>
                                                </span>

                                                <div className="bg-slate-900/80 backdrop-blur-md text-white px-1.5 sm:px-2 py-0.5 rounded-lg flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[11px] font-extrabold border border-white/15 shrink-0">
                                                    <Star
                                                        size={9}
                                                        fill="currentColor"
                                                        className="text-amber-400 sm:w-3 sm:h-3"
                                                    />
                                                    <span>{lab.rating ?? 4.5}</span>
                                                    <span className="text-slate-300 font-medium hidden sm:inline">
                                                        ({lab.totalReviews ?? 0})
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* --- CARD BODY --- */}
                                        <div className="p-3 sm:p-4 lg:p-5 flex flex-col flex-1 justify-between min-w-0">
                                            <div className="min-w-0">
                                                {/* NABL Micro-pill (desktop/tablet) */}
                                                {lab.nablNumber && (
                                                    <div className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-[#3d3f96] bg-indigo-50/80 border border-indigo-100 px-2 py-0.5 rounded-md mb-1.5">
                                                        <Award size={11} className="shrink-0" />
                                                        <span>NABL: {lab.nablNumber}</span>
                                                    </div>
                                                )}

                                                {/* Lab Name */}
                                                <h2
                                                    className="text-xs sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors leading-snug line-clamp-2 min-h-[2rem] sm:min-h-[2.75rem] break-words"
                                                    title={lab.name}
                                                >
                                                    {lab.name}
                                                </h2>

                                                {/* Location */}
                                                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 mt-1 flex items-center gap-1 min-w-0">
                                                    <MapPin size={11} className="text-rose-500 shrink-0" />
                                                    <span className="truncate">
                                                        {lab.city}
                                                        {lab.state ? `, ${lab.state}` : ""}
                                                    </span>
                                                </p>

                                                {/* About Snippet (hidden on narrow 2-col mobile to keep cards clean) */}
                                                {lab.about && (
                                                    <p className="hidden sm:line-clamp-2 text-[11px] text-slate-500 mt-2 leading-relaxed">
                                                        {lab.about}
                                                    </p>
                                                )}

                                                {/* Service Capability Pills */}
                                                <div className="mt-2.5 sm:mt-3 flex flex-wrap gap-1 items-center">
                                                    {lab.isHomeCollectionAvailable && (
                                                        <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 bg-indigo-50 text-[#3d3f96] rounded-md sm:rounded-lg">
                                                            <Home size={9} strokeWidth={2.5} className="sm:w-2.5 sm:h-2.5" />
                                                            <span className="hidden sm:inline">Home Collection</span>
                                                            <span className="sm:hidden">Home</span>
                                                        </span>
                                                    )}
                                                    {lab.isRapidServiceAvailable && (
                                                        <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 bg-amber-50 text-amber-700 rounded-md sm:rounded-lg">
                                                            <Zap size={9} strokeWidth={2.5} className="sm:w-2.5 sm:h-2.5" />
                                                            <span className="hidden sm:inline">Rapid Reports</span>
                                                            <span className="sm:hidden">Rapid</span>
                                                        </span>
                                                    )}
                                                    {lab.isInsuranceAccepted && (
                                                        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
                                                            <ShieldCheck size={10} strokeWidth={2.5} />
                                                            Insurance
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Split Inventory Metrics Strip */}
                                                <div className="mt-2.5 sm:mt-3.5 grid grid-cols-2 divide-x divide-slate-200/80 bg-slate-50/90 border border-slate-100 rounded-xl p-1.5 sm:p-2.5">
                                                    <div className="flex flex-col items-center justify-center px-1 text-center">
                                                        <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-slate-400">
                                                            <Beaker size={10} className="text-[#3d3f96]" />
                                                            Tests
                                                        </span>
                                                        <span className="text-xs sm:text-sm font-black text-slate-900">
                                                            {lab.totalTestsCount ?? 0}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col items-center justify-center px-1 text-center">
                                                        <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-slate-400">
                                                            <Package size={10} className="text-rose-500" />
                                                            Packages
                                                        </span>
                                                        <span className="text-xs sm:text-sm font-black text-slate-900">
                                                            {lab.totalPackagesCount ?? 0}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* --- FOOTER PRICE & CTA --- */}
                                            <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                                        Starts From
                                                    </span>
                                                    <p className="text-sm sm:text-lg font-black text-slate-900 leading-tight truncate">
                                                        {lab.startingPrice ? `₹${lab.startingPrice}` : "View Menu"}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleLabClick(lab._id);
                                                    }}
                                                    className="w-full sm:w-auto min-h-[36px] sm:min-h-[40px] bg-[#3d3f96] hover:bg-slate-900 text-white px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shadow-md shadow-[#3d3f96]/15 transition-all cursor-pointer active:scale-95 shrink-0"
                                                >
                                                    <span className="sm:hidden">Explore Lab</span>
                                                    <span className="hidden sm:inline">View Lab</span>
                                                    <ArrowUpRight size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </motion.div>

                        {/* --- PAGINATION --- */}
                        {meta.totalPages > 1 && (
                            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 sm:px-5 py-3.5 shadow-sm">
                                <p className="text-xs font-semibold text-slate-500 text-center sm:text-left">
                                    Page{" "}
                                    <span className="font-black text-slate-900">{meta.currentPage}</span>{" "}
                                    of <span className="font-black text-slate-900">{meta.totalPages}</span>{" "}
                                    <span className="text-slate-400">({meta.total} labs)</span>
                                </p>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() => handlePageChange(page - 1)}
                                        className="h-9 sm:h-10 px-3 sm:px-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 text-xs font-bold"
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
                                                className={`min-w-[38px] h-10 px-2.5 rounded-xl text-xs font-extrabold transition-all ${pageNum === meta.currentPage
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
        </section>
    );
}

export default AllLabsPage;