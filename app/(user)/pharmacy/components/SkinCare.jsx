"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
    Sparkles,
    Heart,
    ChevronRight,
    ArrowRight,
    AlertCircle,
    RefreshCw,
    Star,
    ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import UserAPI from "../../../services/UserAPI"; // Adjust relative path as needed
import { useNotification } from "../../../context/NotificationContext"; // Adjust path as needed

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
        },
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

const FALLBACK_IMAGES = [
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop",
];

function SkinCare() {
    const router = useRouter();
    const { showNotification } = useNotification();
    const notifyRef = useRef(showNotification);

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [wishlist, setWishlist] = useState({});

    useEffect(() => {
        notifyRef.current = showNotification;
    }, [showNotification]);

    const fetchWomenCareProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError(false);

            const response = await UserAPI.getNonPrescriptionMedicinse({
                // category: "Women Care",
                category: "All",
                page: 1,
                limit: 7,
            });

            if (response && response.success) {
                setProducts(response.data || []);
            } else {
                setError(true);
            }
        } catch (err) {
            setError(true);
            if (notifyRef.current) {
                notifyRef.current(
                    err?.message || "Failed to load Women Care products. Please try again.",
                    "error"
                );
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWomenCareProducts();
    }, [fetchWomenCareProducts]);

    const getProductImage = (item, index) => {
        if (item.image_url && Array.isArray(item.image_url) && item.image_url.length > 0 && item.image_url[0]) {
            return item.image_url[0];
        }
        return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
    };

    const getProductRating = (index) => {
        const ratings = [4.9, 4.8, 4.7, 4.8, 4.6, 4.9, 4.7];
        return ratings[index % ratings.length];
    };

    const handleToggleWishlist = (e, id, name) => {
        e.stopPropagation();
        setWishlist((prev) => {
            const nextState = !prev[id];
            if (notifyRef.current) {
                notifyRef.current(
                    nextState
                        ? `${name} added to your wishlist`
                        : `${name} removed from wishlist`,
                    nextState ? "success" : "info"
                );
            }
            return { ...prev, [id]: nextState };
        });
    };

    return (
        <section className="py-12 sm:py-16 lg:py-8 bg-gradient-to-b from-white via-fuchsia-50/20 to-white border-b border-slate-200/70">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
                {/* --- HEADER BLOCK --- */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8 sm:mb-10">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-fuchsia-50 border border-fuchsia-200/70 px-3 py-1 rounded-full mb-3">
                            <Sparkles size={11} className="text-fuchsia-600 fill-fuchsia-500" />
                            <span className="text-[10px] font-black text-fuchsia-700 uppercase tracking-wider">
                                Women Care &amp; Skin Essentials
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
                            Skin &amp; <span className="text-[#3d3f96]">Women Care</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-2">
                            Clinically trusted skincare, daily nutrition, and personal wellness products
                        </p>
                    </div>

                    <Link
                        href={`/pharmacy/allproductsandmedicines?category=${encodeURIComponent("Women Care")}`}
                        className="group text-[#3d3f96] font-bold text-xs flex items-center gap-1.5 hover:text-[#2a2c7a] uppercase tracking-wider transition-colors shrink-0"
                    >
                        <span>View All Products</span>
                        <ChevronRight
                            size={14}
                            className="group-hover:translate-x-1 transition-transform"
                        />
                    </Link>
                </div>

                {/* --- LOADING SKELETONS --- */}
                {loading && (
                    <div className="flex overflow-x-auto gap-3.5 sm:gap-5 pb-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <div
                                key={n}
                                className="flex-none w-[calc(50%-7px)] min-w-[calc(50%-7px)] sm:w-[255px] sm:min-w-[255px] bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col space-y-3 animate-pulse"
                            >
                                <div className="w-full h-36 sm:h-44 bg-slate-100 rounded-lg" />
                                <div className="h-3 bg-slate-200 rounded w-1/3" />
                                <div className="h-4 bg-slate-200 rounded w-4/5" />
                                <div className="h-3 bg-slate-100 rounded w-2/3" />
                                <div className="h-9 bg-slate-200 rounded-lg w-full mt-2" />
                            </div>
                        ))}
                    </div>
                )}

                {/* --- ERROR STATE --- */}
                {!loading && error && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-rose-50/60 border border-rose-200/80 text-center">
                        <AlertCircle className="text-rose-500 mb-3" size={32} />
                        <h3 className="text-base font-black text-slate-800">
                            Unable to load Women Care products
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm">
                            We couldn&apos;t connect to our store servers right now. Please try again.
                        </p>
                        <button
                            type="button"
                            onClick={fetchWomenCareProducts}
                            className="mt-4 inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs px-4 py-2 rounded-lg shadow-xs cursor-pointer"
                        >
                            <RefreshCw size={13} />
                            <span>Retry</span>
                        </button>
                    </div>
                )}

                {/* --- EMPTY STATE --- */}
                {!loading && !error && products.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                        <ShoppingBag size={28} className="text-slate-300 mb-2" />
                        <p className="text-sm font-bold text-slate-600">
                            No Women Care products available at the moment.
                        </p>
                    </div>
                )}

                {/* --- PRODUCTS CAROUSEL --- */}
                {!loading && !error && products.length > 0 && (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-40px" }}
                        className="flex overflow-x-auto gap-3.5 sm:gap-5 pb-6
              [&::-webkit-scrollbar]:hidden
              [-ms-overflow-style:none]
              [scrollbar-width:none]
              px-0.5 scroll-smooth snap-x snap-mandatory sm:snap-none"
                    >
                        {products.map((item, index) => {
                            const productId = item._id || item.Id || index;
                            const productImage = getProductImage(item, index);
                            const fallbackImg = FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
                            const rating = getProductRating(index);
                            const sellingPrice = item.best_vendor_price || item.best_price;
                            const priceNum = parseFloat(sellingPrice);
                            const mrpNum = parseFloat(item.mrp);
                            const hasMrpSavings =
                                !isNaN(priceNum) && !isNaN(mrpNum) && mrpNum > priceNum;
                            const hasDiscount =
                                item.discont_percent &&
                                item.discont_percent !== "0%" &&
                                item.discont_percent !== "0";
                            const isInStock = item.isAvailable ?? true;
                            const isWishlisted = !!wishlist[productId];

                            return (
                                <motion.div
                                    key={productId}
                                    variants={cardVariants}
                                    onClick={() => router.push(`/pharmacy/productdetail/${productId}`)}
                                    className="flex-none w-[calc(50%-7px)] min-w-[calc(50%-7px)] max-w-[calc(50%-7px)] sm:w-[255px] sm:min-w-[255px] sm:max-w-[255px] bg-white rounded-xl border border-slate-200/85 hover:border-fuchsia-300 shadow-[0_3px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_32px_rgba(162,28,175,0.1)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between overflow-hidden snap-start cursor-pointer"
                                >
                                    {/* Top Framed Media */}
                                    <div className="p-2 sm:p-2.5 pb-0">
                                        <div className="relative h-36 sm:h-44 w-full rounded-lg bg-fuchsia-50/40 border border-slate-100 overflow-hidden">
                                            <img
                                                src={productImage}
                                                alt={item.name}
                                                loading="lazy"
                                                onError={(e) => {
                                                    if (e.currentTarget.src !== fallbackImg) {
                                                        e.currentTarget.src = fallbackImg;
                                                    }
                                                }}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                            />

                                            {/* Discount Tag */}
                                            {hasDiscount && (
                                                <span className="absolute top-2 left-2 bg-fuchsia-600 text-white text-[8px] sm:text-[9px] font-black px-1.5 sm:px-2 py-0.5 rounded shadow-xs tracking-wide">
                                                    {item.discont_percent} OFF
                                                </span>
                                            )}

                                            {/* Wishlist Button */}
                                            <button
                                                type="button"
                                                aria-label="Add to wishlist"
                                                onClick={(e) =>
                                                    handleToggleWishlist(e, productId, item.name)
                                                }
                                                className={`absolute top-2 right-2 p-1.5 rounded-lg backdrop-blur-md border transition-all shadow-xs cursor-pointer ${isWishlisted
                                                        ? "bg-rose-50 text-rose-500 border-rose-200"
                                                        : "bg-white/90 hover:bg-white text-slate-400 hover:text-rose-500 border-slate-200/70"
                                                    }`}
                                            >
                                                <Heart
                                                    size={13}
                                                    className={
                                                        isWishlisted ? "fill-rose-500" : "stroke-[2.5]"
                                                    }
                                                />
                                            </button>

                                            {/* Rating Badge */}
                                            <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-sm px-1.5 py-0.5 rounded flex items-center gap-1 shadow-xs border border-slate-200/60">
                                                <Star
                                                    size={10}
                                                    fill="currentColor"
                                                    className="text-amber-400 stroke-amber-400"
                                                />
                                                <span className="text-[9px] sm:text-[10px] font-black text-slate-800">
                                                    {rating}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content Body */}
                                    <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between min-w-0">
                                        <div className="min-w-0">
                                            <div className="flex items-center justify-between gap-1.5">
                                                <span className="text-[8px] sm:text-[9px] font-black text-fuchsia-700 uppercase tracking-wider truncate">
                                                    {item.manufacturers || "Women Wellness"}
                                                </span>
                                                <span className="text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 px-1.5 py-0.5 rounded uppercase shrink-0">
                                                    OTC
                                                </span>
                                            </div>

                                            <h3
                                                className="text-xs sm:text-sm font-black text-slate-900 mt-1 truncate group-hover:text-[#3d3f96] transition-colors leading-snug"
                                                title={item.name}
                                            >
                                                {item.name}
                                            </h3>

                                            <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-1 truncate">
                                                {item.packaging || "1 Unit"} &middot;{" "}
                                                {item.salt_composition || item.primary_use || "Daily Care"}
                                            </p>
                                        </div>

                                        {/* Price + Action Footer */}
                                        <div className="mt-3 pt-2.5 border-t border-slate-100">
                                            <div className="flex items-baseline justify-between gap-2 mb-2.5">
                                                <div className="flex items-baseline gap-1.5 min-w-0">
                                                    <span className="text-sm sm:text-base font-black text-slate-900 leading-none">
                                                        ₹{sellingPrice}
                                                    </span>
                                                    {hasMrpSavings && (
                                                        <span className="text-[10px] sm:text-xs text-slate-400 line-through font-bold">
                                                            ₹{item.mrp}
                                                        </span>
                                                    )}
                                                </div>

                                                <span
                                                    className={`text-[9px] font-bold shrink-0 ${isInStock ? "text-emerald-600" : "text-rose-500"
                                                        }`}
                                                >
                                                    {isInStock ? "In Stock" : "Out of Stock"}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                className="w-full bg-slate-900 group-hover:bg-[#3d3f96] text-white py-2 px-3 rounded-lg font-bold text-[10px] sm:text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                                <span>View Product</span>
                                                <ArrowRight
                                                    size={12}
                                                    className="group-hover:translate-x-0.5 transition-transform stroke-[2.5]"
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

export default SkinCare;