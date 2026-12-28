'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Star,
    ChevronRight,
    Sparkles,
    Smartphone,
    ShieldCheck,
    Zap,
    Users,
    ArrowUpRight,
    Flame
} from 'lucide-react';
import UserAPI from '../../../services/UserAPI';

const FALLBACK_DEVICE_IMG =
    'https://images.unsplash.com/photo-1583947581924-860bda6a26df?q=80&w=600&auto=format&fit=crop';

const CGMShowcase = () => {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [activeCategoryId, setActiveCategoryId] = useState('all');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Helper for image URL resolution
    const getImageSrc = (imgPath) => {
        if (!imgPath) return FALLBACK_DEVICE_IMG;
        if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
            return imgPath;
        }
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
        const cleanBase = baseUrl.replace(/\/+$/, '');
        const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
        return `${cleanBase}${cleanPath}`;
    };

    // 1. Fetch Categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await UserAPI.getUserCgmCategories();
                if (res && res.data && Array.isArray(res.data)) {
                    setCategories(res.data);
                }
            } catch (err) {
                console.error('Error fetching storefront categories:', err);
            }
        };

        fetchCategories();
    }, []);

    // 2. Fetch Bestsellers Products based on active category
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const params = {
                    isPopular: true,
                    limit: 8
                };

                if (activeCategoryId && activeCategoryId !== 'all') {
                    params.categoryId = activeCategoryId;
                }

                const res = await UserAPI.getUserCgmProductsCatalog(params);
                if (res && res.data && Array.isArray(res.data)) {
                    setProducts(res.data);
                } else {
                    setProducts([]);
                }
            } catch (err) {
                console.error('Error fetching bestseller products:', err);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [activeCategoryId]);

    const handleProductClick = (id) => {
        if (id) {
            router.push(`/shop/cgmdevices/devicedetail/${id}`);
        }
    };

    return (
        <section
            id="cgm-devices"
            className="relative isolate py-12 sm:py-16 lg:py-20 overflow-hidden antialiased bg-gradient-to-b from-[#F3F7FD] via-slate-50/50 to-white"
        >
            {/* Background Decorative Accents */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-100/45 via-blue-50/20 to-transparent blur-3xl pointer-events-none z-0" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
                    <div className="inline-flex items-center gap-2 text-[#3d3f96] font-extrabold text-[10px] sm:text-xs tracking-widest uppercase bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-full mb-3 shadow-sm">
                        <Flame size={14} className="text-amber-500 fill-amber-500 animate-pulse" />
                        <span>Top Rated &amp; Clinically Tested Devices</span>
                    </div>

                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-3">
                        Our{' '}
                        <span className="bg-gradient-to-r from-[#3d3f96] to-indigo-600 bg-clip-text text-transparent">
                            Bestsellers
                        </span>
                    </h2>

                    <p className="text-xs sm:text-base text-slate-500 font-medium max-w-2xl mx-auto">
                        India&apos;s most trusted Continuous Glucose Monitors, Smart Glucometers, and diabetes care essentials.
                    </p>

                    {/* Category Tabs Filter (start-aligned on mobile so first tab never clips!) */}
                    <div className="flex justify-start sm:justify-center items-center gap-2 sm:gap-2.5 mt-6 sm:mt-8 overflow-x-auto pb-2 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {[
                            { _id: 'all', name: 'All Bestsellers' },
                            ...categories
                        ].map((cat) => {
                            const isActive = activeCategoryId === cat._id;
                            return (
                                <button
                                    key={cat._id}
                                    type="button"
                                    onClick={() => setActiveCategoryId(cat._id)}
                                    className={`relative px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${isActive
                                            ? 'text-white'
                                            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80 hover:text-slate-900 shadow-sm'
                                        }`}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="cgmCategoryActivePill"
                                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                                            className="absolute inset-0 bg-[#3d3f96] rounded-full shadow-md shadow-indigo-900/20"
                                        />
                                    )}
                                    <span className="relative z-10">{cat.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Product Catalog Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <div
                                key={n}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/70 p-2.5 sm:p-4 space-y-3 animate-pulse"
                            >
                                <div className="h-36 sm:h-52 bg-slate-100 rounded-xl sm:rounded-2xl" />
                                <div className="space-y-2 px-1">
                                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                                    <div className="h-4 bg-slate-200 rounded w-5/6" />
                                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full mt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm max-w-md mx-auto p-8">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center mx-auto mb-3">
                            <Sparkles size={22} />
                        </div>
                        <h4 className="text-base font-bold text-slate-800">
                            No Bestsellers In This Category
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 font-medium">
                            Please select another category or view all devices.
                        </p>
                        {activeCategoryId !== 'all' && (
                            <button
                                type="button"
                                onClick={() => setActiveCategoryId('all')}
                                className="mt-4 bg-[#3d3f96] hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                            >
                                View All Bestsellers
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                        <AnimatePresence mode="popLayout">
                            {products.map((product) => {
                                const discountPercent =
                                    product.mrp && product.sellingPrice
                                        ? Math.round(
                                            ((product.mrp - product.sellingPrice) / product.mrp) * 100
                                        )
                                        : 0;

                                const categoryTitle =
                                    typeof product.categoryId === 'object' && product.categoryId?.name
                                        ? product.categoryId.name
                                        : product.productType || 'Health Device';

                                return (
                                    <motion.article
                                        key={product._id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                                        transition={{ duration: 0.25 }}
                                        onClick={() => handleProductClick(product._id)}
                                        className="group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_44px_rgba(61,63,150,0.13)] hover:border-[#3d3f96]/35 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer relative p-2 sm:p-3"
                                    >
                                        {/* Top Media & Image Box */}
                                        <div className="relative h-36 sm:h-52 lg:h-56 rounded-xl sm:rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100/70 border border-slate-100 p-3 sm:p-5 flex items-center justify-center overflow-hidden">
                                            <img
                                                src={getImageSrc(product.mainImage)}
                                                alt={product.title || 'CGM Device'}
                                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                                                onError={(e) => {
                                                    e.currentTarget.src = FALLBACK_DEVICE_IMG;
                                                }}
                                            />

                                            {/* Top Left: Badges */}
                                            <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 items-start max-w-[60%]">
                                                {product.badge && (
                                                    <span className="inline-flex items-center gap-1 bg-[#3d3f96] text-white text-[8px] sm:text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full shadow-sm truncate max-w-full">
                                                        <Sparkles size={9} className="text-amber-300 shrink-0 hidden sm:inline" />
                                                        <span className="truncate">{product.badge}</span>
                                                    </span>
                                                )}

                                                {discountPercent > 0 && (
                                                    <span className="bg-emerald-600 text-white text-[8px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                                                        {discountPercent}% OFF
                                                    </span>
                                                )}
                                            </div>

                                            {/* Top Right: Rating & Users Pill */}
                                            <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex flex-col items-end gap-1">
                                                <div className="bg-white/95 backdrop-blur-md px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg sm:rounded-xl flex items-center gap-0.5 sm:gap-1 shadow-sm border border-slate-100">
                                                    <Star size={10} className="text-amber-400 fill-amber-400 shrink-0" />
                                                    <span className="text-[9px] sm:text-[10px] font-black text-slate-800">
                                                        {product.averageRating ? product.averageRating.toFixed(1) : '4.8'}
                                                    </span>
                                                </div>

                                                {product.totalUsersCountDisplay && (
                                                    <span className="hidden sm:flex bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-lg items-center gap-1">
                                                        <Users size={9} className="text-indigo-300" />
                                                        {product.totalUsersCountDisplay}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Bottom Image Spec Pill: Compatibility / Connector */}
                                            {(product.compatibility || product.connectorType) && (
                                                <div className="absolute bottom-2 left-2 right-2 sm:right-auto max-w-[calc(100%-1rem)] bg-white/95 backdrop-blur-sm px-2 py-0.5 sm:py-1 rounded-lg border border-slate-200/70 text-[8px] sm:text-[10px] font-bold text-slate-600 flex items-center gap-1 shadow-sm w-fit">
                                                    <Smartphone size={10} className="text-[#3d3f96] shrink-0" />
                                                    <span className="truncate">
                                                        {[product.connectorType, product.compatibility]
                                                            .filter(Boolean)
                                                            .join(' • ')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Content & Details */}
                                        <div className="px-1 sm:px-1.5 pt-2.5 sm:pt-3.5 pb-1 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
                                            <div>
                                                {/* Category & Brand info */}
                                                <div className="flex items-center justify-between gap-1.5 text-[9px] sm:text-[10px] uppercase font-extrabold tracking-wider text-slate-400 mb-1">
                                                    <span className="truncate">{product.brand || 'DiabetesWala'}</span>
                                                    <span className="text-[#3d3f96] font-black truncate shrink-0 max-w-[55%]">
                                                        {categoryTitle}
                                                    </span>
                                                </div>

                                                {/* Title */}
                                                <h3
                                                    className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug group-hover:text-[#3d3f96] transition-colors min-h-[2.15rem] sm:min-h-[2.5rem]"
                                                    title={product.title}
                                                >
                                                    {product.title}
                                                </h3>

                                                {/* Tagline / Subtitle */}
                                                {product.tagline && (
                                                    <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium line-clamp-1 mt-1 flex items-center gap-1">
                                                        <ShieldCheck size={11} className="text-emerald-500 shrink-0" />
                                                        <span className="truncate">{product.tagline}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {/* Pricing Block */}
                                            <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                                                <div className="flex items-center justify-between gap-1.5">
                                                    <div className="min-w-0">
                                                        <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                                                            <span className="text-sm sm:text-lg lg:text-xl font-black text-slate-900 tracking-tight leading-none">
                                                                ₹{product.sellingPrice?.toLocaleString('en-IN')}
                                                            </span>
                                                            {product.mrp && product.mrp > product.sellingPrice && (
                                                                <span className="text-[10px] sm:text-xs text-slate-400 line-through font-semibold">
                                                                    ₹{product.mrp?.toLocaleString('en-IN')}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {product.savingsAmount ? (
                                                            <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600 block mt-0.5 truncate">
                                                                Save ₹{product.savingsAmount.toLocaleString('en-IN')}
                                                            </span>
                                                        ) : null}
                                                    </div>

                                                    {/* Action Button */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleProductClick(product._id);
                                                        }}
                                                        className="bg-gradient-to-r from-[#3d3f96] to-[#4f52b8] hover:from-slate-900 hover:to-slate-900 text-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black transition-all shadow-sm shadow-indigo-900/15 active:scale-95 flex items-center gap-0.5 sm:gap-1 group/btn cursor-pointer shrink-0"
                                                        aria-label={`View ${product.title}`}
                                                    >
                                                        <span>Buy</span>
                                                        <ArrowUpRight
                                                            size={12}
                                                            className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
                                                        />
                                                    </button>
                                                </div>

                                                {/* Prepaid Discount Banner */}
                                                {product.prepaidDiscountPrice &&
                                                    product.prepaidDiscountPrice < product.sellingPrice && (
                                                        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[9px] sm:text-[10px] font-bold px-2 py-1 rounded-lg flex items-center justify-between gap-1">
                                                            <span className="flex items-center gap-1 truncate">
                                                                <Zap size={10} className="text-emerald-600 fill-emerald-600 shrink-0" />
                                                                <span className="truncate">Prepaid Deal:</span>
                                                            </span>
                                                            <span className="font-extrabold text-emerald-900 shrink-0">
                                                                ₹{product.prepaidDiscountPrice.toLocaleString('en-IN')}
                                                            </span>
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                {/* View All CTA Footer */}
                <div className="mt-10 sm:mt-14 text-center">
                    <button
                        type="button"
                        onClick={() => router.push('/shop')}
                        className="inline-flex items-center gap-2 bg-white hover:bg-[#3d3f96] text-slate-800 hover:text-white border border-slate-200 hover:border-[#3d3f96] px-6 sm:px-8 py-3.5 rounded-2xl font-black text-xs sm:text-sm tracking-wider uppercase shadow-sm hover:shadow-lg transition-all cursor-pointer group active:scale-95"
                    >
                        <span>Explore All Diabetes Devices</span>
                        <ChevronRight
                            size={16}
                            className="text-[#3d3f96] group-hover:text-white group-hover:translate-x-1 transition-all"
                        />
                    </button>
                </div>
            </div>
        </section>
    );
};

export default CGMShowcase;