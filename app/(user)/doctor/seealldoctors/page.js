'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Search,
    MapPin,
    Video,
    Home,
    Star,
    CheckCircle2,
    ShieldCheck,
    ChevronRight,
    Loader2,
    SlidersHorizontal,
    X,
    Navigation,
    Sparkles,
    GraduationCap,
    RotateCcw,
    Stethoscope
} from 'lucide-react';
import UserAPI from '../../../services/UserAPI';

const CONSULTATION_TYPES = [
    { label: 'All Modes', value: '' },
    { label: 'Video Consult', value: 'Video Consult', icon: Video },
    { label: 'Clinic Visit', value: 'Clinic Visit', icon: MapPin },
    { label: 'Home Visit', value: 'Home Visit', icon: Home }
];

export default function AllDoctorsPage() {
    const router = useRouter();

    // State Management
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isLocating, setIsLocating] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    // Dynamic Specializations state
    const [availableSpecialities, setAvailableSpecialities] = useState([]);

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpeciality, setSelectedSpeciality] = useState('');
    const [selectedConsultationType, setSelectedConsultationType] = useState('');
    const [cityQuery, setCityQuery] = useState('');
    const [userCoords, setUserCoords] = useState({ lat: null, lng: null });

    // 1. Initial Load: Retrieve stored coordinates if present
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedCoords = localStorage.getItem('userCoords');
            if (savedCoords) {
                try {
                    const parsed = JSON.parse(savedCoords);
                    if (parsed.lat && parsed.lng) {
                        setUserCoords({ lat: Number(parsed.lat), lng: Number(parsed.lng) });
                    }
                } catch (err) {
                    console.error('Error reading stored user coordinates:', err);
                }
            }
        }
    }, []);

    // 2. Request Live GPS Location
    const handleGetLiveLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setUserCoords(coords);
                if (typeof window !== 'undefined') {
                    localStorage.setItem('userCoords', JSON.stringify(coords));
                }
                setIsLocating(false);
            },
            (error) => {
                console.error('GPS Location error:', error);
                alert('Unable to retrieve location. Please allow location permissions in your browser.');
                setIsLocating(false);
            },
            { timeout: 10000, enableHighAccuracy: true }
        );
    };

    // 3. Helper to update dynamic specialities from doctor results
    const extractAndMergeSpecialities = (docsList) => {
        if (!Array.isArray(docsList)) return;

        setAvailableSpecialities((prevSpecialities) => {
            const extractedSet = new Set(prevSpecialities);

            docsList.forEach((doc) => {
                const spec = doc.specialization || doc.speciality;
                if (spec && typeof spec === 'string' && spec.trim() !== '') {
                    extractedSet.add(spec.trim());
                }
            });

            return Array.from(extractedSet).sort();
        });
    };

    // 4. Fetch Doctors API Call
    const fetchDoctors = useCallback(async () => {
        try {
            setLoading(true);

            const payload = {};

            if (userCoords.lat && userCoords.lng) {
                payload.userLat = userCoords.lat;
                payload.userLng = userCoords.lng;
            }

            if (searchQuery.trim()) {
                payload.search = searchQuery.trim();
            }

            if (selectedSpeciality && selectedSpeciality !== 'All Specialties') {
                payload.speciality = selectedSpeciality;
            }

            if (cityQuery.trim()) {
                payload.city = cityQuery.trim();
            }

            if (selectedConsultationType) {
                payload.consultationType = selectedConsultationType;
            }

            const res = await UserAPI.getIndependentDoctors(payload);

            if (res && res.data) {
                setDoctors(res.data);
                extractAndMergeSpecialities(res.data);
            } else {
                setDoctors([]);
            }
        } catch (error) {
            console.error('Failed to fetch doctors:', error);
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    }, [userCoords, searchQuery, selectedSpeciality, cityQuery, selectedConsultationType]);

    // Initial Master Specialities Fetch
    useEffect(() => {
        const fetchMasterSpecialities = async () => {
            try {
                const masterRes = await UserAPI.getIndependentDoctors({});
                if (masterRes && masterRes.data) {
                    extractAndMergeSpecialities(masterRes.data);
                }
            } catch (e) {
                console.error('Error prefetching dynamic specialities:', e);
            }
        };
        fetchMasterSpecialities();
    }, []);

    // Debounce API calls on search or filter change
    useEffect(() => {
        const handler = setTimeout(() => {
            fetchDoctors();
        }, 350);

        return () => clearTimeout(handler);
    }, [fetchDoctors]);

    // Reset all filters
    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedSpeciality('');
        setSelectedConsultationType('');
        setCityQuery('');
    };

    const hasActiveFilters = useMemo(() => {
        return Boolean(searchQuery || selectedSpeciality || selectedConsultationType || cityQuery);
    }, [searchQuery, selectedSpeciality, selectedConsultationType, cityQuery]);

    // Format doctor image URL safely
    const getImageSrc = (imgPath) => {
        if (!imgPath) {
            return 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400&auto=format&fit=crop';
        }
        if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || '').replace(/\/+$/, '');
        const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    const handleDoctorClick = (id) => {
        if (id) {
            router.push(`/doctor/doctordetail/${id}`);
        }
    };

    return (
        <div className="relative isolate min-h-screen bg-slate-50/70 pb-20 text-slate-800">
            {/* Subtle Geometric Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none z-0" />

            {/* Top Hero Banner */}
            <header className="relative z-10 bg-white border-b border-slate-200/80 shadow-sm">
                <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 text-[#3d3f96] font-bold text-[10px] sm:text-xs tracking-wider uppercase bg-indigo-50/80 border border-indigo-100 px-2.5 py-1 rounded-full">
                                <ShieldCheck size={13} className="text-[#3d3f96]" /> Verified Independent Doctors
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                                Find &amp; Consult <span className="text-[#3d3f96]">Top Specialists</span>
                            </h1>
                            <p className="text-slate-500 text-xs sm:text-sm md:text-base max-w-2xl">
                                Browse verified clinical experts, check real-time availability, and sort by nearest distance.
                            </p>
                        </div>

                        {/* GPS Location & Mobile Filter Trigger */}
                        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={handleGetLiveLocation}
                                disabled={isLocating}
                                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer active:scale-95 ${userCoords.lat
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#3d3f96] hover:text-[#3d3f96] shadow-sm'
                                    }`}
                            >
                                {isLocating ? (
                                    <Loader2 size={15} className="animate-spin text-emerald-600" />
                                ) : (
                                    <Navigation
                                        size={14}
                                        className={userCoords.lat ? 'fill-emerald-500 text-emerald-600' : 'text-[#3d3f96]'}
                                    />
                                )}
                                <span>
                                    {isLocating
                                        ? 'Locating...'
                                        : userCoords.lat
                                            ? 'GPS Active'
                                            : 'Use Live GPS'}
                                </span>
                            </button>

                            {/* Mobile Filter Toggle */}
                            <button
                                type="button"
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className="lg:hidden flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 bg-white border border-slate-200 hover:border-[#3d3f96] rounded-xl text-xs font-bold text-slate-700 shadow-sm cursor-pointer active:scale-95"
                            >
                                <SlidersHorizontal size={14} className="text-[#3d3f96]" />
                                <span>Filters</span>
                                {hasActiveFilters && (
                                    <span className="w-2 h-2 rounded-full bg-red-500" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="relative z-10 max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-7 items-start relative">

                    {/* ================= FIXED / STICKY FILTER SIDEBAR ================= */}
                    <aside
                        onClick={() => {
                            if (showMobileFilters) setShowMobileFilters(false);
                        }}
                        className={`lg:block ${showMobileFilters
                                ? 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end p-0'
                                : 'hidden'
                            } lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200`}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className={`bg-white lg:rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5 sm:space-y-6 ${showMobileFilters
                                    ? 'h-full w-full max-w-xs overflow-y-auto shadow-2xl'
                                    : 'w-full'
                                }`}
                        >
                            {/* Sidebar Header */}
                            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm sm:text-base">
                                    <SlidersHorizontal size={16} className="text-[#3d3f96]" />
                                    <span>Filter Directory</span>
                                </div>
                                {showMobileFilters && (
                                    <button
                                        type="button"
                                        onClick={() => setShowMobileFilters(false)}
                                        aria-label="Close filters"
                                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                                    >
                                        <X size={18} />
                                    </button>
                                )}
                            </div>

                            {/* Consultation Mode */}
                            <div className="space-y-2.5">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                                    Consultation Mode
                                </label>
                                <div className="flex flex-col gap-1.5">
                                    {CONSULTATION_TYPES.map((type) => {
                                        const isSelected = selectedConsultationType === type.value;
                                        const Icon = type.icon;
                                        return (
                                            <button
                                                key={type.label}
                                                type="button"
                                                onClick={() => setSelectedConsultationType(type.value)}
                                                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isSelected
                                                        ? 'bg-[#3d3f96] text-white shadow-sm'
                                                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/60'
                                                    }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    {Icon && <Icon size={13} />}
                                                    {type.label}
                                                </span>
                                                {isSelected && <CheckCircle2 size={13} className="text-white" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Dynamic Medical Specialty */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                                        <Stethoscope size={12} />
                                        <span>Specialty</span>
                                    </label>
                                    {availableSpecialities.length > 0 && (
                                        <span className="text-[10px] text-slate-400 font-semibold">
                                            {availableSpecialities.length} Types
                                        </span>
                                    )}
                                </div>

                                <select
                                    value={selectedSpeciality}
                                    onChange={(e) => setSelectedSpeciality(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3d3f96] focus:border-[#3d3f96] transition-all cursor-pointer"
                                >
                                    <option value="">All Specialties</option>
                                    {availableSpecialities.map((spec) => (
                                        <option key={spec} value={spec}>
                                            {spec}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* City / Region Input */}
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                                    City / Location
                                </label>
                                <div className="relative">
                                    <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="e.g. Mohali, Delhi"
                                        value={cityQuery}
                                        onChange={(e) => setCityQuery(e.target.value)}
                                        className="w-full pl-8 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3d3f96] focus:border-[#3d3f96] transition-all"
                                    />
                                    {cityQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setCityQuery('')}
                                            aria-label="Clear city filter"
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Reset All Filters Button */}
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
                                >
                                    <RotateCcw size={13} />
                                    <span>Reset All Filters</span>
                                </button>
                            )}
                        </div>
                    </aside>

                    {/* ================= DOCTOR LISTING & SEARCH AREA ================= */}
                    <section className="lg:col-span-3 space-y-4 sm:space-y-5">

                        {/* Search Input Bar */}
                        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-sm p-2 sm:p-2.5 flex items-center gap-2 focus-within:border-[#3d3f96] focus-within:ring-4 focus-within:ring-[#3d3f96]/10 transition-all">
                            <div className="flex-1 flex items-center gap-2.5 pl-2 sm:pl-3">
                                <Search size={17} className="text-[#3d3f96] shrink-0" />
                                <input
                                    type="text"
                                    placeholder="Search doctors (e.g. Dr. Siddharth, Mudabir)..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none placeholder:text-slate-400 bg-transparent"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Clear search"
                                        className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Results Count & Badges */}
                        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                            <span>
                                Found <strong className="text-slate-900">{doctors.length}</strong> doctor{doctors.length === 1 ? '' : 's'}
                            </span>
                            {userCoords.lat && (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-md text-[10px] sm:text-xs">
                                    <Navigation size={11} /> GPS Sorted
                                </span>
                            )}
                        </div>

                        {/* Dynamic Content Grid */}
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200/80 shadow-sm gap-3 text-slate-500">
                                <Loader2 className="animate-spin text-[#3d3f96]" size={32} />
                                <p className="text-xs sm:text-sm font-semibold">Finding nearest specialists...</p>
                            </div>
                        ) : doctors.length === 0 ? (
                            /* Empty State */
                            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4">
                                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-indigo-50 text-[#3d3f96] rounded-2xl mx-auto flex items-center justify-center mb-3">
                                    <Sparkles size={24} />
                                </div>
                                <h3 className="text-sm sm:text-base font-bold text-slate-900">No Specialists Found</h3>
                                <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-sm mx-auto">
                                    Try adjusting or clearing your filters to see more available doctors.
                                </p>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="mt-4 px-5 py-2.5 bg-[#3d3f96] text-white rounded-xl text-xs font-bold shadow-md hover:bg-slate-900 transition-all cursor-pointer"
                                    >
                                        Clear All Filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            /* Responsive Card Grid: 2-col Mobile -> 3-col Tablet -> 2-col Laptop -> 3-col Wide Desktop */
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
                                {doctors.map((doc) => {
                                    const rating = doc.review?.rating ?? doc.averageRating ?? 5.0;
                                    const reviewCount = doc.review?.totalReviews ?? doc.totalReviews ?? 0;
                                    const displaySpeciality = doc.specialization || doc.speciality || 'Specialist';
                                    const experience = doc.experienceYears ? `${doc.experienceYears}+ Yrs` : doc.experience || 'Experienced';

                                    return (
                                        <article
                                            key={doc._id}
                                            onClick={() => handleDoctorClick(doc._id)}
                                            className="group flex flex-col h-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/85 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_44px_rgba(61,63,150,0.14)] hover:border-[#3d3f96]/35 hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer p-2 sm:p-3"
                                        >
                                            {/* Framed Portrait Image Container */}
                                            <div className="relative aspect-[4/3] sm:aspect-[16/12] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                                                <img
                                                    src={getImageSrc(doc.profileImage)}
                                                    alt={doc.name || 'Doctor'}
                                                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                                                    onError={(e) => {
                                                        e.currentTarget.src =
                                                            'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400&auto=format&fit=crop';
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/5 to-transparent pointer-events-none" />

                                                {/* Top-Left: Duty Status Pill */}
                                                <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg backdrop-blur-md shadow-sm ${doc.dutyStatus === 'On Duty'
                                                                ? 'bg-emerald-500/95 text-white'
                                                                : 'bg-slate-900/80 text-white'
                                                            }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${doc.dutyStatus === 'On Duty' ? 'bg-white animate-pulse' : 'bg-emerald-400'
                                                                }`}
                                                        />
                                                        <span className="truncate max-w-[66px] sm:max-w-none">
                                                            {doc.dutyStatus || 'Verified'}
                                                        </span>
                                                    </span>
                                                </div>

                                                {/* Top-Right: Rating Pill */}
                                                <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 bg-white/95 backdrop-blur-md text-slate-900 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[11px] font-extrabold shadow-sm">
                                                    <Star size={10} fill="currentColor" className="text-amber-500 shrink-0" />
                                                    <span>{Number(rating).toFixed(1)}</span>
                                                    <span className="text-slate-400 font-semibold hidden sm:inline">
                                                        ({reviewCount})
                                                    </span>
                                                </div>

                                                {/* Bottom-Left on Image: Experience Badge */}
                                                <div className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5">
                                                    <span className="inline-flex items-center bg-white/95 backdrop-blur-md text-[#3d3f96] text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
                                                        {experience}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Doctor Details Body */}
                                            <div className="flex flex-col flex-1 justify-between pt-2.5 sm:pt-3.5 px-1 sm:px-1.5 pb-1">
                                                <div>
                                                    {/* Qualification Row */}
                                                    <div className="flex items-center gap-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-0.5 sm:mb-1 min-w-0">
                                                        <GraduationCap size={12} className="text-[#3d3f96]/70 shrink-0 hidden sm:inline" />
                                                        <span className="truncate">{doc.qualification || 'MBBS'}</span>
                                                    </div>

                                                    {/* Doctor Name */}
                                                    <h2
                                                        className="text-[13px] sm:text-base font-extrabold text-slate-900 tracking-tight truncate group-hover:text-[#3d3f96] transition-colors leading-snug"
                                                        title={doc.name}
                                                    >
                                                        {doc.name?.startsWith('Dr.') ? doc.name : `Dr. ${doc.name}`}
                                                    </h2>

                                                    {/* Specialty */}
                                                    <p className="text-[11px] sm:text-xs font-semibold text-[#3d3f96]/85 mt-0.5 truncate">
                                                        {displaySpeciality}
                                                    </p>

                                                    {/* Consultation Mode Badges */}
                                                    <div className="mt-2 sm:mt-2.5 flex flex-wrap gap-1 items-center min-h-[22px] sm:min-h-[26px]">
                                                        {(doc.consultationStatus?.online || doc.isOnlineAvailable) && (
                                                            <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-0.5 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
                                                                <Video size={10} className="shrink-0" />
                                                                <span className="hidden sm:inline">Telehealth</span>
                                                                <span className="sm:hidden">Online</span>
                                                            </span>
                                                        )}
                                                        {(doc.consultationStatus?.clinic || doc.isClinicAvailable) && (
                                                            <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-0.5 bg-rose-50 text-rose-600 rounded-md border border-rose-100">
                                                                <MapPin size={10} className="shrink-0" />
                                                                <span className="hidden sm:inline">In-Person</span>
                                                                <span className="sm:hidden">Clinic</span>
                                                            </span>
                                                        )}
                                                        {(doc.consultationStatus?.home || doc.isHomeAvailable) && (
                                                            <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 sm:py-0.5 bg-amber-50 text-amber-700 rounded-md border border-amber-100">
                                                                <Home size={10} className="shrink-0" />
                                                                <span>Home</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Bottom Location Bar + Book CTA */}
                                                <div className="mt-2.5 sm:mt-3.5 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                                                    {/* Location & Distance Strip */}
                                                    <div className="flex items-center justify-between gap-1.5 bg-slate-50/90 rounded-lg px-2 py-1.5 text-[10px] sm:text-xs">
                                                        <div className="flex items-center gap-1 text-slate-600 min-w-0 flex-1">
                                                            <MapPin size={11} className="text-rose-500 shrink-0" />
                                                            <span className="truncate font-semibold">
                                                                {doc.city || doc.address || 'Available'}
                                                            </span>
                                                        </div>

                                                        {doc.distance !== undefined && (
                                                            <span className="text-[9px] sm:text-[10px] font-extrabold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded shrink-0">
                                                                {doc.distance} km
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Primary Book Button */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDoctorClick(doc._id);
                                                        }}
                                                        className="w-full bg-gradient-to-r from-[#3d3f96] to-[#4f52b8] hover:from-slate-900 hover:to-slate-900 text-white py-2 sm:py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-1 shadow-sm shadow-indigo-900/15 group/btn cursor-pointer active:scale-95"
                                                    >
                                                        <span className="sm:hidden">Book</span>
                                                        <span className="hidden sm:inline">Book Consultation</span>
                                                        <ChevronRight size={13} className="group-hover/btn:translate-x-0.5 transition-transform" />
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}