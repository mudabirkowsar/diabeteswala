"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    MapPin,
    Navigation,
    Star,
    Clock,
    Truck,
    ShieldCheck,
    ArrowRight,
    ArrowUpRight,
    Loader2,
    AlertCircle,
    RefreshCw,
    Store,
    Plus,
    ExternalLink,
    Camera,
} from "lucide-react";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_PHARMACY_IMAGE =
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=700&auto=format&fit=crop";

function NearbyPharmacies() {
    const router = useRouter();

    const [coords, setCoords] = useState({ lat: undefined, lng: undefined });
    const [coordsReady, setCoordsReady] = useState(false);
    const [detectingGps, setDetectingGps] = useState(false);
    const [hasLiveGps, setHasLiveGps] = useState(false);

    const [pharmacies, setPharmacies] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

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

    // Safe image URL formatter
    const getImageSrc = (imgPath) => {
        if (!imgPath) return FALLBACK_PHARMACY_IMAGE;
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
        const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    // Fetch nearby pharmacies and show top 4
    const fetchNearbyPharmacies = useCallback(async () => {
        if (!coordsReady) return;

        try {
            setLoading(true);
            setError(false);

            const payload = {};
            if (coords.lat !== undefined && coords.lng !== undefined) {
                payload.lat = coords.lat;
                payload.lng = coords.lng;
            }

            const res = await UserAPI.getPharmacies(payload);

            if (res && res.success) {
                const list = res.data || [];
                setPharmacies(list.slice(0, 4));
                setTotalCount(res.count ?? list.length);
            } else {
                setError(true);
            }
        } catch (err) {
            console.error("Error fetching nearby pharmacies:", err);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [coordsReady, coords]);

    useEffect(() => {
        fetchNearbyPharmacies();
    }, [fetchNearbyPharmacies]);

    // Detect live browser GPS location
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
                setDetectingGps(false);
            },
            (geoErr) => {
                console.error("Geolocation error:", geoErr);
                setDetectingGps(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <section className="py-12 sm:py-16 bg-gradient-to-b from-white via-[#f9faff] to-white">
            <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-10 xl:px-16">
                {/* --- HEADER --- */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-10 pb-5 border-b border-slate-200/70">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full mb-2.5">
                            <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <Plus size={10} strokeWidth={3.5} />
                            </span>
                            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">
                                Nearby Medical Stores &amp; Pharmacies
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                            Trusted Local <span className="text-[#3d3f96]">Pharmacy Stores</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 max-w-2xl">
                            Visit a nearby licensed medical store or order doorstep delivery directly from verified neighborhood pharmacies.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={handleDetectLocation}
                            disabled={detectingGps}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-3.5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-60"
                        >
                            {detectingGps ? (
                                <Loader2 size={14} className="animate-spin text-[#3d3f96]" />
                            ) : (
                                <Navigation size={14} className="text-[#3d3f96]" />
                            )}
                            <span>
                                {detectingGps
                                    ? "Detecting..."
                                    : hasLiveGps
                                        ? "Refresh GPS"
                                        : "Find Nearest Stores"}
                            </span>
                        </button>

                        <Link
                            href="/pharmacy/allpharmacies"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#3d3f96] hover:bg-slate-900 px-4 py-2.5 rounded-xl shadow-md shadow-[#3d3f96]/15 transition-all active:scale-95"
                        >
                            <span>All Pharmacies</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>

                {/* --- LOADING SKELETON (4 Storefront Cards) --- */}
                {loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/70 p-3.5 sm:p-5 flex gap-4 animate-pulse"
                            >
                                <div className="w-24 h-24 sm:w-40 sm:h-40 rounded-2xl bg-slate-100 shrink-0" />
                                <div className="flex-1 space-y-3 py-1">
                                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                                    <div className="h-3 bg-slate-100 rounded w-full" />
                                    <div className="h-6 bg-slate-100 rounded-lg w-1/2" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full mt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ERROR STATE --- */}
                {!loading && error && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-3xl bg-rose-50/50 border border-rose-100 text-center">
                        <AlertCircle className="text-rose-500 mb-2" size={32} />
                        <h3 className="text-sm font-black text-slate-800">
                            Unable to load nearby pharmacies
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Please check your connection and try again.
                        </p>
                        <button
                            type="button"
                            onClick={fetchNearbyPharmacies}
                            className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        >
                            <RefreshCw size={13} />
                            Retry
                        </button>
                    </div>
                )}

                {/* --- EMPTY STATE --- */}
                {!loading && !error && pharmacies.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-3xl bg-white border border-slate-200/80 text-center">
                        <Store className="text-slate-300 mb-2" size={34} />
                        <p className="text-sm font-bold text-slate-600">
                            No partner pharmacies found near your location.
                        </p>
                    </div>
                )}

                {/* --- 4 PHARMACY STOREFRONT CARDS (2x2 Grid on Tablet/Desktop, Clean Store Rows on Mobile) --- */}
                {!loading && !error && pharmacies.length > 0 && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                            {pharmacies.map((pharmacy) => {
                                const distanceLabel =
                                    pharmacy.distance && pharmacy.distance !== "N/A"
                                        ? `${pharmacy.distance} km away`
                                        : "Distance N/A";
                                const galleryCount = pharmacy.documents?.pharmacyImages?.length || 0;
                                const mapsUrl =
                                    pharmacy.location?.lat && pharmacy.location?.lng
                                        ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.location.lat},${pharmacy.location.lng}`
                                        : null;

                                return (
                                    <article
                                        key={pharmacy._id}
                                        onClick={() =>
                                            router.push(`/pharmacy/allpharmacies/pharmacydetail/${pharmacy._id}`)
                                        }
                                        className="group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3.5 sm:p-4 lg:p-5 shadow-[0_8px_24px_rgba(15,23,42,0.03)] hover:shadow-[0_18px_40px_rgba(61,63,150,0.10)] hover:border-indigo-200 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3.5"
                                    >
                                        {/* Top Row: Storefront Image + Store Info */}
                                        <div className="flex gap-3.5 sm:gap-4 lg:gap-5 min-w-0">
                                            {/* Left Storefront Thumbnail */}
                                            <div className="relative w-24 h-24 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/60 shrink-0">
                                                <img
                                                    src={getImageSrc(pharmacy.profileImage)}
                                                    alt={pharmacy.name || "Pharmacy Store"}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                    onError={(e) => {
                                                        e.currentTarget.src = FALLBACK_PHARMACY_IMAGE;
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                                                {/* Pharmacy Green Medical Cross Emblem */}
                                                <div
                                                    className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-md border border-white/30"
                                                    title="Licensed Pharmacy"
                                                >
                                                    <Plus size={14} strokeWidth={3.5} />
                                                </div>

                                                {/* Gallery Count */}
                                                {galleryCount > 0 && (
                                                    <span className="hidden sm:inline-flex items-center gap-1 absolute top-2 right-2 bg-slate-900/75 backdrop-blur-md text-white px-2 py-0.5 rounded-md text-[9px] font-bold">
                                                        <Camera size={9} />
                                                        {galleryCount}
                                                    </span>
                                                )}

                                                {/* Store Online / 24x7 Status */}
                                                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1">
                                                    <span className="inline-flex items-center gap-1 bg-white/95 text-slate-900 px-2 py-0.5 rounded-md text-[9px] font-extrabold shadow-sm truncate">
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${pharmacy.isOnline
                                                                    ? "bg-emerald-500 animate-pulse"
                                                                    : "bg-slate-400"
                                                                }`}
                                                        />
                                                        {pharmacy.is24x7 ? "24/7" : pharmacy.isOnline ? "Open" : "Store"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Right Store Identity */}
                                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                <div>
                                                    {/* Top Metadata: Distance + Rating */}
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-extrabold text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded-md truncate">
                                                            <Navigation size={10} className="shrink-0" />
                                                            {distanceLabel}
                                                        </span>

                                                        <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200/60 text-slate-900 px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-black shrink-0">
                                                            <Star size={11} fill="currentColor" className="text-amber-500" />
                                                            <span>{pharmacy.rating ?? 4.8}</span>
                                                            <span className="text-slate-400 font-semibold hidden sm:inline">
                                                                ({pharmacy.totalReviews ?? 0})
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Store Name */}
                                                    <h3
                                                        className="text-sm sm:text-lg font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-1 sm:line-clamp-2 leading-snug mt-1 break-words"
                                                        title={pharmacy.name}
                                                    >
                                                        {pharmacy.name}
                                                    </h3>

                                                    {/* Store Address */}
                                                    <div className="flex items-start gap-1.5 text-slate-500 mt-1.5">
                                                        <MapPin size={13} className="text-rose-500 shrink-0 mt-0.5" />
                                                        <p className="text-[11px] sm:text-xs font-medium leading-snug line-clamp-2">
                                                            {pharmacy.address ? `${pharmacy.address}, ` : ""}
                                                            {pharmacy.city}
                                                            {pharmacy.state ? `, ${pharmacy.state}` : ""}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Storefront Operational Badges (Desktop/Tablet inline) */}
                                                <div className="hidden sm:flex flex-wrap items-center gap-1.5 mt-3">
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg">
                                                        <Clock size={11} />
                                                        {pharmacy.openStatus || (pharmacy.is24x7 ? "Open 24/7" : "Open Now")}
                                                    </span>

                                                    {pharmacy.isHomeDeliveryAvailable && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-50 text-[#3d3f96] border border-indigo-100 px-2.5 py-1 rounded-lg">
                                                            <Truck size={11} />
                                                            Home Delivery
                                                        </span>
                                                    )}

                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                                                        <ShieldCheck size={11} className="text-emerald-600" />
                                                        Licensed Store
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Mobile Operational Badges Row */}
                                        <div className="flex sm:hidden flex-wrap items-center gap-1.5">
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg">
                                                <Clock size={10} />
                                                {pharmacy.openStatus || (pharmacy.is24x7 ? "Open 24/7" : "Open Now")}
                                            </span>
                                            {pharmacy.isHomeDeliveryAvailable && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-50 text-[#3d3f96] px-2 py-1 rounded-lg">
                                                    <Truck size={10} />
                                                    Home Delivery
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-lg">
                                                <ShieldCheck size={10} className="text-emerald-600" />
                                                Licensed
                                            </span>
                                        </div>

                                        {/* Action Bar */}
                                        <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(
                                                        `/pharmacy/allpharmacies/pharmacydetail/${pharmacy._id}`
                                                    );
                                                }}
                                                className="flex-1 min-h-[40px] bg-[#3d3f96] hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-[#3d3f96]/15 transition-all cursor-pointer active:scale-95"
                                            >
                                                <Store size={14} />
                                                <span>Visit Pharmacy Store</span>
                                                <ArrowUpRight size={14} />
                                            </button>

                                            {mapsUrl && (
                                                <a
                                                    href={mapsUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="min-h-[40px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#3d3f96]/40 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all shrink-0"
                                                >
                                                    <ExternalLink size={13} className="text-[#3d3f96]" />
                                                    <span className="hidden xs:inline">Directions</span>
                                                </a>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* --- VIEW ALL PHARMACIES CTA --- */}
                        <div className="mt-8 sm:mt-10 text-center">
                            <Link href="/pharmacy/allpharmacies">
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#3d3f96] text-[#3d3f96] hover:text-white border border-indigo-200 hover:border-[#3d3f96] px-6 sm:px-8 py-3.5 rounded-2xl font-extrabold text-xs sm:text-sm shadow-sm transition-all cursor-pointer active:scale-95"
                                >
                                    <Store size={16} />
                                    <span>
                                        Explore All {totalCount > 4 ? `${totalCount}+ ` : ""}Partner Pharmacies
                                    </span>
                                    <ArrowRight size={16} />
                                </button>
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

export default NearbyPharmacies;