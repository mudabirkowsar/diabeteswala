"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    MapPin,
    Navigation,
    Star,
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
} from "lucide-react";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_PHARMACY_IMAGE =
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=700&auto=format&fit=crop";

function NearbyPharmacies({ speedSeconds = 34 }) {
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

    // Fetch nearby pharmacies (up to 12 for rich marquee rotation)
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
                setPharmacies(list.slice(0, 12));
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

    // Ensure at least 6 cards in base loop so 6 cards always fill the row cleanly
    const marqueeList = useMemo(() => {
        if (!pharmacies.length) return [];
        const base = [];
        while (base.length < 6) {
            base.push(...pharmacies);
        }
        return [...base, ...base];
    }, [pharmacies]);

    return (
        <section className="py-12 sm:py-16 lg:py-10 bg-gradient-to-b from-white via-[#f9faff] to-white overflow-hidden select-none">
            {/* Scoped Continuous Marquee Keyframes */}
            <style>{`
                @keyframes nearbyPharmacyMarquee {
                    0% {
                        transform: translateX(0%);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }
                .nearby-pharmacy-track {
                    display: flex;
                    width: max-content;
                    animation: nearbyPharmacyMarquee ${speedSeconds}s linear infinite;
                }
                .nearby-pharmacy-wrapper:hover .nearby-pharmacy-track {
                    animation-play-state: paused;
                }
            `}</style>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
                {/* --- HEADER --- */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-9">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full mb-2.5">
                            <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <Plus size={10} strokeWidth={3.5} />
                            </span>
                            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">
                                Nearby Medical Stores &amp; Pharmacies
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
                            Trusted Local <span className="text-[#3d3f96]">Pharmacy Stores</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 sm:mt-2">
                            Visit a nearby licensed medical store or order doorstep delivery from verified neighborhood pharmacies
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={handleDetectLocation}
                            disabled={detectingGps}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#3d3f96] bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-3.5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-60"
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
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#3d3f96] hover:bg-red-500 px-4 py-2.5 rounded-xl shadow-md shadow-[#3d3f96]/15 transition-all active:scale-95"
                        >
                            <span>
                                {totalCount > 0 ? `All ${totalCount}+ Stores` : "All Pharmacies"}
                            </span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>

                {/* --- LOADING SKELETON (6 Compact Cards in a Row) --- */}
                {loading && (
                    <div className="flex overflow-hidden gap-3.5 py-2">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div
                                key={n}
                                className="w-[185px] sm:w-[198px] xl:w-[206px] shrink-0 bg-white rounded-2xl border border-slate-200/70 p-2.5 space-y-2.5 animate-pulse"
                            >
                                <div className="w-full h-28 bg-slate-100 rounded-xl" />
                                <div className="h-3.5 bg-slate-200 rounded w-3/4" />
                                <div className="h-3 bg-slate-100 rounded w-1/2" />
                                <div className="h-8 bg-slate-200 rounded-lg w-full mt-2" />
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

                {/* --- 6-PER-ROW CONTINUOUSLY MOVING PHARMACY CARDS --- */}
                {!loading && !error && pharmacies.length > 0 && (
                    <div className="nearby-pharmacy-wrapper relative w-full overflow-hidden py-3">
                        {/* Soft Left & Right Edge Fades */}
                        <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-10 lg:w-14 bg-gradient-to-r from-[#fbfcff] via-[#fbfcff]/80 to-transparent z-10" />
                        <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-10 lg:w-14 bg-gradient-to-l from-[#fbfcff] via-[#fbfcff]/80 to-transparent z-10" />

                        <div className="nearby-pharmacy-track">
                            {marqueeList.map((pharmacy, idx) => {
                                const distanceLabel =
                                    pharmacy.distance && pharmacy.distance !== "N/A"
                                        ? `${pharmacy.distance} km`
                                        : "Nearby";
                                const mapsUrl =
                                    pharmacy.location?.lat && pharmacy.location?.lng
                                        ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.location.lat},${pharmacy.location.lng}`
                                        : null;

                                return (
                                    <div
                                        key={`${pharmacy._id || "store"}-${idx}`}
                                        className="px-1.5 sm:px-2 shrink-0"
                                    >
                                        <article
                                            onClick={() =>
                                                router.push(
                                                    `/pharmacy/allpharmacies/pharmacydetail/${pharmacy._id}`
                                                )
                                            }
                                            className="group w-[184px] sm:w-[198px] xl:w-[206px] bg-white rounded-2xl border border-slate-200/80 hover:border-[#3d3f96]/50 shadow-[0_6px_18px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_28px_rgba(61,63,150,0.12)] hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between"
                                        >
                                            {/* Top Compact Image */}
                                            <div className="relative h-28 sm:h-32 w-full bg-slate-100 overflow-hidden">
                                                <img
                                                    src={getImageSrc(pharmacy.profileImage)}
                                                    alt={pharmacy.name || "Pharmacy Store"}
                                                    onError={(e) => {
                                                        e.currentTarget.src = FALLBACK_PHARMACY_IMAGE;
                                                    }}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                    loading="lazy"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/15" />

                                                {/* Top-Left: Open / 24x7 Status */}
                                                <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-slate-900 px-2 py-0.5 rounded-md text-[9px] font-black shadow-xs">
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${
                                                            pharmacy.isOnline
                                                                ? "bg-emerald-500 animate-pulse"
                                                                : "bg-slate-400"
                                                        }`}
                                                    />
                                                    {pharmacy.is24x7
                                                        ? "24/7"
                                                        : pharmacy.isOnline
                                                            ? "Open"
                                                            : "Store"}
                                                </span>

                                                {/* Top-Right: Rating */}
                                                <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 bg-white/95 backdrop-blur-sm text-slate-900 px-1.5 py-0.5 rounded-md text-[9px] font-black shadow-xs">
                                                    <Star
                                                        size={9}
                                                        fill="currentColor"
                                                        className="text-amber-500"
                                                    />
                                                    {pharmacy.rating ?? 4.8}
                                                </span>

                                                {/* Bottom-Left: Distance Pill */}
                                                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-[#3d3f96]/90 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[9px] font-bold">
                                                    <Navigation size={9} />
                                                    {distanceLabel}
                                                </span>
                                            </div>

                                            {/* Compact Body */}
                                            <div className="p-3 flex flex-col justify-between flex-1">
                                                <div>
                                                    <h3
                                                        className="text-xs sm:text-[13px] font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors truncate"
                                                        title={pharmacy.name}
                                                    >
                                                        {pharmacy.name}
                                                    </h3>

                                                    <div className="flex items-center gap-1 text-slate-500 mt-1">
                                                        <MapPin
                                                            size={11}
                                                            className="text-red-500 shrink-0"
                                                        />
                                                        <p className="text-[10px] font-medium truncate">
                                                            {pharmacy.city || pharmacy.address || "Verified Store"}
                                                        </p>
                                                    </div>

                                                    {/* Compact Facility Tag */}
                                                    <div className="flex items-center gap-1.5 mt-2">
                                                        {pharmacy.isHomeDeliveryAvailable ? (
                                                            <span className="inline-flex items-center gap-1 bg-indigo-50 text-[#3d3f96] px-1.5 py-0.5 rounded text-[9px] font-bold">
                                                                <Truck size={9} />
                                                                Delivery
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                                                <ShieldCheck size={9} />
                                                                Licensed
                                                            </span>
                                                        )}

                                                        <span className="text-[9px] font-semibold text-slate-400 truncate">
                                                            ({pharmacy.totalReviews ?? 0} reviews)
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Bottom Compact Action Row */}
                                                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.push(
                                                                `/pharmacy/allpharmacies/pharmacydetail/${pharmacy._id}`
                                                            );
                                                        }}
                                                        className="flex-1 bg-[#3d3f96] group-hover:bg-red-500 text-white py-1.5 px-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                                    >
                                                        <span>Visit</span>
                                                        <ArrowUpRight size={11} />
                                                    </button>

                                                    {mapsUrl && (
                                                        <a
                                                            href={mapsUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Get Directions"
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="w-7 h-7 rounded-lg border border-slate-200 hover:border-[#3d3f96] text-slate-600 hover:text-[#3d3f96] flex items-center justify-center shrink-0 transition-colors"
                                                        >
                                                            <ExternalLink size={11} />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

export default NearbyPharmacies;a