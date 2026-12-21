"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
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
    ArrowLeft,
    ArrowUpRight,
    Beaker,
    Package,
    Calendar,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    Droplets,
    FileText,
    HelpCircle,
    Camera,
    MessageSquare,
    ExternalLink,
    BadgeCheck,
    Info,
    RotateCcw,
    Loader2,
    Phone,
    Mail,
    Truck,
    Award,
    Sparkles,
    Navigation,
    UtensilsCrossed,
} from "lucide-react";
import UserAPI from "../../../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_LAB_IMAGE =
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=900&auto=format&fit=crop";

const MAIN_CATEGORIES = ["All", "Pathology", "Radiology"];
const TEST_TYPES = ["All", "Home Collection", "Walk-In", "Both"];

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

function LabDetailPage() {
    const params = useParams();
    const labId = params?.id;

    // Coordinates from localStorage (passed as lat/lng query params for live distanceText)
    const [coords, setCoords] = useState({ lat: undefined, lng: undefined });
    const [coordsReady, setCoordsReady] = useState(false);

    // API Data States (matching { labDetails, inventorySummary, tests, packages, recentReviews })
    const [labData, setLabData] = useState(null);
    const [initialLoading, setInitialLoading] = useState(true);
    const [catalogLoading, setCatalogLoading] = useState(false);
    const [error, setError] = useState({ hasError: false, message: "" });

    // Catalog Filter States
    const [activeTab, setActiveTab] = useState("all"); // 'all' | 'tests' | 'packages'
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [mainCategory, setMainCategory] = useState("All");
    const [testType, setTestType] = useState("All");

    // Modals
    const [lightboxImg, setLightboxImg] = useState(null);
    const [selectedItemInfo, setSelectedItemInfo] = useState(null);

    // Read saved userCoords from localStorage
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
                    }
                } catch (e) {
                    console.error("Error reading stored user coordinates:", e);
                }
            }
        }
        setCoordsReady(true);
    }, []);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Image helper
    const getImageSrc = (imgPath) => {
        if (!imgPath) return FALLBACK_LAB_IMAGE;
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
        const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    // Initials helper for review avatars
    const getInitials = (name = "P") => {
        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((n) => n[0]?.toUpperCase())
            .join("");
    };

    // Fetch GET /user/labs/public-details/:id
    const fetchLabDetails = useCallback(
        async (isFirstLoad = false) => {
            if (!labId || !coordsReady) return;

            try {
                if (isFirstLoad) {
                    setInitialLoading(true);
                } else {
                    setCatalogLoading(true);
                }
                setError({ hasError: false, message: "" });

                const queryParams = {};
                if (coords.lat !== undefined && coords.lng !== undefined) {
                    queryParams.lat = coords.lat;
                    queryParams.lng = coords.lng;
                }
                if (debouncedSearch) queryParams.search = debouncedSearch;
                if (mainCategory && mainCategory !== "All") queryParams.mainCategory = mainCategory;
                if (testType && testType !== "All") queryParams.testType = testType;

                const res = await UserAPI.getPublicLabFullDetails(labId, queryParams);

                if (res && res.success && res.data) {
                    setLabData(res.data);
                } else {
                    setError({
                        hasError: true,
                        message: res?.message || "Lab not found or currently unavailable.",
                    });
                }
            } catch (err) {
                console.error("Error fetching lab details:", err);
                setError({
                    hasError: true,
                    message:
                        err?.response?.data?.message ||
                        err?.message ||
                        "Unable to load lab details.",
                });
            } finally {
                setInitialLoading(false);
                setCatalogLoading(false);
            }
        },
        [labId, coordsReady, coords, debouncedSearch, mainCategory, testType]
    );

    useEffect(() => {
        if (!coordsReady) return;
        fetchLabDetails(!labData);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchLabDetails, coordsReady]);

    const handleResetCatalogFilters = () => {
        setSearchInput("");
        setDebouncedSearch("");
        setMainCategory("All");
        setTestType("All");
        setActiveTab("all");
    };

    const hasActiveFilters =
        Boolean(debouncedSearch) || mainCategory !== "All" || testType !== "All";

    if (initialLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7f8fc] gap-3 px-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#3d3f96]" size={26} />
                </div>
                <p className="text-sm font-bold text-slate-600">
                    Loading lab profile &amp; diagnostic catalog...
                </p>
            </div>
        );
    }

    if (error.hasError || !labData?.labDetails) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7f8fc] px-4">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mb-3">
                        <AlertCircle size={28} />
                    </div>
                    <h1 className="text-lg font-black text-slate-900">Lab Unavailable</h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                        {error.message || "Lab not found or currently unavailable."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                        <Link
                            href="/labs/alllabs"
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                        >
                            <ArrowLeft size={14} />
                            All Labs
                        </Link>
                        <button
                            type="button"
                            onClick={() => fetchLabDetails(true)}
                            className="inline-flex items-center gap-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                        >
                            <RefreshCw size={14} />
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const lab = labData.labDetails;
    const summary = labData.inventorySummary || {};
    const tests = labData.tests || [];
    const packages = labData.packages || [];
    const reviews = labData.recentReviews || [];
    const galleryImages = lab.gallery || [];
    const delivery = lab.deliveryCharges;

    const showTests = activeTab === "all" || activeTab === "tests";
    const showPackages = activeTab === "all" || activeTab === "packages";

    const mapsUrl =
        lab.location?.lat && lab.location?.lng
            ? `https://www.google.com/maps/search/?api=1&query=${lab.location.lat},${lab.location.lng}`
            : null;

    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-[#f7f8fc] pb-14 pt-4 sm:pt-8 lg:pt-10 relative">
            {/* Top radial ambient glow */}
            <div className="absolute top-0 inset-x-0 h-[360px] bg-gradient-to-b from-indigo-100/50 via-indigo-50/20 to-transparent pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-14 relative z-10">
                {/* --- BREADCRUMB BACK LINK --- */}
                <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                    <Link
                        href="/labs/alllabs"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#3d3f96] transition-colors py-1"
                    >
                        <ArrowLeft size={14} />
                        Back to All Labs
                    </Link>

                    {lab.distanceText && lab.distanceText !== "N/A" && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3d3f96] bg-white border border-indigo-100 px-3 py-1 rounded-full shadow-sm">
                            <Navigation size={11} />
                            {lab.distanceText}
                        </span>
                    )}
                </div>

                {/* --- HERO LAB SHOWCASE CARD --- */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 shadow-[0_14px_45px_rgba(15,23,42,0.05)] mb-6 sm:mb-8">
                    {/* Decorative glow */}
                    <div className="hidden lg:block absolute -top-28 -right-28 w-80 h-80 rounded-full bg-indigo-50/80 blur-3xl pointer-events-none" />

                    <div className="relative z-10 p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
                        {/* LEFT MEDIA COLUMN */}
                        <div className="lg:col-span-4 flex flex-col gap-3">
                            <div className="relative h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm group">
                                <img
                                    src={getImageSrc(lab.profileImage)}
                                    alt={lab.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    onError={(e) => {
                                        e.currentTarget.src = FALLBACK_LAB_IMAGE;
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-slate-950/15" />

                                {/* Top Status Badges */}
                                <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {lab.openStatus && (
                                            <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-slate-900 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                {lab.openStatus}
                                            </span>
                                        )}
                                        {lab.is24x7 && (
                                            <span className="bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                                24x7
                                            </span>
                                        )}
                                    </div>

                                    {galleryImages.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setLightboxImg(getImageSrc(galleryImages[0]))}
                                            className="inline-flex items-center gap-1 bg-slate-900/75 hover:bg-slate-900 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/15 transition-colors cursor-pointer"
                                        >
                                            <Camera size={11} />
                                            {galleryImages.length}
                                        </button>
                                    )}
                                </div>

                                {/* Bottom Overlay Info */}
                                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                                    {lab.timingLabel ? (
                                        <span className="inline-flex items-center gap-1 text-white/95 text-[11px] font-bold truncate">
                                            <Clock size={12} className="text-indigo-300 shrink-0" />
                                            <span className="truncate">{lab.timingLabel}</span>
                                        </span>
                                    ) : (
                                        <span />
                                    )}

                                    <div className="bg-slate-900/85 backdrop-blur-md text-white px-2.5 py-1 rounded-xl flex items-center gap-1 text-xs font-extrabold border border-white/15 shrink-0">
                                        <Star size={12} fill="currentColor" className="text-amber-400" />
                                        <span>{lab.rating ?? 4.5}</span>
                                        <span className="text-slate-300 font-normal">
                                            ({lab.totalReviews ?? 0})
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Thumbnail Gallery Strip */}
                            {galleryImages.length > 0 && (
                                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden">
                                    {galleryImages.map((img, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setLightboxImg(getImageSrc(img))}
                                            className="w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden border-2 border-transparent hover:border-[#3d3f96] shrink-0 transition-all cursor-pointer bg-slate-100"
                                        >
                                            <img
                                                src={getImageSrc(img)}
                                                alt={`${lab.name} gallery ${i + 1}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.src = FALLBACK_LAB_IMAGE;
                                                }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* RIGHT DETAILS COLUMN */}
                        <div className="lg:col-span-8 flex flex-col justify-between min-w-0 gap-5">
                            <div>
                                {/* Trust & Accreditation Pills */}
                                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#3d3f96] bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                                        <Sparkles size={11} className="fill-[#3d3f96]" />
                                        Verified Diagnostic Center
                                    </span>
                                    {lab.nablNumber && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-700 bg-amber-50 border border-amber-200/70 px-3 py-1 rounded-full">
                                            <Award size={12} className="text-amber-600" />
                                            NABL: {lab.nablNumber}
                                        </span>
                                    )}
                                    {lab.isOnline && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                                            <CheckCircle2 size={11} />
                                            Accepting Online Bookings
                                        </span>
                                    )}
                                </div>

                                {/* Lab Name */}
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight break-words">
                                    {lab.name}
                                </h1>

                                {/* Address + Directions */}
                                <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
                                    <p className="inline-flex items-start gap-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                                        <MapPin size={15} className="text-rose-500 shrink-0 mt-0.5" />
                                        <span>
                                            {lab.address ? `${lab.address}, ` : ""}
                                            {lab.city}
                                            {lab.state ? `, ${lab.state}` : ""}
                                            {lab.country ? `, ${lab.country}` : ""}
                                        </span>
                                    </p>

                                    {mapsUrl && (
                                        <a
                                            href={mapsUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#3d3f96] bg-indigo-50/70 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors"
                                        >
                                            Directions
                                            <ExternalLink size={11} />
                                        </a>
                                    )}
                                </div>

                                {/* Direct Contact Buttons */}
                                {(lab.phone || lab.email) && (
                                    <div className="flex flex-wrap items-center gap-2 mt-3">
                                        {lab.phone && (
                                            <a
                                                href={`tel:${lab.phone}`}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 px-3 py-1.5 rounded-xl transition-colors"
                                            >
                                                <Phone size={12} className="text-[#3d3f96]" />
                                                {lab.phone}
                                                {lab.alternatePhone ? ` / ${lab.alternatePhone}` : ""}
                                            </a>
                                        )}
                                        {lab.email && (
                                            <a
                                                href={`mailto:${lab.email}`}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 px-3 py-1.5 rounded-xl transition-colors"
                                            >
                                                <Mail size={12} className="text-[#3d3f96]" />
                                                {lab.email}
                                            </a>
                                        )}
                                    </div>
                                )}

                                {lab.about && (
                                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-3.5 leading-relaxed max-w-3xl">
                                        {lab.about}
                                    </p>
                                )}

                                {/* Feature Pills */}
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {lab.isHomeCollectionAvailable && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-[#3d3f96] border border-indigo-100/80 px-3 py-1.5 rounded-xl">
                                            <Home size={13} />
                                            Home Sample Collection
                                        </span>
                                    )}
                                    {lab.isRapidServiceAvailable && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-3 py-1.5 rounded-xl">
                                            <Zap size={13} />
                                            Rapid Reports
                                        </span>
                                    )}
                                    {lab.isInsuranceAccepted && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 rounded-xl">
                                            <ShieldCheck size={13} />
                                            Insurance:{" "}
                                            {lab.acceptedInsurances?.length > 0
                                                ? lab.acceptedInsurances.join(", ")
                                                : "Accepted"}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* 4-CARD SUMMARY & DELIVERY STRIP */}
                            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
                                <div className="bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-100 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0 shadow-sm">
                                        <Calendar size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Next Slot
                                        </span>
                                        <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 truncate mt-0.5">
                                            {lab.nextAvailableSlot
                                                ? `${lab.nextAvailableSlot.date}`
                                                : "Walk-in / Call"}
                                        </p>
                                        {lab.nextAvailableSlot?.time && (
                                            <p className="text-[10px] font-bold text-[#3d3f96] truncate">
                                                {lab.nextAvailableSlot.time}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-white text-[#3d3f96] border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                        <Beaker size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Lab Tests
                                        </span>
                                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate mt-0.5">
                                            {summary.totalTestsCount ?? tests.length} Tests
                                        </p>
                                        {summary.startingTestPrice && (
                                            <p className="text-[10px] font-bold text-slate-500 truncate">
                                                Starts ₹{summary.startingTestPrice}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-white text-rose-500 border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                        <Package size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Packages
                                        </span>
                                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate mt-0.5">
                                            {summary.totalPackagesCount ?? packages.length} Bundles
                                        </p>
                                        {summary.startingPackagePrice && (
                                            <p className="text-[10px] font-bold text-slate-500 truncate">
                                                Starts ₹{summary.startingPackagePrice}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {delivery ? (
                                    <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3 flex items-start gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 shadow-sm">
                                            <Truck size={15} />
                                        </div>
                                        <div className="min-w-0">
                                            <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Home Visit
                                            </span>
                                            <p className="text-[11px] sm:text-xs font-black text-slate-900 truncate mt-0.5">
                                                ₹{delivery.fixedPrice ?? 0} ({delivery.fixedDistance ?? 0} km)
                                            </p>
                                            <p className="text-[10px] font-bold text-emerald-700 truncate">
                                                {delivery.freeDeliveryThreshold > 0
                                                    ? `Free > ₹${delivery.freeDeliveryThreshold}`
                                                    : delivery.isCodAvailable
                                                        ? "COD Available"
                                                        : "Standard Rates"}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 flex items-start gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-white text-slate-600 border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                            <ShieldCheck size={15} />
                                        </div>
                                        <div className="min-w-0">
                                            <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Starting At
                                            </span>
                                            <p className="text-xs sm:text-sm font-black text-slate-900 truncate mt-0.5">
                                                {summary.startingPrice ? `₹${summary.startingPrice}` : "View Menu"}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-500 truncate">
                                                Verified Pricing
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- ELEVATED CATALOG TABS & FILTER TOOLBAR --- */}
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3.5 sm:p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] mb-6 sm:mb-8 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center bg-slate-100/80 rounded-xl p-1 w-full sm:w-auto">
                            {[
                                { key: "all", label: `All (${tests.length + packages.length})` },
                                { key: "tests", label: `Tests (${tests.length})` },
                                { key: "packages", label: `Packages (${packages.length})` },
                            ].map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setActiveTab(t.key)}
                                    className={`flex-1 sm:flex-initial px-3.5 sm:px-5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeTab === t.key
                                            ? "bg-[#3d3f96] text-white shadow-sm shadow-[#3d3f96]/25"
                                            : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetCatalogFilters}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-full self-start sm:self-center transition-colors"
                            >
                                <RotateCcw size={12} />
                                Reset Filters
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3">
                        <div className="sm:col-span-2 lg:col-span-6 relative">
                            <Search
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search tests or packages offered by this lab..."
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

                        <div className="lg:col-span-3 flex items-center bg-slate-50 border border-slate-200/80 rounded-xl p-1">
                            {MAIN_CATEGORIES.map((cat) => {
                                const active = mainCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setMainCategory(cat)}
                                        className={`flex-1 py-2 px-2 rounded-lg text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${active
                                                ? "bg-[#3d3f96] text-white shadow-sm"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="lg:col-span-3">
                            <select
                                value={testType}
                                onChange={(e) => setTestType(e.target.value)}
                                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96] cursor-pointer"
                            >
                                {TEST_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type === "All" ? "All Service Types" : type}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* --- FILTERING INDICATOR --- */}
                {catalogLoading && (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs font-bold text-[#3d3f96]">
                        <Loader2 size={16} className="animate-spin" />
                        Updating lab catalog...
                    </div>
                )}

                {/* --- EMPTY CATALOG --- */}
                {!catalogLoading &&
                    ((activeTab === "all" && tests.length === 0 && packages.length === 0) ||
                        (activeTab === "tests" && tests.length === 0) ||
                        (activeTab === "packages" && packages.length === 0)) && (
                        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center mb-8 shadow-sm">
                            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 flex items-center justify-center text-[#3d3f96] mb-3">
                                <Beaker size={24} />
                            </div>
                            <p className="text-sm font-black text-slate-900">
                                No matching tests or packages found in this lab
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                Try adjusting your search or filter selections.
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetCatalogFilters}
                                    className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-4 py-2 rounded-xl text-xs font-bold"
                                >
                                    <RotateCcw size={12} />
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    )}

                {/* --- INDIVIDUAL TESTS SECTION (2-Column Mobile Grid) --- */}
                {showTests && tests.length > 0 && (
                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-4 sm:mb-5">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96]">
                                    <Beaker size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-none">
                                        Diagnostic Tests
                                    </h2>
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-0.5">
                                        {tests.length} single test{tests.length === 1 ? "" : "s"} offered by {lab.name}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6"
                        >
                            {tests.map((test) => {
                                const effectivePrice = test.discountPrice ?? test.amount;
                                const hasDiscount = test.amount && effectivePrice < test.amount;
                                const detailTestId = test.masterTestId || test._id;

                                const standardParams = Array.isArray(test.parameters)
                                    ? test.parameters
                                    : [];
                                const customParamNames = Array.isArray(test.customParameters)
                                    ? test.customParameters.map((cp) => cp?.name).filter(Boolean)
                                    : [];
                                const allMarkerNames = [...standardParams, ...customParamNames];

                                return (
                                    <motion.div
                                        key={test._id || test.labTestId}
                                        variants={cardVariants}
                                        className="min-w-0 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_20px_40px_rgba(61,63,150,0.10)] hover:border-indigo-200/80 sm:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                                    >
                                        <div className="min-w-0">
                                            {/* Header Row */}
                                            <div className="flex items-start justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 border border-indigo-100/70 flex items-center justify-center text-[#3d3f96] shrink-0 group-hover:scale-105 transition-transform">
                                                    <Beaker className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                                </div>

                                                <div className="flex flex-wrap justify-end gap-1 min-w-0">
                                                    <span className="text-[8px] sm:text-[10px] font-extrabold bg-slate-100 text-slate-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md uppercase truncate">
                                                        {test.mainCategory || "Pathology"}
                                                    </span>
                                                    {test.testType && (
                                                        <span className="hidden sm:inline-block text-[10px] font-bold bg-indigo-50 text-[#3d3f96] px-2 py-1 rounded-md shrink-0">
                                                            {test.testType}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Code & Gender */}
                                            <div className="flex items-center justify-between gap-1">
                                                {test.testCode ? (
                                                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                                                        {test.testCode}
                                                    </span>
                                                ) : (
                                                    <span />
                                                )}
                                                {test.gender && (
                                                    <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                                        {test.gender === "Both" ? "M/F" : test.gender}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Test Name */}
                                            <h3
                                                className="text-xs sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-2 min-h-[2.1rem] sm:min-h-[2.75rem] mt-1 break-words"
                                                title={test.testName}
                                            >
                                                {test.testName}
                                            </h3>

                                            {/* Specifications Box */}
                                            <div className="bg-slate-50/90 border border-slate-100 rounded-xl sm:rounded-2xl p-2 sm:p-3 my-2.5 sm:my-3.5 space-y-1 sm:space-y-1.5">
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-slate-600 min-w-0">
                                                    <Droplets className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-500 shrink-0" />
                                                    <span className="truncate">{test.sampleType || "Blood"}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-emerald-700 min-w-0">
                                                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                                                    <span className="truncate">
                                                        Report: {test.reportTime || "24 Hours"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-slate-500 min-w-0">
                                                    <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                                                    <span className="truncate">
                                                        {test.precaution || "No special prep"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Biomarkers */}
                                            {allMarkerNames.length > 0 && (
                                                <div className="mb-2.5 sm:mb-3.5">
                                                    <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                                                        <FileText size={10} />
                                                        {allMarkerNames.length} Marker
                                                        {allMarkerNames.length > 1 ? "s" : ""}
                                                    </p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {allMarkerNames.slice(0, 3).map((marker, i) => (
                                                            <span
                                                                key={i}
                                                                className={`text-[9px] sm:text-[10px] font-bold bg-indigo-50/70 text-[#3d3f96] border border-indigo-100/50 px-1.5 sm:px-2 py-0.5 rounded-md truncate max-w-full sm:max-w-[140px] ${i >= 2 ? "hidden sm:inline-block" : ""
                                                                    }`}
                                                            >
                                                                {marker}
                                                            </span>
                                                        ))}
                                                        {allMarkerNames.length > 2 && (
                                                            <span className="sm:hidden text-[9px] font-bold text-slate-400 self-center">
                                                                +{allMarkerNames.length - 2}
                                                            </span>
                                                        )}
                                                        {allMarkerNames.length > 3 && (
                                                            <span className="hidden sm:inline text-[10px] font-bold text-slate-400 self-center">
                                                                +{allMarkerNames.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Pricing & CTA */}
                                        <div className="pt-2.5 sm:pt-3.5 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between gap-1 mb-2.5">
                                                <div className="flex flex-wrap items-baseline gap-1 sm:gap-1.5">
                                                    <span className="text-base sm:text-xl font-black text-slate-900">
                                                        ₹{effectivePrice}
                                                    </span>
                                                    {hasDiscount && (
                                                        <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                                            ₹{test.amount}
                                                        </span>
                                                    )}
                                                </div>
                                                {test.discountPercent > 0 && (
                                                    <span className="text-[8px] sm:text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-100 px-1.5 sm:px-2 py-0.5 rounded-md shrink-0">
                                                        {test.discountPercent}% OFF
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <Link
                                                    href={`/labs/testdetail/${detailTestId}?labId=${lab._id}`}
                                                    className="flex-1 min-w-0"
                                                >
                                                    <button
                                                        type="button"
                                                        className="w-full min-h-[36px] sm:min-h-[42px] bg-[#3d3f96] hover:bg-slate-900 text-white rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 shadow-md shadow-[#3d3f96]/15 transition-all active:scale-95 cursor-pointer"
                                                    >
                                                        <span className="sm:hidden">Book</span>
                                                        <span className="hidden sm:inline">Book Test</span>
                                                        <ArrowUpRight size={13} />
                                                    </button>
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedItemInfo({ type: "test", data: test })}
                                                    title="Parameters & Info"
                                                    aria-label="Test Information"
                                                    className="min-h-[36px] min-w-[36px] sm:min-h-[42px] sm:min-w-[42px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                                                >
                                                    <HelpCircle size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </div>
                )}

                {/* --- HEALTH PACKAGES SECTION (2-Column Mobile Grid) --- */}
                {showPackages && packages.length > 0 && (
                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-4 sm:mb-5">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500">
                                    <Package size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-none">
                                        Health Packages
                                    </h2>
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-0.5">
                                        {packages.length} bundled checkup{packages.length === 1 ? "" : "s"} at special pricing
                                    </p>
                                </div>
                            </div>
                        </div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6"
                        >
                            {packages.map((pkg) => {
                                const effectivePrice = pkg.offerPrice ?? pkg.mrp;
                                const hasDiscount = pkg.mrp && effectivePrice < pkg.mrp;
                                const detailPackageId = pkg.masterPackageId || pkg._id;
                                const sampleText =
                                    pkg.sampleTypes?.length > 0 ? pkg.sampleTypes.join(", ") : "Blood";
                                const includedCount =
                                    pkg.totalTestsIncluded ?? (pkg.tests ? pkg.tests.length : 0);

                                return (
                                    <motion.div
                                        key={pkg._id || pkg.labPackageId}
                                        variants={cardVariants}
                                        className="min-w-0 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_20px_40px_rgba(61,63,150,0.10)] hover:border-indigo-200/80 sm:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                                    >
                                        <div className="min-w-0">
                                            {/* Header Row */}
                                            <div className="flex items-start justify-between gap-1.5 mb-2.5 sm:mb-3.5">
                                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-rose-50 border border-rose-100/70 flex items-center justify-center text-rose-500 shrink-0 group-hover:scale-105 transition-transform">
                                                    <Package className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                                                </div>

                                                <div className="flex flex-wrap justify-end gap-1 min-w-0">
                                                    {pkg.isCustom && (
                                                        <span className="inline-flex items-center gap-0.5 text-[8px] sm:text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200/70 px-1.5 py-0.5 sm:py-1 rounded-md shrink-0">
                                                            <BadgeCheck size={10} />
                                                            <span className="hidden sm:inline">Lab Special</span>
                                                            <span className="sm:hidden">Custom</span>
                                                        </span>
                                                    )}
                                                    <span className="text-[8px] sm:text-[10px] font-extrabold bg-slate-100 text-slate-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md uppercase truncate max-w-[85px] sm:max-w-none">
                                                        {pkg.category || pkg.mainCategory || "Package"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Tags / Gender */}
                                            <div className="flex items-center justify-between gap-1">
                                                {pkg.ageGroup && pkg.ageGroup !== "All" ? (
                                                    <span className="text-[9px] sm:text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded truncate">
                                                        {pkg.ageGroup}
                                                    </span>
                                                ) : (
                                                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                                                        {pkg.mainCategory || "Pathology"}
                                                    </span>
                                                )}
                                                {pkg.gender && (
                                                    <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                                        {pkg.gender === "Both" ? "M/F" : pkg.gender}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Package Name */}
                                            <h3
                                                className="text-xs sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-2 min-h-[2.1rem] sm:min-h-[2.75rem] mt-1 break-words"
                                                title={pkg.packageName}
                                            >
                                                {pkg.packageName}
                                            </h3>

                                            {pkg.shortDescription && (
                                                <p className="hidden sm:line-clamp-2 text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                                                    {pkg.shortDescription}
                                                </p>
                                            )}

                                            {/* Specifications Box */}
                                            <div className="bg-slate-50/90 border border-slate-100 rounded-xl sm:rounded-2xl p-2 sm:p-3 my-2.5 sm:my-3.5 space-y-1 sm:space-y-1.5">
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-slate-600 min-w-0">
                                                    <Droplets className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-500 shrink-0" />
                                                    <span className="truncate">{sampleText}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-emerald-700 min-w-0">
                                                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                                                    <span className="truncate">
                                                        Report: {pkg.reportTime || "24 Hours"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-slate-500 min-w-0">
                                                    <UtensilsCrossed className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                                                    <span className="truncate">
                                                        {pkg.isFastingRequired
                                                            ? `Fasting: ${pkg.fastingDuration || "Required"}`
                                                            : "No fasting required"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Included Tests Preview */}
                                            {pkg.tests?.length > 0 && (
                                                <div className="mb-2.5 sm:mb-3.5">
                                                    <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                                                        <FileText size={10} />
                                                        Includes {includedCount} Test{includedCount > 1 ? "s" : ""}
                                                    </p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {pkg.tests.slice(0, 3).map((t, i) => (
                                                            <span
                                                                key={t._id || i}
                                                                className={`text-[9px] sm:text-[10px] font-bold bg-indigo-50/70 text-[#3d3f96] border border-indigo-100/50 px-1.5 sm:px-2 py-0.5 rounded-md truncate max-w-full sm:max-w-[145px] ${i >= 2 ? "hidden sm:inline-block" : ""
                                                                    }`}
                                                            >
                                                                {t.testName}
                                                            </span>
                                                        ))}
                                                        {pkg.tests.length > 2 && (
                                                            <span className="sm:hidden text-[9px] font-bold text-slate-400 self-center">
                                                                +{pkg.tests.length - 2}
                                                            </span>
                                                        )}
                                                        {pkg.tests.length > 3 && (
                                                            <span className="hidden sm:inline text-[10px] font-bold text-slate-400 self-center">
                                                                +{pkg.tests.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Pricing & CTA */}
                                        <div className="pt-2.5 sm:pt-3.5 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between gap-1 mb-2.5">
                                                <div className="flex flex-wrap items-baseline gap-1 sm:gap-1.5">
                                                    <span className="text-base sm:text-xl font-black text-slate-900">
                                                        ₹{effectivePrice}
                                                    </span>
                                                    {hasDiscount && (
                                                        <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                                            ₹{pkg.mrp}
                                                        </span>
                                                    )}
                                                </div>
                                                {pkg.discountPercent > 0 && (
                                                    <span className="text-[8px] sm:text-[10px] font-extrabold bg-rose-50 text-rose-600 border border-rose-100 px-1.5 sm:px-2 py-0.5 rounded-md shrink-0">
                                                        {pkg.discountPercent}% OFF
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <Link
                                                    href={`/labs/packagedetail/${detailPackageId}?labId=${lab._id}`}
                                                    className="flex-1 min-w-0"
                                                >
                                                    <button
                                                        type="button"
                                                        className="w-full min-h-[36px] sm:min-h-[42px] bg-[#3d3f96] hover:bg-slate-900 text-white rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 shadow-md shadow-[#3d3f96]/15 transition-all active:scale-95 cursor-pointer"
                                                    >
                                                        <span className="sm:hidden">Book</span>
                                                        <span className="hidden sm:inline">Book Package</span>
                                                        <ArrowUpRight size={13} />
                                                    </button>
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedItemInfo({ type: "package", data: pkg })}
                                                    title="Package Details & FAQs"
                                                    aria-label="Package Details"
                                                    className="min-h-[36px] min-w-[36px] sm:min-h-[42px] sm:min-w-[42px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                                                >
                                                    <HelpCircle size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </div>
                )}

                {/* --- RECENT PATIENT REVIEWS SECTION --- */}
                {reviews.length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 lg:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.03)]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96]">
                                    <MessageSquare size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-xl font-black text-slate-900">
                                        Patient Reviews
                                    </h2>
                                    <p className="text-xs font-medium text-slate-500">
                                        Verified feedback from recent bookings
                                    </p>
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl self-start sm:self-center">
                                <Star size={16} fill="currentColor" className="text-amber-400" />
                                <span className="text-base font-black text-slate-900">
                                    {lab.rating ?? 4.5}
                                </span>
                                <span className="text-xs font-semibold text-slate-500">
                                    ({lab.totalReviews ?? reviews.length} total reviews)
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                            {reviews.map((rev) => (
                                <div
                                    key={rev._id}
                                    className="rounded-2xl bg-slate-50/80 border border-slate-100 p-4 flex flex-col justify-between gap-3"
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-8 h-8 rounded-full bg-[#3d3f96] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                                                    {getInitials(rev.userName || "Patient")}
                                                </div>
                                                <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                                    {rev.userName || "Verified Patient"}
                                                </span>
                                            </div>
                                            <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded-lg text-[11px] font-bold text-slate-800 shrink-0">
                                                <Star size={11} fill="currentColor" className="text-amber-400" />
                                                {rev.rating}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            &ldquo;{rev.comment}&rdquo;
                                        </p>
                                    </div>

                                    {rev.createdAt && (
                                        <p className="text-[10px] font-semibold text-slate-400">
                                            {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* --- GALLERY LIGHTBOX MODAL --- */}
            <AnimatePresence>
                {lightboxImg && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightboxImg(null)}
                        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative max-w-3xl w-full bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
                        >
                            <button
                                type="button"
                                onClick={() => setLightboxImg(null)}
                                className="absolute top-3 right-3 z-10 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-white/15 cursor-pointer"
                                aria-label="Close image"
                            >
                                <X size={18} />
                            </button>
                            <img
                                src={lightboxImg}
                                alt="Lab gallery preview"
                                className="w-full max-h-[80vh] object-contain"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- TEST / PACKAGE DETAILS & FAQ MODAL (Bottom Sheet on Mobile) --- */}
            <AnimatePresence>
                {selectedItemInfo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedItemInfo(null)}
                        className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 40 }}
                            transition={{ type: "spring", stiffness: 260, damping: 26 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 w-full sm:max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
                        >
                            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
                                <div className="w-10 h-1 rounded-full bg-slate-200" />
                            </div>

                            <div className="px-4 py-3.5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-block text-[10px] font-extrabold text-[#3d3f96] uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-full">
                                        {selectedItemInfo.type === "test"
                                            ? "Test Overview"
                                            : "Package Overview"}
                                    </span>
                                    <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1.5 break-words">
                                        {selectedItemInfo.type === "test"
                                            ? selectedItemInfo.data.testName
                                            : selectedItemInfo.data.packageName}
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedItemInfo(null)}
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 shrink-0 cursor-pointer"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 pb-8 sm:pb-6 text-xs sm:text-sm text-slate-600">
                                {selectedItemInfo.type === "test" ? (
                                    <>
                                        {selectedItemInfo.data.description && (
                                            <p className="leading-relaxed">{selectedItemInfo.data.description}</p>
                                        )}

                                        {selectedItemInfo.data.parameters?.length > 0 && (
                                            <div>
                                                <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-2">
                                                    Standard Parameters ({selectedItemInfo.data.parameters.length})
                                                </h4>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {selectedItemInfo.data.parameters.map((param, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="text-[11px] font-bold bg-indigo-50 text-[#3d3f96] px-2.5 py-1 rounded-lg"
                                                        >
                                                            {param}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {selectedItemInfo.data.customParameters?.length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                                                    Additional Lab Parameters
                                                </h4>
                                                <div className="space-y-2">
                                                    {selectedItemInfo.data.customParameters.map((cp) => (
                                                        <div
                                                            key={cp._id || cp.name}
                                                            className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                                                        >
                                                            <div>
                                                                <p className="font-bold text-slate-900 text-xs">
                                                                    {cp.name}
                                                                </p>
                                                                {cp.method && (
                                                                    <p className="text-[10px] text-slate-400">
                                                                        Method: {cp.method}
                                                                        {cp.machine ? ` • ${cp.machine}` : ""}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            {(cp.minRef || cp.maxRef || cp.unit) && (
                                                                <span className="text-[11px] font-bold text-[#3d3f96] bg-white border border-slate-200 px-2.5 py-1 rounded-lg self-start sm:self-center">
                                                                    Ref: {cp.minRef}–{cp.maxRef} {cp.unit}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {(selectedItemInfo.data.longDescription ||
                                            selectedItemInfo.data.description) && (
                                                <p className="leading-relaxed">
                                                    {selectedItemInfo.data.longDescription ||
                                                        selectedItemInfo.data.description}
                                                </p>
                                            )}

                                        {(selectedItemInfo.data.preparations || []).length > 0 && (
                                            <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3.5">
                                                <h4 className="font-extrabold text-amber-900 text-xs mb-1.5">
                                                    Preparation Instructions
                                                </h4>
                                                <ul className="list-disc pl-4 space-y-1 text-xs text-amber-800">
                                                    {selectedItemInfo.data.preparations.map((prep, idx) => (
                                                        <li key={idx}>{prep}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {(selectedItemInfo.data.tests || []).length > 0 && (
                                            <div>
                                                <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-2">
                                                    Included Tests ({selectedItemInfo.data.tests.length})
                                                </h4>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {selectedItemInfo.data.tests.map((t, idx) => (
                                                        <span
                                                            key={t._id || idx}
                                                            className="text-[11px] font-bold bg-indigo-50 text-[#3d3f96] px-2.5 py-1 rounded-lg"
                                                        >
                                                            {t.testName}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {(selectedItemInfo.data.detailedDescription || []).map((sec) => (
                                            <div key={sec._id} className="bg-slate-50 rounded-2xl p-3.5">
                                                <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                                    {sec.sectionTitle}
                                                </h4>
                                                <p className="text-xs text-slate-600 mt-1">{sec.sectionContent}</p>
                                            </div>
                                        ))}

                                        {(selectedItemInfo.data.faqs || []).length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                                                    FAQs
                                                </h4>
                                                {selectedItemInfo.data.faqs.map((faq) => (
                                                    <div
                                                        key={faq._id}
                                                        className="border border-slate-100 rounded-xl p-3 space-y-1"
                                                    >
                                                        <p className="font-bold text-slate-900 text-xs">
                                                            {faq.question}
                                                        </p>
                                                        <p className="text-xs text-slate-500">{faq.answer}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default LabDetailPage;