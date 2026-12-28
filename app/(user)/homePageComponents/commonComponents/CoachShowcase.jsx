'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Star,
    Video,
    MapPin,
    Search,
    ShieldCheck,
    ChevronRight,
    Sparkles,
    Languages,
    CheckCircle2,
    X,
    RotateCcw,
    Navigation
} from 'lucide-react';
import UserAPI from '../../../services/UserAPI'; // Adjust your import path

const COACH_TYPES = ['All', 'Diabetes Educator', 'Diabetes Coach', 'Both'];

const FALLBACK_COACH_IMG =
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop';

export default function CoachShowcase() {
    const router = useRouter();
    const [coaches, setCoaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasGps, setHasGps] = useState(false);

    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('All');
    const [cityFilter, setCityFilter] = useState('');

    // Helper to retrieve saved user coordinates from localStorage
    const getInitialCoords = () => {
        let lat, lng;
        if (typeof window !== 'undefined') {
            const savedCoords = localStorage.getItem('userCoords');
            if (savedCoords) {
                try {
                    const parsed = JSON.parse(savedCoords);
                    if (parsed.lat !== undefined && parsed.lng !== undefined) {
                        lat = Number(parsed.lat);
                        lng = Number(parsed.lng);
                    }
                } catch (e) {
                    console.error('Error reading stored user coordinates:', e);
                }
            }
        }
        return { lat, lng };
    };

    // Safe image path builder
    const getImageSrc = (imgPath) => {
        if (!imgPath) return FALLBACK_COACH_IMG;
        if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
        const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    // Fetch coaches from API
    const fetchCoaches = useCallback(async () => {
        try {
            setLoading(true);
            const { lat, lng } = getInitialCoords();

            const payload = {};
            if (lat !== undefined && lng !== undefined && !isNaN(lat) && !isNaN(lng)) {
                payload.userLat = lat;
                payload.userLng = lng;
                setHasGps(true);
            } else {
                setHasGps(false);
            }

            if (selectedType !== 'All') {
                payload.coachType = selectedType;
            }
            if (cityFilter.trim()) {
                payload.city = cityFilter.trim();
            }
            if (searchTerm.trim()) {
                payload.search = searchTerm.trim();
            }

            const res = await UserAPI.getNearbyDiabetesCoaches(payload);

            if (res && res.success && Array.isArray(res.data)) {
                setCoaches(res.data);
            } else {
                setCoaches([]);
            }
        } catch (error) {
            console.error('Error fetching diabetes coaches:', error);
            setCoaches([]);
        } finally {
            setLoading(false);
        }
    }, [selectedType, cityFilter, searchTerm]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCoaches();
        }, 300);
        return () => clearTimeout(timer);
    }, [fetchCoaches]);

    const hasActiveFilters = useMemo(() => {
        return Boolean(
            searchTerm.trim() || cityFilter.trim() || selectedType !== 'All'
        );
    }, [searchTerm, cityFilter, selectedType]);

    const handleResetFilters = () => {
        setSearchTerm('');
        setCityFilter('');
        setSelectedType('All');
    };

    return (
        <section
            id="coach-plans"
            className="py-4 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40 relative overflow-hidden"
        >
            {/* Background Accent Grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-45 pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 pb-5 border-b border-slate-200/80 gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[11px] sm:text-xs tracking-widest uppercase bg-indigo-50/80 border border-indigo-100 px-3 py-1 rounded-full">
                            <ShieldCheck size={14} className="text-red-500" />
                            <span>Certified CGM &amp; Reversal Experts</span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Personalized <span className="text-[#3d3f96]">Diabetes Coaches</span>
                        </h2>

                        <p className="text-slate-500 text-xs sm:text-sm md:text-base font-normal max-w-2xl">
                            Connect with certified diabetes educators and coaches for live CGM trend monitoring, diet planning, and glucose reversal.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start md:self-end shrink-0">
                        {hasGps && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3 py-2 rounded-xl">
                                <Navigation size={12} className="fill-emerald-500 text-emerald-600" />
                                GPS Sorted
                            </span>
                        )}
                        <div className="text-xs sm:text-sm font-semibold text-slate-600 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl">
                            Showing <span className="text-[#3d3f96] font-extrabold">{coaches.length}</span> Verified Coaches
                        </div>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.04)] mb-7 sm:mb-9 space-y-3.5">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        {/* Search Input */}
                        <div className="md:col-span-8 relative">
                            <Search
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3d3f96] pointer-events-none"
                                size={17}
                            />
                            <input
                                type="text"
                                placeholder="Search by Coach Name, Qualification, City, or Languages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-9 py-2.5 sm:py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3d3f96]/10 focus:border-[#3d3f96] transition-all"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        {/* City Filter */}
                        <div className="md:col-span-4 relative">
                            <MapPin
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none"
                                size={17}
                            />
                            <input
                                type="text"
                                placeholder="Filter by city (e.g. Mohali)"
                                value={cityFilter}
                                onChange={(e) => setCityFilter(e.target.value)}
                                className="w-full pl-10 pr-9 py-2.5 sm:py-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3d3f96]/10 focus:border-[#3d3f96] transition-all"
                            />
                            {cityFilter && (
                                <button
                                    type="button"
                                    onClick={() => setCityFilter('')}
                                    aria-label="Clear city filter"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Type Filter Pills + Reset */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                            <span className="text-[11px] font-bold uppercase text-slate-400 mr-1 tracking-wider shrink-0">
                                Type:
                            </span>
                            {COACH_TYPES.map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setSelectedType(type)}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${selectedType === type
                                            ? 'bg-[#3d3f96] text-white shadow-sm'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
                            >
                                <RotateCcw size={12} />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Loading Skeleton State */}
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-2.5 sm:p-3.5 space-y-3 animate-pulse"
                            >
                                <div className="aspect-[4/3] w-full bg-slate-100 rounded-xl sm:rounded-2xl" />
                                <div className="space-y-2 px-1">
                                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full mt-3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : coaches.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-sm px-4">
                        <div className="w-14 h-14 bg-indigo-50 text-[#3d3f96] rounded-2xl mx-auto flex items-center justify-center mb-3">
                            <Sparkles size={26} />
                        </div>
                        <p className="text-slate-800 font-extrabold text-base">
                            No coaches found
                        </p>
                        <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-sm mx-auto">
                            Try adjusting your filters or location search query to view available coaches.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                            >
                                <RotateCcw size={13} />
                                Clear All Filters
                            </button>
                        )}
                    </div>
                ) : (
                    /* Cards Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                        {coaches.map((coach) => {
                            const fee =
                                coach.pricing?.onlineFee || coach.pricing?.offlineBaseFee;

                            return (
                                <article
                                    key={coach._id}
                                    onClick={() => router.push(`/coach/coachdetail/${coach._id}`)}
                                    className="group flex flex-col h-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/85 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_44px_rgba(61,63,150,0.14)] hover:border-[#3d3f96]/35 hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer p-2 sm:p-3"
                                >
                                    {/* Framed Portrait Image Container */}
                                    <div className="relative aspect-[4/3] sm:aspect-[16/12] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                                        <img
                                            src={getImageSrc(coach.profileImage)}
                                            alt={coach.name || 'Diabetes Coach'}
                                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                                            onError={(e) => {
                                                e.currentTarget.src = FALLBACK_COACH_IMG;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent pointer-events-none" />

                                        {/* Top-Left: Coach Type Badge */}
                                        {coach.coachType && (
                                            <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 max-w-[65%]">
                                                <span className="inline-block bg-[#3d3f96]/95 backdrop-blur-md text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[8px] sm:text-[10px] font-bold tracking-wide uppercase truncate max-w-full shadow-sm">
                                                    {coach.coachType}
                                                </span>
                                            </div>
                                        )}

                                        {/* Top-Right: Rating Pill */}
                                        <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 bg-white/95 backdrop-blur-md text-slate-900 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[11px] font-extrabold shadow-sm">
                                            <Star
                                                size={10}
                                                fill="currentColor"
                                                className="text-amber-500 shrink-0"
                                            />
                                            <span>{coach.rating || 5.0}</span>
                                            <span className="text-slate-400 font-semibold hidden sm:inline">
                                                ({coach.totalReviews || 0})
                                            </span>
                                        </div>

                                        {/* Bottom-Left: Verified Pill */}
                                        <div className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5">
                                            <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-md text-emerald-700 px-1.5 sm:px-2 py-0.5 rounded-md text-[8px] sm:text-[10px] font-extrabold shadow-sm">
                                                <CheckCircle2
                                                    size={10}
                                                    className="text-emerald-600 shrink-0"
                                                />
                                                <span>Verified</span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Body Details */}
                                    <div className="flex flex-col flex-1 justify-between pt-2.5 sm:pt-3.5 px-1 sm:px-1.5 pb-1">
                                        <div>
                                            {/* Location & Distance Pill Strip */}
                                            <div className="flex items-center justify-between gap-1.5 bg-slate-50/90 rounded-lg px-2 py-1 mb-2 text-[9px] sm:text-[11px]">
                                                <span className="font-bold text-slate-600 flex items-center gap-1 min-w-0 truncate">
                                                    <MapPin size={11} className="text-red-500 shrink-0" />
                                                    <span className="truncate">
                                                        {coach.distanceDisplay ||
                                                            (coach.location?.city
                                                                ? `${coach.location.city}`
                                                                : 'Nearby')}
                                                    </span>
                                                </span>
                                                {coach.distanceDisplay && coach.location?.city && (
                                                    <span className="text-[9px] font-semibold text-slate-400 truncate hidden sm:inline shrink-0">
                                                        {coach.location.city}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Coach Name & Qualification */}
                                            <h3
                                                className="text-[13px] sm:text-base font-extrabold text-slate-900 tracking-tight truncate group-hover:text-[#3d3f96] transition-colors leading-snug"
                                                title={coach.name}
                                            >
                                                {coach.name}
                                            </h3>
                                            <p className="text-[10px] sm:text-xs text-[#3d3f96]/85 font-semibold truncate mt-0.5">
                                                {coach.qualification || 'Certified Diabetes Coach'}
                                            </p>

                                            {/* Spoken Languages */}
                                            <div className="mt-1.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500 min-h-[16px]">
                                                {coach.languages && coach.languages.length > 0 ? (
                                                    <>
                                                        <Languages
                                                            size={11}
                                                            className="text-slate-400 shrink-0"
                                                        />
                                                        <span className="truncate font-medium">
                                                            {coach.languages.join(', ')}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-slate-400 font-medium">
                                                        English, Hindi
                                                    </span>
                                                )}
                                            </div>

                                            {/* Consultation Mode Badges */}
                                            <div className="mt-2 flex flex-wrap gap-1 min-h-[22px] sm:min-h-[24px] items-center">
                                                {coach.consultationModes?.isOnlineAvailable && (
                                                    <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
                                                        <Video size={10} className="shrink-0" />
                                                        <span>Online</span>
                                                    </span>
                                                )}
                                                {coach.consultationModes?.isOfflineAvailable && (
                                                    <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">
                                                        <MapPin size={10} className="shrink-0" />
                                                        <span className="hidden sm:inline">Home / Visit</span>
                                                        <span className="sm:hidden">Visit</span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Pricing Overview & Action CTA */}
                                        <div className="mt-3 pt-2.5 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between mb-2.5">
                                                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                    Consultation
                                                </span>
                                                <div className="text-right">
                                                    <span className="text-xs sm:text-sm font-black text-[#3d3f96]">
                                                        ₹{fee || '—'}
                                                    </span>
                                                    <span className="text-[9px] sm:text-[10px] text-slate-400 ml-0.5 font-medium">
                                                        / session
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/coach/coachdetail/${coach._id}`);
                                                }}
                                                className="w-full bg-gradient-to-r from-[#3d3f96] to-[#4f52b8] hover:from-slate-900 hover:to-slate-900 text-white py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-1 group/btn cursor-pointer active:scale-95 shadow-sm shadow-indigo-900/15"
                                            >
                                                <span>Book Slots</span>
                                                <ChevronRight
                                                    size={13}
                                                    className="group-hover/btn:translate-x-0.5 transition-transform"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}