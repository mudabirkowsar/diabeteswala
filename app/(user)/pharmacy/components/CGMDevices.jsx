"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
    Activity,
    Cpu,
    ShieldCheck,
    Star,
    Heart,
    ArrowRight,
    ChevronRight,
    Users,
    AlertCircle,
    RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed
import { useNotification } from "../../../context/NotificationContext"; // Adjust path as needed

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.2:5002";

const FALLBACK_DEVICE_IMAGE =
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=600&auto=format&fit=crop";

const PRODUCT_TYPES = [
    { label: "All Devices", value: "All" },
    { label: "CGM", value: "CGM" },
    { label: "Glucometers", value: "Glucometer" },
    { label: "Supplements", value: "Supplement" },
    { label: "Accessories", value: "Accessory" },
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
};

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 115, damping: 18 },
    },
};

const getDeviceImageUrl = (mainImage) => {
    if (!mainImage) return FALLBACK_DEVICE_IMAGE;
    if (mainImage.startsWith("http://") || mainImage.startsWith("https://")) {
        return mainImage;
    }
    const normalizedPath = mainImage.startsWith("/") ? mainImage : `/${mainImage}`;
    return `${API_BASE_URL.replace(/\/$/, "")}${normalizedPath}`;
};

function CGMDevices() {
    const router = useRouter();
    const { showNotification } = useNotification();
    const notifyRef = useRef(showNotification);

    const [devices, setDevices] = useState([]);
    const [activeType, setActiveType] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [wishlist, setWishlist] = useState({});

    useEffect(() => {
        notifyRef.current = showNotification;
    }, [showNotification]);

    const fetchCgmDevices = useCallback(async (typeFilter = "All") => {
        try {
            setLoading(true);
            setError(false);

            const params = {
                page: 1,
                limit: 20,
            };

            if (typeFilter && typeFilter !== "All") {
                params.productType = typeFilter;
            }

            const response = await UserAPI.getUserCgmProductsCatalog(params);

            if (response && response.success) {
                setDevices(response.data || []);
            } else {
                setError(true);
            }
        } catch (err) {
            setError(true);
            if (notifyRef.current) {
                notifyRef.current(
                    err?.message || "Failed to load CGM devices. Please try again.",
                    "error"
                );
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCgmDevices(activeType);
    }, [activeType, fetchCgmDevices]);

    const handleToggleWishlist = (e, id, title) => {
        e.stopPropagation();
        setWishlist((prev) => {
            const next = !prev[id];
            if (notifyRef.current) {
                notifyRef.current(
                    next
                        ? `${title} saved to your wishlist`
                        : `${title} removed from wishlist`,
                    next ? "success" : "info"
                );
            }
            return { ...prev, [id]: next };
        });
    };

    return (
        <section className="py-12 sm:py-16 bg-gradient-to-b from-white to-[#fdfeff]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
                {/* --- HEADER BLOCK --- */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full mb-3">
                            <Activity size={12} className="text-[#3d3f96]" />
                            <span className="text-[10px] font-black text-[#3d3f96] uppercase tracking-wider">
                                Smart Diabetes Hardware
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
                            CGM &amp; Monitoring{" "}
                            <span className="text-[#3d3f96]">Devices</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-2 max-w-2xl">
                            CDSCO-approved continuous glucose monitors and smart glucometers
                            with lab-grade accuracy
                        </p>
                    </div>

                    <Link
                        href="/shop/cgmdevices"
                        className="group text-[#3d3f96] font-bold text-xs flex items-center gap-1.5 hover:text-[#2a2c7a] uppercase tracking-wider transition-colors shrink-0 w-fit"
                    >
                        <span>Explore All Devices</span>
                        <ChevronRight
                            size={15}
                            className="group-hover:translate-x-1 transition-transform"
                        />
                    </Link>
                </div>

                {/* --- PRODUCT TYPE FILTER PILLS --- */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-7 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {PRODUCT_TYPES.map((type) => {
                        const isSelected = activeType === type.value;
                        return (
                            <button
                                key={type.value}
                                type="button"
                                onClick={() => setActiveType(type.value)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${isSelected
                                        ? "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm shadow-indigo-900/15"
                                        : "bg-white text-slate-600 border-slate-200 hover:border-indigo-200 hover:text-[#3d3f96]"
                                    }`}
                            >
                                {type.label}
                            </button>
                        );
                    })}
                </div>

                {/* --- LOADING SKELETONS --- */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-col space-y-3 animate-pulse"
                            >
                                <div className="w-full h-52 bg-slate-100 rounded-lg" />
                                <div className="h-3 bg-slate-200 rounded w-1/3" />
                                <div className="h-5 bg-slate-200 rounded w-4/5" />
                                <div className="h-3 bg-slate-100 rounded w-full" />
                                <div className="h-10 bg-slate-200 rounded-lg w-full mt-2" />
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ERROR STATE --- */}
                {!loading && error && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-rose-50/60 border border-rose-200/80 text-center">
                        <AlertCircle className="text-rose-500 mb-3" size={32} />
                        <h3 className="text-base font-black text-slate-800">
                            Unable to load monitoring devices
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm">
                            We couldn&apos;t fetch the CGM device catalog right now. Please
                            try again.
                        </p>
                        <button
                            type="button"
                            onClick={() => fetchCgmDevices(activeType)}
                            className="mt-4 inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-4 py-2 rounded-lg shadow-xs cursor-pointer"
                        >
                            <RefreshCw size={13} />
                            <span>Retry</span>
                        </button>
                    </div>
                )}

                {/* --- EMPTY STATE --- */}
                {!loading && !error && devices.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-white border border-slate-200/80 text-center">
                        <p className="text-sm font-bold text-slate-600">
                            No devices found in {activeType === "All" ? "catalog" : activeType}.
                        </p>
                        {activeType !== "All" && (
                            <button
                                type="button"
                                onClick={() => setActiveType("All")}
                                className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline cursor-pointer"
                            >
                                Show all devices
                            </button>
                        )}
                    </div>
                )}

                {/* --- DEVICES GRID --- */}
                {!loading && !error && devices.length > 0 && (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-40px" }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
                    >
                        {devices.map((device, index) => {
                            const deviceId = device._id;
                            const imageUrl = getDeviceImageUrl(device.mainImage);
                            const mrpNum = Number(device.mrp || 0);
                            const sellingNum = Number(device.sellingPrice || 0);
                            const savings =
                                device.savingsAmount ??
                                (mrpNum > sellingNum ? mrpNum - sellingNum : 0);
                            const discountPercent =
                                mrpNum > sellingNum
                                    ? Math.round(((mrpNum - sellingNum) / mrpNum) * 100)
                                    : 0;
                            const isInStock = (device.stockQuantity ?? 0) > 0;
                            const isWishlisted = !!wishlist[deviceId];

                            return (
                                <motion.div
                                    key={deviceId || index}
                                    variants={cardVariants}
                                    onClick={() =>
                                        router.push(`/shop/cgmdevices/devicedetail/${deviceId}`)
                                    }
                                    className="bg-white rounded-xl border border-slate-200/90 hover:border-[#3d3f96]/50 shadow-[0_4px_18px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_40px_rgba(61,63,150,0.12)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between overflow-hidden cursor-pointer"
                                >
                                    {/* Top Product Showcase Frame */}
                                    <div className="p-3 pb-0">
                                        <div className="relative h-52 w-full rounded-lg bg-slate-50 border border-slate-100 overflow-hidden">
                                            <img
                                                src={imageUrl}
                                                alt={device.title}
                                                loading="lazy"
                                                onError={(e) => {
                                                    if (e.currentTarget.src !== FALLBACK_DEVICE_IMAGE) {
                                                        e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                                                    }
                                                }}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                            />

                                            {/* Top-Left Badges (AI Badge + Discount) */}
                                            <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
                                                {device.badge && (
                                                    <span className="inline-flex items-center gap-1 bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs w-fit">
                                                        <Cpu size={10} className="text-sky-400" />
                                                        {device.badge}
                                                    </span>
                                                )}
                                                {discountPercent > 0 && (
                                                    <span className="inline-flex items-center bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs w-fit">
                                                        {discountPercent}% OFF
                                                    </span>
                                                )}
                                            </div>

                                            {/* Top-Right Wishlist Button */}
                                            <button
                                                type="button"
                                                aria-label="Save device to wishlist"
                                                onClick={(e) =>
                                                    handleToggleWishlist(e, deviceId, device.title)
                                                }
                                                className={`absolute top-2.5 right-2.5 p-2 rounded-lg backdrop-blur-md border transition-all shadow-xs cursor-pointer ${isWishlisted
                                                        ? "bg-rose-50 text-rose-500 border-rose-200"
                                                        : "bg-white/90 hover:bg-white text-slate-400 hover:text-rose-500 border-slate-200/70"
                                                    }`}
                                            >
                                                <Heart
                                                    size={15}
                                                    className={
                                                        isWishlisted ? "fill-rose-500" : "stroke-[2.5]"
                                                    }
                                                />
                                            </button>

                                            {/* Bottom-Left Rating + Users Count */}
                                            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                                                {device.averageRating > 0 && (
                                                    <div className="bg-white/95 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1 shadow-xs border border-slate-200/60">
                                                        <Star
                                                            size={11}
                                                            fill="currentColor"
                                                            className="text-amber-400 stroke-amber-400"
                                                        />
                                                        <span className="text-[11px] font-extrabold text-slate-800">
                                                            {device.averageRating}
                                                        </span>
                                                        {device.totalReviews > 0 && (
                                                            <span className="text-[10px] text-slate-400 font-medium">
                                                                ({device.totalReviews})
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                                {device.totalUsersCountDisplay && (
                                                    <div className="bg-white/95 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1 shadow-xs border border-slate-200/60 ml-auto">
                                                        <Users size={11} className="text-[#3d3f96]" />
                                                        <span className="text-[10px] font-bold text-slate-700">
                                                            {device.totalUsersCountDisplay}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Body Content */}
                                    <div className="p-4 flex flex-col flex-grow justify-between min-w-0">
                                        <div>
                                            {/* Category, Brand & Model Row */}
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[10px] font-black text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider truncate">
                                                    {device.categoryId?.name || device.productType}
                                                </span>
                                                {device.deviceModel && (
                                                    <span className="text-[10px] font-bold text-slate-500 shrink-0">
                                                        Model: {device.deviceModel}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Device Title */}
                                            <h3
                                                className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-2 leading-snug mt-2"
                                                title={device.title}
                                            >
                                                {device.title}
                                            </h3>

                                            {/* Brand & Stock Status */}
                                            <div className="flex items-center justify-between gap-2 mt-1">
                                                <span className="text-[11px] font-semibold text-slate-400 truncate">
                                                    By {device.brand || "DiabetesWala"}
                                                </span>
                                                {isInStock ? (
                                                    <span className="text-[10px] font-bold text-emerald-600 shrink-0">
                                                        In Stock
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-rose-500 shrink-0">
                                                        Out of Stock
                                                    </span>
                                                )}
                                            </div>

                                            {/* Tagline / Certification Strip */}
                                            {device.tagline && (
                                                <div className="mt-2.5 flex items-start gap-1.5 bg-slate-50 border border-slate-100 rounded-lg p-2">
                                                    <ShieldCheck
                                                        size={13}
                                                        className="text-emerald-600 shrink-0 mt-0.5"
                                                    />
                                                    <p
                                                        className="text-[10px] text-slate-600 font-medium line-clamp-2 leading-relaxed"
                                                        title={device.tagline}
                                                    >
                                                        {device.tagline}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Pricing & CTA Footer */}
                                        <div className="mt-4 pt-3 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between gap-2 mb-3">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-xl font-black text-slate-900 leading-none">
                                                        ₹{sellingNum}
                                                    </span>
                                                    {mrpNum > sellingNum && (
                                                        <span className="text-xs text-slate-400 line-through font-bold">
                                                            ₹{mrpNum}
                                                        </span>
                                                    )}
                                                </div>

                                                {savings > 0 && (
                                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded">
                                                        Save ₹{savings}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                className="w-full bg-[#3d3f96] hover:bg-[#2f317c] text-white py-2.5 px-4 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-900/15 transition-all group/btn cursor-pointer"
                                            >
                                                <span>
                                                    {isInStock ? "View Device & Buy" : "View Details"}
                                                </span>
                                                <ArrowRight
                                                    size={14}
                                                    className="group-hover/btn:translate-x-0.5 transition-transform stroke-[2.5]"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </div>
        </section>
    );
}

export default CGMDevices;