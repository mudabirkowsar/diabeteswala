"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Gift,
    Tag,
    Clock,
    MapPin,
    Star,
    Pill,
    Store,
    ArrowUpRight,
    Sparkles,
    AlertCircle,
    RefreshCw,
} from "lucide-react";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed

const FALLBACK_MEDICINE_IMAGE =
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=500&auto=format&fit=crop";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.06 },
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

function BOGOoffers() {
    const router = useRouter();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Safe image URL resolver (handles CDN URLs & relative backend paths)
    const getImageSrc = (imgPath, fallback = FALLBACK_MEDICINE_IMAGE) => {
        if (!imgPath) return fallback;
        if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
        const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
        return `${baseUrl}${cleanPath}`;
    };

    const formatExpiryLabel = (expiryDate) => {
        if (!expiryDate) return null;
        const exp = new Date(expiryDate);
        if (isNaN(exp.getTime())) return null;
        const diffDays = Math.ceil((exp.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (diffDays > 0 && diffDays <= 7) {
            return `${diffDays}d left`;
        }
        return `Till ${exp.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
        })}`;
    };

    const fetchOffers = useCallback(async () => {
        try {
            setLoading(true);
            setError(false);
            const res = await UserAPI.getGlobalActiveComboOffers(1);

            if (res && res.success) {
                setOffers((res.data || []).slice(0, 6));
            } else {
                setError(true);
            }
        } catch (err) {
            console.error("Error loading BOGO combo offers:", err);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOffers();
    }, [fetchOffers]);

    const handleOfferClick = (id) => {
        if (id) {
            router.push(`/pharmacy/bogoofferdetail/${id}`);
        }
    };

    return (
        <section className="py-12 sm:py-16 lg:py-4 bg-gradient-to-b from-white to-[#fdfeff] relative overflow-hidden">
            {/* Subtle decorative glow */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-[260px] bg-indigo-200/30 blur-3xl rounded-full pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 xl:px-16 relative z-10">
                {/* --- HEADER --- */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-10">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-amber-100/80 border border-amber-200 px-3 py-1 rounded-full mb-2.5">
                            <Gift size={12} className="text-amber-700" />
                            <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider">
                                Pharmacy Combo Vouchers
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                            Hot <span className="text-[#3d3f96]">BOGO Deals</span> &amp; Combos
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 max-w-xl">
                            Tap any deal voucher to unlock free bonus packs on verified in-stock medicines from partner pharmacies.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#3d3f96] bg-white border border-indigo-100 shadow-sm px-3.5 py-2 rounded-2xl self-start sm:self-end shrink-0">
                        <Sparkles size={13} className="fill-[#3d3f96]" />
                        <span>Limited-Time Offers</span>
                    </div>
                </div>

                {/* --- LOADING SKELETON (Voucher Shape) --- */}
                {loading && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5 lg:gap-6">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/70 overflow-hidden animate-pulse"
                            >
                                <div className="h-24 sm:h-28 bg-indigo-100/70" />
                                <div className="p-3 sm:p-5 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                                    <div className="h-10 bg-slate-100 rounded-xl w-full" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ERROR STATE --- */}
                {!loading && error && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-3xl bg-white border border-rose-100 text-center shadow-sm">
                        <AlertCircle className="text-rose-500 mb-2" size={32} />
                        <h3 className="text-sm font-black text-slate-800">
                            Unable to load BOGO offers
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Please check your connection and try again.
                        </p>
                        <button
                            type="button"
                            onClick={fetchOffers}
                            className="mt-4 inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        >
                            <RefreshCw size={13} />
                            Retry
                        </button>
                    </div>
                )}

                {/* --- EMPTY STATE --- */}
                {!loading && !error && offers.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-3xl bg-white border border-slate-200/80 text-center">
                        <Gift className="text-slate-300 mb-2" size={34} />
                        <p className="text-sm font-bold text-slate-600">
                            No active BOGO combo offers available right now.
                        </p>
                    </div>
                )}

                {/* --- 6 VOUCHER CARDS GRID (2-Col Mobile / 3-Col Desktop) --- */}
                {!loading && !error && offers.length > 0 && (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-40px" }}
                        className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5 lg:gap-6"
                    >
                        {offers.map((offer) => {
                            const bannerBg = offer.images?.[0];
                            const medImg = offer.medicine?.image;
                            const buyQty = Number(offer.buyQty) || 1;
                            const getFreeQty = Number(offer.getFreeQty) || 0;
                            const totalUnits = buyQty + getFreeQty;

                            const mrpNum = Number(offer.medicine?.mrp);
                            const bestPriceNum = Number(offer.medicine?.bestPrice);
                            const hasPricing = !isNaN(bestPriceNum) && bestPriceNum > 0;
                            const hasDiscount = !isNaN(mrpNum) && hasPricing && mrpNum > bestPriceNum;
                            const effectivePerUnit =
                                hasPricing && totalUnits > 0
                                    ? Math.round((buyQty * bestPriceNum) / totalUnits)
                                    : null;

                            const expiryLabel = formatExpiryLabel(offer.expiryDate);

                            return (
                                <motion.article
                                    key={offer._id}
                                    variants={cardVariants}
                                    onClick={() => handleOfferClick(offer._id)}
                                    className="min-w-0 group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_10px_28px_rgba(15,23,42,0.05)] hover:shadow-[0_24px_50px_rgba(61,63,150,0.14)] hover:border-indigo-200 sm:hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
                                >
                                    <div>
                                        {/* --- TOP PROMO VOUCHER BANNER --- */}
                                        <div className="relative bg-gradient-to-br from-[#3d3f96] via-[#4547a9] to-indigo-700 p-3 sm:p-5 pb-7 sm:pb-8 text-white overflow-hidden">
                                            {/* Optional subtle promo banner texture */}
                                            {bannerBg && (
                                                <img
                                                    src={getImageSrc(bannerBg)}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity pointer-events-none"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                            )}

                                            {/* Decorative radial dot pattern */}
                                            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:14px_14px] opacity-40 pointer-events-none" />

                                            <div className="relative z-10 flex items-center justify-between gap-1.5 mb-2 sm:mb-2.5">
                                                {offer.projectedPromoMargin > 0 ? (
                                                    <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full text-[8px] sm:text-[10px] font-black shadow-sm">
                                                        <Tag size={9} className="sm:w-2.5 sm:h-2.5" />
                                                        Save {offer.projectedPromoMargin}%
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 bg-white/15 text-white px-2 py-0.5 rounded-full text-[8px] sm:text-[10px] font-bold">
                                                        Combo Deal
                                                    </span>
                                                )}

                                                {expiryLabel && (
                                                    <span className="inline-flex items-center gap-1 text-[8px] sm:text-[10px] font-bold text-indigo-100 bg-white/10 backdrop-blur-sm px-2 py-0.5 rounded-full truncate">
                                                        <Clock size={9} className="text-amber-300 shrink-0" />
                                                        {expiryLabel}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Bold BOGO Formula */}
                                            <div className="relative z-10 flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
                                                <span className="text-sm sm:text-xl font-black tracking-tight text-white">
                                                    Buy {buyQty}
                                                </span>
                                                <span className="text-xs sm:text-base font-bold text-indigo-200">
                                                    +
                                                </span>
                                                <span className="text-sm sm:text-xl font-black tracking-tight text-amber-300">
                                                    Get {getFreeQty} Free
                                                </span>
                                            </div>
                                        </div>

                                        {/* --- OVERLAPPING MEDICINE THUMBNAIL + BODY --- */}
                                        <div className="px-3 sm:px-5 relative">
                                            {/* Floating Medicine Image */}
                                            <div className="flex items-end justify-between gap-2 -mt-5 sm:-mt-6 mb-2.5 sm:mb-3 relative z-10">
                                                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white p-1 border border-slate-200/80 shadow-md shrink-0 overflow-hidden">
                                                    {medImg ? (
                                                        <img
                                                            src={getImageSrc(medImg)}
                                                            alt={offer.medicine?.name || "Medicine"}
                                                            className="w-full h-full object-cover rounded-lg sm:rounded-xl"
                                                            onError={(e) => {
                                                                e.currentTarget.src = FALLBACK_MEDICINE_IMAGE;
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full rounded-lg bg-indigo-50 flex items-center justify-center text-[#3d3f96]">
                                                            <Pill size={18} />
                                                        </div>
                                                    )}
                                                </div>

                                                {effectivePerUnit && (
                                                    <span className="bg-emerald-50 border border-emerald-200/80 text-emerald-700 px-2 py-0.5 sm:py-1 rounded-lg text-[9px] sm:text-[10px] font-black truncate shadow-xs">
                                                        Eff. ₹{effectivePerUnit}/pack
                                                    </span>
                                                )}
                                            </div>

                                            {/* Campaign Name */}
                                            <h3
                                                className="text-xs sm:text-base font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-2 min-h-[2rem] sm:min-h-[2.75rem] leading-snug break-words"
                                                title={offer.campaignDisplayName}
                                            >
                                                {offer.campaignDisplayName}
                                            </h3>

                                            {/* Medicine Name */}
                                            {offer.medicine?.name && (
                                                <p className="text-[10px] sm:text-xs font-bold text-[#3d3f96] mt-1 flex items-center gap-1 min-w-0">
                                                    <Pill size={11} className="shrink-0" />
                                                    <span className="truncate">{offer.medicine.name}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* --- COUPON PERFORATION DIVIDER WITH SIDE NOTCHES --- */}
                                        <div className="relative my-3 sm:my-4 flex items-center">
                                            <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#f6f7fb] border-r border-slate-200/80 -ml-2 shrink-0" />
                                            <div className="flex-1 border-t border-dashed border-slate-200 mx-1" />
                                            <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#f6f7fb] border-l border-slate-200/80 -mr-2 shrink-0" />
                                        </div>

                                        {/* --- PHARMACY STORE ATTRIBUTION --- */}
                                        {offer.pharmacy?.name && (
                                            <div className="px-3 sm:px-5 mb-3 flex items-center justify-between gap-2 min-w-0">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <img
                                                        src={getImageSrc(offer.pharmacy.profileImage)}
                                                        alt={offer.pharmacy.name}
                                                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100"
                                                        onError={(e) => {
                                                            e.currentTarget.src = FALLBACK_MEDICINE_IMAGE;
                                                        }}
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] sm:text-xs font-extrabold text-slate-800 truncate flex items-center gap-1">
                                                            <Store size={10} className="text-emerald-600 shrink-0 hidden sm:inline" />
                                                            <span className="truncate">{offer.pharmacy.name}</span>
                                                        </p>
                                                        {offer.pharmacy.city && (
                                                            <p className="text-[9px] sm:text-[10px] font-semibold text-slate-400 flex items-center gap-0.5 truncate">
                                                                <MapPin size={9} className="text-rose-400 shrink-0" />
                                                                <span className="truncate">{offer.pharmacy.city}</span>
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {offer.pharmacy.rating !== undefined && (
                                                    <span className="inline-flex items-center gap-0.5 bg-amber-50 border border-amber-200/60 text-slate-900 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black shrink-0">
                                                        <Star size={9} fill="currentColor" className="text-amber-500" />
                                                        {offer.pharmacy.rating}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* --- FOOTER PRICE & CLAIM BUTTON --- */}
                                    <div className="px-3 sm:px-5 pb-3 sm:pb-5 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                                Unit Price
                                            </span>
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="text-sm sm:text-lg font-black text-slate-900">
                                                    {hasPricing ? `₹${bestPriceNum}` : "Combo"}
                                                </span>
                                                {hasDiscount && (
                                                    <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                                        ₹{mrpNum}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleOfferClick(offer._id);
                                            }}
                                            className="w-full sm:w-auto min-h-[36px] sm:min-h-[40px] bg-slate-900 hover:bg-[#3d3f96] text-white px-3 sm:px-4 py-2 rounded-xl text-[10px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                                        >
                                            <span className="sm:hidden">Claim Offer</span>
                                            <span className="hidden sm:inline">Grab Deal</span>
                                            <ArrowUpRight
                                                size={13}
                                                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                            />
                                        </button>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </motion.div>
                )}
            </div>
        </section>
    );
}

export default BOGOoffers;