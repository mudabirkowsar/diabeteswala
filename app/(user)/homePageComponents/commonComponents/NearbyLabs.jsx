"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Star,
  Clock,
  CheckCircle2,
  ChevronRight,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Beaker,
  Package,
  ExternalLink,
} from "lucide-react";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_LAB_IMAGE =
  "https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?q=80&w=600&auto=format&fit=crop";

const NearbyLabs = () => {
  const router = useRouter();

  const [coords, setCoords] = useState({ lat: undefined, lng: undefined });
  const [coordsReady, setCoordsReady] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [labs, setLabs] = useState([]);
  const [totalLabs, setTotalLabs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Load saved user coordinates from localStorage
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

  // Debounce location/area search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Safe image URL resolver
  const getImageSrc = (imgPath) => {
    if (!imgPath) return FALLBACK_LAB_IMAGE;
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
      return imgPath;
    }
    const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
    const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
    return `${baseUrl}${cleanPath}`;
  };

  // Fetch top 3 nearby labs from POST /user/labs/nearby
  const fetchNearbyLabs = useCallback(async () => {
    if (!coordsReady) return;

    try {
      setLoading(true);
      setError(false);

      const payload = {
        page: 1,
        limit: 3,
      };

      if (coords.lat !== undefined && coords.lng !== undefined) {
        payload.lat = coords.lat;
        payload.lng = coords.lng;
      }
      if (debouncedSearch) {
        payload.search = debouncedSearch;
      }

      const res = await UserAPI.getPublicNearbyLabs(payload);

      if (res && res.success) {
        setLabs((res.data || []).slice(0, 3));
        setTotalLabs(res.total ?? (res.data ? res.data.length : 0));
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Error fetching nearby labs:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [coordsReady, coords, debouncedSearch]);

  useEffect(() => {
    fetchNearbyLabs();
  }, [fetchNearbyLabs]);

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
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
        {/* --- HEADER & LOCATION SEARCH --- */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 mb-10 sm:mb-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[#3d3f96] font-bold text-xs uppercase tracking-widest mb-2.5 sm:mb-3">
              <Navigation size={14} className="animate-pulse" />
              Find Labs Near You
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
              Locate Our <span className="text-[#3d3f96]">Partner Labs</span>{" "}
              <br className="hidden md:block" /> For Quick Testing
            </h2>
          </div>

          {/* Location Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-80">
              <MapPin
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={18}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter your city, area, or lab name"
                className="w-full pl-12 pr-10 py-3.5 sm:py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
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
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingGps}
              className="w-full sm:w-auto bg-[#3d3f96] text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-black text-sm hover:bg-[#2d2f75] transition-all shadow-lg shadow-indigo-100 inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-60"
            >
              {detectingGps && <Loader2 size={16} className="animate-spin" />}
              <span>{detectingGps ? "Detecting..." : "Detect My Location"}</span>
            </button>
          </div>
        </div>

        {/* --- LOADING SKELETON --- */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 overflow-hidden animate-pulse"
              >
                <div className="h-52 bg-slate-100" />
                <div className="p-6 space-y-4">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-full" />
                  <div className="flex gap-2">
                    <div className="h-6 bg-slate-100 rounded-lg w-24" />
                    <div className="h-6 bg-slate-100 rounded-lg w-20" />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="h-10 bg-slate-200 rounded-xl" />
                    <div className="h-10 bg-slate-100 rounded-xl" />
                  </div>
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
              Unable to load nearby labs
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={fetchNearbyLabs}
              className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-4 py-2 rounded-xl text-xs font-bold"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        {/* --- EMPTY STATE --- */}
        {!loading && !error && labs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-3xl bg-slate-50 border border-slate-100 text-center">
            <p className="text-sm font-bold text-slate-600">
              No partner labs found for &ldquo;{debouncedSearch || "your location"}&rdquo;.
            </p>
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="mt-3 text-xs font-bold text-[#3d3f96] underline"
              >
                Reset Search
              </button>
            )}
          </div>
        )}

        {/* --- LABS GRID (SHOWS 3 LABS) --- */}
        {!loading && !error && labs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {labs.map((lab) => {
              const features = [];
              if (lab.isHomeCollectionAvailable) features.push("Home Collection");
              if (lab.nablNumber) features.push("NABL Accredited");
              if (lab.isRapidServiceAvailable) features.push("Express Reports");
              if (lab.is24x7) features.push("Open 24x7");

              const mapsUrl =
                lab.location?.lat && lab.location?.lng
                  ? `https://www.google.com/maps/search/?api=1&query=${lab.location.lat},${lab.location.lng}`
                  : null;

              return (
                <div
                  key={lab._id}
                  onClick={() => router.push(`/labs/alllabs/labdetail/${lab._id}`)}
                  className="group bg-white rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 overflow-hidden hover:shadow-2xl hover:shadow-slate-100 transition-all duration-500 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* Lab Image & Distance Badge */}
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img
                        src={getImageSrc(lab.profileImage)}
                        alt={lab.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_LAB_IMAGE;
                        }}
                      />

                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-lg">
                        <Navigation size={12} className="text-[#3d3f96]" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">
                          {lab.distanceText || "N/A"}
                        </span>
                      </div>

                      {/* Rating Overlay */}
                      <div className="absolute bottom-4 left-4 bg-[#3d3f96] text-white px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-lg">
                        <Star size={10} fill="currentColor" className="text-yellow-400" />
                        <span className="text-[10px] font-bold">
                          {lab.rating ?? 4.5} ({lab.totalReviews ?? 0})
                        </span>
                      </div>
                    </div>

                    {/* Lab Content */}
                    <div className="p-5 sm:p-6 pb-2">
                      <h3 className="text-lg font-black text-slate-800 mb-2 group-hover:text-[#3d3f96] transition-colors line-clamp-1">
                        {lab.name}
                      </h3>

                      <div className="flex items-start gap-2 text-slate-500 mb-4">
                        <MapPin size={16} className="shrink-0 mt-0.5 text-slate-400" />
                        <p className="text-xs font-medium leading-relaxed line-clamp-2">
                          {lab.address ? `${lab.address}, ` : ""}
                          {lab.city}
                          {lab.state ? `, ${lab.state}` : ""}
                        </p>
                      </div>

                      {features.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-5">
                          {features.slice(0, 3).map((feat, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg"
                            >
                              <CheckCircle2 size={12} />
                              <span className="text-[9px] font-black uppercase tracking-widest">
                                {feat}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-5">
                        <div className="flex items-center gap-1.5">
                          <Beaker size={13} className="text-[#3d3f96]" />
                          {lab.totalTestsCount ?? 0} Tests
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Package size={13} className="text-rose-500" />
                          {lab.totalPackagesCount ?? 0} Packages
                        </div>
                        {lab.is24x7 && (
                          <div className="flex items-center gap-1 text-emerald-600">
                            <Clock size={13} />
                            24x7
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="px-5 sm:px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/labs/alllabs/labdetail/${lab._id}`);
                      }}
                      className="bg-[#3d3f96] text-white py-3 rounded-xl font-bold text-xs hover:bg-[#2d2f75] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {lab.startingPrice ? `Book • ₹${lab.startingPrice}` : "Book Test"}
                    </button>

                    {mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="border border-slate-200 text-slate-600 py-3 rounded-xl font-bold text-xs hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink size={13} />
                        Directions
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/labs/alllabs/labdetail/${lab._id}`);
                        }}
                        className="border border-slate-200 text-slate-600 py-3 rounded-xl font-bold text-xs hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        View Details
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- VIEW ALL CTA (NAVIGATES TO /labs/alllabs) --- */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            href="/labs/alllabs"
            className="inline-flex items-center gap-2 text-slate-500 font-bold text-sm hover:text-[#3d3f96] transition-colors group"
          >
            <span>
              View all {totalLabs > 3 ? `${totalLabs}+ ` : ""}partner labs in your city
            </span>
            <ChevronRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NearbyLabs;