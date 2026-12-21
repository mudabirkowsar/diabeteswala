"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    Star,
    MapPin,
    Truck,
    ShieldCheck,
    Clock,
    Search,
    X,
    ArrowLeft,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    RefreshCw,
    Loader2,
    Navigation,
    Store,
    Sparkles,
    Camera,
    RotateCcw,
    Phone,
    Mail,
    ExternalLink,
    Pill,
    Tag,
    Package,
    CheckCircle2,
    MessageSquare,
    Info,
    FileCheck2,
    Banknote,
    Zap,
    Gift,
} from "lucide-react";
import UserAPI from "../../../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_PHARMACY_IMAGE =
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=900&auto=format&fit=crop";

const FALLBACK_MEDICINE_IMAGE =
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=500&auto=format&fit=crop";

const MEDICINE_CATEGORIES = [
    "all",
    "Diabetes",
    "Fever & Pain",
    "Cardiac",
    "Vitamins",
    "Digestive",
    "Skin Care",
    "Antibiotics",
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

function PharmacyDetailPage() {
    const params = useParams();
    const router = useRouter();
    const pharmacyId = params?.id;

    // Coordinates from localStorage (passed as lat/lng for distance calculation)
    const [coords, setCoords] = useState({ lat: undefined, lng: undefined });
    const [coordsReady, setCoordsReady] = useState(false);

    // API Data States
    const [pharmacyData, setPharmacyData] = useState(null);
    const [initialLoading, setInitialLoading] = useState(true);
    const [catalogLoading, setCatalogLoading] = useState(false);
    const [error, setError] = useState({ hasError: false, message: "" });

    // Medicines Query Filters & Pagination
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [onlyOtc, setOnlyOtc] = useState(false);
    const [includeOutOfStock, setIncludeOutOfStock] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);

    // Modals
    const [lightboxImg, setLightboxImg] = useState(null);
    const [selectedMedicine, setSelectedMedicine] = useState(null);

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
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    // Image formatter
    const getImageSrc = (imgPath, fallback = FALLBACK_PHARMACY_IMAGE) => {
        if (!imgPath) return fallback;
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
        const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    const getInitials = (name = "P") =>
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((n) => n[0]?.toUpperCase())
            .join("");

    // Fetch GET /user/pharmacy/details-with-medicines/:id
    const fetchPharmacyDetails = useCallback(
        async (isFirstLoad = false) => {
            if (!pharmacyId || !coordsReady) return;

            try {
                if (isFirstLoad) {
                    setInitialLoading(true);
                } else {
                    setCatalogLoading(true);
                }
                setError({ hasError: false, message: "" });

                const queryParams = {
                    page,
                    limit,
                };

                if (coords.lat !== undefined && coords.lng !== undefined) {
                    queryParams.lat = coords.lat;
                    queryParams.lng = coords.lng;
                }
                if (debouncedSearch) queryParams.search = debouncedSearch;
                if (category && category !== "all") queryParams.category = category;
                if (onlyOtc) queryParams.onlyOtc = true;
                if (includeOutOfStock) queryParams.includeOutOfStock = true;

                const res = await UserAPI.getPharmacyDetailsWithMedicines(
                    pharmacyId,
                    queryParams
                );

                if (res && res.success && res.data) {
                    setPharmacyData(res.data);
                } else {
                    setError({
                        hasError: true,
                        message: res?.message || "Pharmacy profile is inactive or not found.",
                    });
                }
            } catch (err) {
                console.error("Error fetching pharmacy details:", err);
                setError({
                    hasError: true,
                    message:
                        err?.response?.data?.message ||
                        err?.message ||
                        "Unable to load pharmacy details.",
                });
            } finally {
                setInitialLoading(false);
                setCatalogLoading(false);
            }
        },
        [
            pharmacyId,
            coordsReady,
            coords,
            debouncedSearch,
            category,
            onlyOtc,
            includeOutOfStock,
            page,
            limit,
        ]
    );

    useEffect(() => {
        if (!coordsReady) return;
        fetchPharmacyDetails(!pharmacyData);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchPharmacyDetails, coordsReady]);

    const handleResetFilters = () => {
        setSearchInput("");
        setDebouncedSearch("");
        setCategory("all");
        setOnlyOtc(false);
        setIncludeOutOfStock(false);
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        const totalPages = pharmacyData?.pagination?.totalPages || 1;
        if (newPage < 1 || newPage > totalPages || newPage === page) return;
        setPage(newPage);
        window.scrollTo({ top: 320, behavior: "smooth" });
    };

    const handleMedicineClick = (med) => {
        const productId = med.medicineId || med.inventoryId;
        if (productId) {
            router.push(
                `/pharmacy/productdetail/${productId}?pharmacyId=${pharmacyId}`
            );
        }
    };

    const hasActiveFilters =
        Boolean(debouncedSearch) ||
        category !== "all" ||
        onlyOtc ||
        includeOutOfStock;

    if (initialLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7f8fc] gap-3 px-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#3d3f96]" size={26} />
                </div>
                <p className="text-sm font-bold text-slate-600">
                    Loading pharmacy store &amp; medicine inventory...
                </p>
            </div>
        );
    }

    if (error.hasError || !pharmacyData?.pharmacyDetails) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7f8fc] px-4">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mb-3">
                        <AlertCircle size={28} />
                    </div>
                    <h1 className="text-lg font-black text-slate-900">
                        Pharmacy Unavailable
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                        {error.message || "Pharmacy profile is inactive or not found."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                        <Link
                            href="/pharmacy/allpharmacies"
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                        >
                            <ArrowLeft size={14} />
                            All Pharmacies
                        </Link>
                        <button
                            type="button"
                            onClick={() => fetchPharmacyDetails(true)}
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

    const pharmacy = pharmacyData.pharmacyDetails;
    const medicines = pharmacyData.medicines || [];
    const totalMedicines = pharmacyData.totalMedicines ?? medicines.length;
    const pagination = pharmacyData.pagination;
    const reviews = pharmacy.recentReviews || [];
    const galleryImages =
        pharmacy.gallery?.length > 0
            ? pharmacy.gallery
            : pharmacy.documents?.pharmacyImages || [];
    const delivery = pharmacy.deliveryCharges;

    const mapsUrl =
        pharmacy.location?.lat && pharmacy.location?.lng
            ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.location.lat},${pharmacy.location.lng}`
            : null;

    const distanceText =
        pharmacy.distance && pharmacy.distance !== "N/A"
            ? `${pharmacy.distance} km away`
            : null;

    const getPageNumbers = () => {
        const total = pagination?.totalPages || 1;
        const current = pagination?.currentPage || 1;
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
        <div className="min-h-screen w-full overflow-x-hidden bg-[#f7f8fc] pb-14 pt-4 sm:pt-8 lg:pt-10 relative">
            <div className="absolute top-0 inset-x-0 h-[360px] bg-gradient-to-b from-indigo-100/50 via-indigo-50/20 to-transparent pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-14 relative z-10">
                {/* --- BREADCRUMB BACK LINK --- */}
                <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                    <Link
                        href="/pharmacy/allpharmacies"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#3d3f96] transition-colors py-1"
                    >
                        <ArrowLeft size={14} />
                        Back to All Pharmacies
                    </Link>

                    {distanceText && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3d3f96] bg-white border border-indigo-100 px-3 py-1 rounded-full shadow-sm">
                            <Navigation size={11} />
                            {distanceText}
                        </span>
                    )}
                </div>

                {/* --- HERO PHARMACY SHOWCASE CARD --- */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 shadow-[0_14px_45px_rgba(15,23,42,0.05)] mb-6 sm:mb-8">
                    <div className="hidden lg:block absolute -top-28 -right-28 w-80 h-80 rounded-full bg-indigo-50/80 blur-3xl pointer-events-none" />

                    <div className="relative z-10 p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
                        {/* LEFT MEDIA COLUMN */}
                        <div className="lg:col-span-4 flex flex-col gap-3">
                            <div className="relative h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/70 shadow-sm group">
                                <img
                                    src={getImageSrc(pharmacy.profileImage)}
                                    alt={pharmacy.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    onError={(e) => {
                                        e.currentTarget.src = FALLBACK_PHARMACY_IMAGE;
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-slate-950/15" />

                                {/* Top Badges */}
                                <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {pharmacy.openStatus && (
                                            <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-slate-900 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${pharmacy.isOnline
                                                            ? "bg-emerald-500 animate-pulse"
                                                            : "bg-slate-400"
                                                        }`}
                                                />
                                                {pharmacy.openStatus}
                                            </span>
                                        )}
                                        {pharmacy.is24x7 && (
                                            <span className="bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                                24/7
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
                                    {pharmacy.openingTime && pharmacy.closeTime ? (
                                        <span className="inline-flex items-center gap-1 text-white/95 text-[11px] font-bold truncate">
                                            <Clock size={12} className="text-indigo-300 shrink-0" />
                                            <span className="truncate">
                                                {pharmacy.openingTime} – {pharmacy.closeTime}
                                            </span>
                                        </span>
                                    ) : (
                                        <span />
                                    )}

                                    <div className="bg-slate-900/85 backdrop-blur-md text-white px-2.5 py-1 rounded-xl flex items-center gap-1 text-xs font-extrabold border border-white/15 shrink-0">
                                        <Star size={12} fill="currentColor" className="text-amber-400" />
                                        <span>{pharmacy.rating ?? 4.8}</span>
                                        <span className="text-slate-300 font-normal">
                                            ({pharmacy.totalReviews ?? 0})
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Thumbnail Strip */}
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
                                                alt={`${pharmacy.name} gallery ${i + 1}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.src = FALLBACK_PHARMACY_IMAGE;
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
                                {/* Trust & License Pills */}
                                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#3d3f96] bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                                        <Sparkles size={11} className="fill-[#3d3f96]" />
                                        Licensed Pharmacy Store
                                    </span>
                                    {pharmacy.documents?.drugLicenseNumber && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-700 bg-amber-50 border border-amber-200/70 px-3 py-1 rounded-full">
                                            <FileCheck2 size={12} className="text-amber-600" />
                                            DL: {pharmacy.documents.drugLicenseNumber}
                                        </span>
                                    )}
                                    {pharmacy.isOnline && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                                            <CheckCircle2 size={11} />
                                            Accepting Orders
                                        </span>
                                    )}
                                </div>

                                {/* Store Name */}
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight break-words">
                                    {pharmacy.name}
                                </h1>

                                {/* Address + Directions */}
                                <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
                                    <p className="inline-flex items-start gap-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                                        <MapPin size={15} className="text-rose-500 shrink-0 mt-0.5" />
                                        <span>
                                            {pharmacy.address ? `${pharmacy.address}, ` : ""}
                                            {pharmacy.city}
                                            {pharmacy.state ? `, ${pharmacy.state}` : ""}
                                            {pharmacy.country ? `, ${pharmacy.country}` : ""}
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
                                {(pharmacy.phone || pharmacy.email) && (
                                    <div className="flex flex-wrap items-center gap-2 mt-3">
                                        {pharmacy.phone && (
                                            <a
                                                href={`tel:${pharmacy.phone}`}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 px-3 py-1.5 rounded-xl transition-colors"
                                            >
                                                <Phone size={12} className="text-[#3d3f96]" />
                                                {pharmacy.phone}
                                                {pharmacy.alternatePhone ? ` / ${pharmacy.alternatePhone}` : ""}
                                            </a>
                                        )}
                                        {pharmacy.email && (
                                            <a
                                                href={`mailto:${pharmacy.email}`}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 px-3 py-1.5 rounded-xl transition-colors"
                                            >
                                                <Mail size={12} className="text-[#3d3f96]" />
                                                {pharmacy.email}
                                            </a>
                                        )}
                                    </div>
                                )}

                                {pharmacy.about && (
                                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-3.5 leading-relaxed max-w-3xl">
                                        {pharmacy.about}
                                    </p>
                                )}

                                {/* Operational Pills */}
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {pharmacy.isHomeDeliveryAvailable && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-[#3d3f96] border border-indigo-100/80 px-3 py-1.5 rounded-xl">
                                            <Truck size={13} />
                                            Home Delivery Available
                                        </span>
                                    )}
                                    {delivery?.isRapidAvailable && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-3 py-1.5 rounded-xl">
                                            <Zap size={13} />
                                            Rapid Express Delivery
                                        </span>
                                    )}
                                    {(pharmacy.isCodAvailable || delivery?.isCodAvailable) && (
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 rounded-xl">
                                            <Banknote size={13} />
                                            Cash on Delivery
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* 4-CARD SUMMARY & DELIVERY STRIP */}
                            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
                                <div className="bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-100 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0 shadow-sm">
                                        <Clock size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Store Hours
                                        </span>
                                        <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 truncate mt-0.5">
                                            {pharmacy.is24x7
                                                ? "Open 24/7"
                                                : pharmacy.openingTime && pharmacy.closeTime
                                                    ? `${pharmacy.openingTime} - ${pharmacy.closeTime}`
                                                    : "Open Today"}
                                        </p>
                                        {pharmacy.holiday && !pharmacy.is24x7 && (
                                            <p className="text-[10px] font-bold text-rose-500 truncate">
                                                Closed: {pharmacy.holiday}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-white text-[#3d3f96] border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                        <Pill size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Medicines
                                        </span>
                                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate mt-0.5">
                                            {totalMedicines} Products
                                        </p>
                                        <p className="text-[10px] font-bold text-slate-500 truncate">
                                            FEFO Verified Stock
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 shadow-sm">
                                        <Truck size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Delivery Fee
                                        </span>
                                        <p className="text-[11px] sm:text-xs font-black text-slate-900 truncate mt-0.5">
                                            ₹{delivery?.fixedPrice ?? 40}{" "}
                                            {delivery?.fixedDistance ? `(${delivery.fixedDistance} km)` : ""}
                                        </p>
                                        <p className="text-[10px] font-bold text-emerald-700 truncate">
                                            {delivery?.freeDeliveryThreshold > 0
                                                ? `Free > ₹${delivery.freeDeliveryThreshold}`
                                                : "Standard Delivery"}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-white text-slate-700 border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                        <ShieldCheck size={15} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Store Info
                                        </span>
                                        <p className="text-[11px] sm:text-xs font-black text-slate-900 truncate mt-0.5">
                                            {pharmacy.documents?.drugLicenseType || "Retail Pharmacy"}
                                        </p>
                                        <p className="text-[10px] font-bold text-slate-500 truncate">
                                            {delivery?.packagingCharge
                                                ? `Pkg Fee: ₹${delivery.packagingCharge}`
                                                : "100% Genuine"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- MEDICINES FILTER & SEARCH BAR --- */}
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3.5 sm:p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] mb-6 sm:mb-8 space-y-3.5">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                        {/* Search */}
                        <div className="lg:col-span-5 relative">
                            <Search
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search medicine name, salt, manufacturer, or use..."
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

                        {/* Category Dropdown */}
                        <div className="lg:col-span-3">
                            <select
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96] cursor-pointer"
                            >
                                {MEDICINE_CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === "all" ? "All Categories" : cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Toggles: OTC Only + Include Out of Stock */}
                        <div className="lg:col-span-4 flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setOnlyOtc((v) => !v);
                                    setPage(1);
                                }}
                                className={`h-11 px-3.5 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${onlyOtc
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                <CheckCircle2 size={13} />
                                OTC Only
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIncludeOutOfStock((v) => !v);
                                    setPage(1);
                                }}
                                className={`h-11 px-3.5 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${includeOutOfStock
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                <Package size={13} />
                                Show Out of Stock
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-full transition-colors"
                                >
                                    <RotateCcw size={12} />
                                    Reset Filters
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 ml-auto">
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

                {/* --- CATALOG FILTERING INDICATOR --- */}
                {catalogLoading && (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs font-bold text-[#3d3f96]">
                        <Loader2 size={16} className="animate-spin" />
                        Updating medicine inventory...
                    </div>
                )}

                {/* --- EMPTY MEDICINES STATE --- */}
                {!catalogLoading && medicines.length === 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center mb-10 shadow-sm">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 flex items-center justify-center text-[#3d3f96] mb-3">
                            <Pill size={26} />
                        </div>
                        <h2 className="text-base font-black text-slate-900">
                            No medicines found in this pharmacy
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">
                            Try searching another medicine name, salt composition, or clearing filters.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-5 py-2.5 rounded-xl text-xs font-bold"
                            >
                                <RotateCcw size={12} />
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}

                {/* --- MEDICINES INVENTORY GRID (2 Columns on Mobile, 3 on Tablet, 4 on Desktop) --- */}
                {!catalogLoading && medicines.length > 0 && (
                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-4 sm:mb-5">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96]">
                                    <Pill size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-none">
                                        Available Medicines
                                    </h2>
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-0.5">
                                        Showing {medicines.length} of {totalMedicines} product
                                        {totalMedicines === 1 ? "" : "s"}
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
                            {medicines.map((med) => {
                                const productImage = med.image || med.images?.[0];
                                const effectivePrice = med.vendorPrice ?? med.mrp;
                                const hasDiscount = med.mrp && effectivePrice < med.mrp;
                                const isInStock = Boolean(med.isAvailable && (med.stock ?? 0) > 0);

                                return (
                                    <motion.article
                                        key={med.inventoryId || med.medicineId}
                                        variants={cardVariants}
                                        onClick={() => handleMedicineClick(med)}
                                        className={`min-w-0 group bg-white rounded-2xl sm:rounded-3xl border shadow-[0_6px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_20px_40px_rgba(61,63,150,0.10)] hover:border-indigo-200/80 sm:hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer ${isInStock ? "border-slate-200/80" : "border-slate-200/60 opacity-80"
                                            }`}
                                    >
                                        <div className="min-w-0">
                                            {/* Medicine Product Image Header */}
                                            <div className="relative h-32 sm:h-44 bg-slate-50 border-b border-slate-100 overflow-hidden">
                                                <img
                                                    src={getImageSrc(productImage, FALLBACK_MEDICINE_IMAGE)}
                                                    alt={med.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                    onError={(e) => {
                                                        e.currentTarget.src = FALLBACK_MEDICINE_IMAGE;
                                                    }}
                                                />

                                                {/* Top-left Rx / OTC Badge */}
                                                <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                                                    <span
                                                        className={`text-[8px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-md shadow-sm ${med.isRxRequired
                                                                ? "bg-rose-600 text-white"
                                                                : "bg-emerald-600 text-white"
                                                            }`}
                                                    >
                                                        {med.isRxRequired ? "Rx Required" : "OTC"}
                                                    </span>
                                                </div>

                                                {/* Top-right Discount Badge */}
                                                {med.discountPercentage > 0 && (
                                                    <span className="absolute top-2 right-2 text-[8px] sm:text-[10px] font-extrabold bg-amber-400 text-slate-950 px-1.5 sm:px-2 py-0.5 rounded-md shadow-sm">
                                                        {med.discountPercentage}% OFF
                                                    </span>
                                                )}

                                                {/* Bottom Combo Offer Strip */}
                                                {med.comboOffer?.campaignDisplayName && (
                                                    <div className="absolute bottom-2 left-2 right-2 bg-gradient-to-r from-[#3d3f96] to-indigo-600 text-white px-2 py-1 rounded-lg flex items-center gap-1 shadow-md">
                                                        <Gift size={11} className="shrink-0 text-amber-300" />
                                                        <span className="text-[9px] sm:text-[10px] font-extrabold truncate">
                                                            {med.comboOffer.campaignDisplayName}
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Out of stock overlay */}
                                                {!isInStock && (
                                                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center">
                                                        <span className="bg-white/95 text-rose-600 text-[10px] sm:text-xs font-black px-3 py-1 rounded-full shadow">
                                                            Out of Stock
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Medicine Details Body */}
                                            <div className="p-3 sm:p-4 lg:p-5 pb-2 min-w-0">
                                                {med.manufacturers && (
                                                    <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                                                        {med.manufacturers}
                                                    </p>
                                                )}

                                                <h3
                                                    className="text-xs sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-2 min-h-[2rem] sm:min-h-[2.75rem] mt-0.5 break-words"
                                                    title={med.name}
                                                >
                                                    {med.name}
                                                </h3>

                                                {(med.salt_composition || med.salt) && (
                                                    <p className="text-[10px] sm:text-xs font-semibold text-[#3d3f96] mt-1 truncate">
                                                        {med.salt_composition || med.salt}
                                                    </p>
                                                )}

                                                {/* Packaging & Expiry Info Box */}
                                                <div className="bg-slate-50 border border-slate-100 rounded-xl p-2 sm:p-2.5 my-2.5 space-y-1">
                                                    {med.packaging && (
                                                        <div className="flex items-center gap-1.5 text-[9px] sm:text-[11px] font-semibold text-slate-600 min-w-0">
                                                            <Package size={11} className="text-slate-400 shrink-0" />
                                                            <span className="truncate">{med.packaging}</span>
                                                        </div>
                                                    )}
                                                    {med.exp_formatted && med.exp_formatted !== "N/A" && (
                                                        <div className="flex items-center gap-1.5 text-[9px] sm:text-[11px] font-medium text-emerald-700 min-w-0">
                                                            <Clock size={11} className="text-emerald-600 shrink-0" />
                                                            <span className="truncate">Exp: {med.exp_formatted}</span>
                                                        </div>
                                                    )}
                                                    {isInStock && (
                                                        <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-medium text-slate-500 min-w-0">
                                                            <Tag size={11} className="text-indigo-400 shrink-0" />
                                                            <span className="truncate">
                                                                {med.stock} in stock
                                                                {med.batchesCount > 1
                                                                    ? ` (${med.batchesCount} batches)`
                                                                    : ""}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer Pricing & CTA */}
                                        <div className="px-3 sm:px-4 lg:px-5 pb-3 sm:pb-5 pt-2 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between gap-1 mb-2.5">
                                                <div className="flex flex-wrap items-baseline gap-1 sm:gap-1.5">
                                                    <span className="text-base sm:text-xl font-black text-slate-900">
                                                        ₹{effectivePrice}
                                                    </span>
                                                    {hasDiscount && (
                                                        <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                                            ₹{med.mrp}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMedicineClick(med);
                                                    }}
                                                    className={`flex-1 min-w-0 min-h-[36px] sm:min-h-[40px] rounded-xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${isInStock
                                                            ? "bg-[#3d3f96] hover:bg-slate-900 text-white shadow-md shadow-[#3d3f96]/15"
                                                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                                        }`}
                                                >
                                                    <span className="sm:hidden">View</span>
                                                    <span className="hidden sm:inline">View Product</span>
                                                    <ArrowUpRight size={13} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedMedicine(med);
                                                    }}
                                                    title="Medicine Batch & Return Policy"
                                                    aria-label="Quick Details"
                                                    className="min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                                                >
                                                    <Info size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </motion.div>

                        {/* --- PAGINATION --- */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 sm:px-5 py-3.5 shadow-sm">
                                <p className="text-xs font-semibold text-slate-500 text-center sm:text-left">
                                    Page{" "}
                                    <span className="font-black text-slate-900">
                                        {pagination.currentPage}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-black text-slate-900">
                                        {pagination.totalPages}
                                    </span>{" "}
                                    <span className="text-slate-400">
                                        ({pagination.totalItems} medicines)
                                    </span>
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
                                                className={`min-w-[38px] h-10 px-2.5 rounded-xl text-xs font-extrabold transition-all ${pageNum === pagination.currentPage
                                                        ? "bg-[#3d3f96] text-white shadow-sm shadow-[#3d3f96]/25"
                                                        : "text-slate-600 hover:bg-slate-100"
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        ))}
                                    </div>

                                    <span className="sm:hidden px-3 text-xs font-black text-slate-800">
                                        {pagination.currentPage} / {pagination.totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={page >= pagination.totalPages}
                                        onClick={() => handlePageChange(page + 1)}
                                        className="h-9 sm:h-10 px-3 sm:px-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 text-xs font-bold"
                                    >
                                        <span className="sm:hidden">Next</span>
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- RECENT REVIEWS SECTION --- */}
                {reviews.length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 lg:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.03)]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96]">
                                    <MessageSquare size={18} />
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-xl font-black text-slate-900">
                                        Customer Reviews
                                    </h2>
                                    <p className="text-xs font-medium text-slate-500">
                                        Verified feedback on medicine quality &amp; delivery
                                    </p>
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl self-start sm:self-center">
                                <Star size={16} fill="currentColor" className="text-amber-400" />
                                <span className="text-base font-black text-slate-900">
                                    {pharmacy.rating ?? 4.8}
                                </span>
                                <span className="text-xs font-semibold text-slate-500">
                                    ({pharmacy.totalReviews ?? reviews.length} total reviews)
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
                                                    {getInitials(rev.userName || "Customer")}
                                                </div>
                                                <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                                    {rev.userName || "Verified Customer"}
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
                                alt="Pharmacy gallery preview"
                                className="w-full max-h-[80vh] object-contain"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- MEDICINE BATCH, RETURN POLICY & INFO MODAL --- */}
            <AnimatePresence>
                {selectedMedicine && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedMedicine(null)}
                        className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 40 }}
                            transition={{ type: "spring", stiffness: 260, damping: 26 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 w-full sm:max-w-xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
                        >
                            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
                                <div className="w-10 h-1 rounded-full bg-slate-200" />
                            </div>

                            <div className="px-4 py-3.5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-block text-[10px] font-extrabold text-[#3d3f96] uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-full">
                                        {selectedMedicine.bread_crumb || "Medicine Information"}
                                    </span>
                                    <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1.5 break-words">
                                        {selectedMedicine.name}
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedMedicine(null)}
                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 shrink-0 cursor-pointer"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 pb-8 sm:pb-6 text-xs sm:text-sm text-slate-600">
                                {selectedMedicine.description && (
                                    <p className="leading-relaxed">{selectedMedicine.description}</p>
                                )}

                                {selectedMedicine.primary_use && (
                                    <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-3.5">
                                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3d3f96]">
                                            Primary Use
                                        </p>
                                        <p className="text-xs font-bold text-slate-800 mt-0.5">
                                            {selectedMedicine.primary_use}
                                        </p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2.5 text-xs">
                                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                                        <span className="block text-[10px] font-bold text-slate-400 uppercase">
                                            MFG / EXP
                                        </span>
                                        <p className="font-extrabold text-slate-900 mt-0.5">
                                            {selectedMedicine.mfg_formatted || "N/A"} →{" "}
                                            {selectedMedicine.exp_formatted || "N/A"}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                                        <span className="block text-[10px] font-bold text-slate-400 uppercase">
                                            Batch / HSN
                                        </span>
                                        <p className="font-extrabold text-slate-900 mt-0.5">
                                            {selectedMedicine.batch_number || "N/A"} •{" "}
                                            {selectedMedicine.hsn_number || "N/A"}
                                        </p>
                                    </div>
                                </div>

                                {selectedMedicine.returnPolicyText && (
                                    <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3.5 flex items-center gap-2">
                                        <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                                        <span className="text-xs font-bold text-emerald-800">
                                            {selectedMedicine.returnPolicyText}
                                        </span>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => handleMedicineClick(selectedMedicine)}
                                    className="w-full min-h-[44px] bg-[#3d3f96] hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                >
                                    Open Full Product Page
                                    <ArrowUpRight size={14} />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default PharmacyDetailPage;