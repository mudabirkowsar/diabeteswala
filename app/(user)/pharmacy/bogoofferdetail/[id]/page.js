"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Star,
    ShieldCheck,
    AlertCircle,
    ArrowLeft,
    Clock,
    Truck,
    MapPin,
    ShoppingBag,
    Loader2,
    CheckCircle2,
    Activity,
    Plus,
    Minus,
    Store,
    Trash2,
    Calendar,
    Sparkles,
    ExternalLink,
    ChevronRight,
    ShieldAlert,
    Banknote,
    Pill,
    Package,
    Gift,
    AlertTriangle,
    X,
    Tag
} from 'lucide-react';
import UserAPI from '../../../../services/UserAPI'; // Adjust based on your folder structure
import { useCart } from '../../../../context/CartContext'; // Adjust based on your folder structure
import { useNotification } from '../../../../context/NotificationContext'; // Adjust based on your folder structure

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
const STATIC_PRODUCT_FALLBACK_GALLERY = [
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=600&auto=format&fit=crop"
];

const ComboOfferDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const { showNotification } = useNotification();
    const {
        pharmacyCart,
        addToPharmacyCart,
        updatePharmacyItemQuantity,
        removePharmacyItem,
        clearPharmacyCart,
        loading: cartLoading
    } = useCart();

    // Support dynamic route folder named either [offerId] or [id]
    const offerId = params?.offerId || params?.id;

    // Data States
    const [offer, setOffer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Gallery & Clinical Tabs
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [activeTab, setActiveTab] = useState("benefits");

    // Local Combo Bundle Stepper (1 combo = buyQty + getFreeQty units)
    const [comboBundles, setComboBundles] = useState(1);

    // Multi-vendor Conflict Modal States
    const [showConflictModal, setShowConflictModal] = useState(false);
    const [conflictLoading, setConflictLoading] = useState(false);

    // Format server image paths correctly
    const getSanitizedImageUrl = (path) => {
        if (!path) return "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?q=80&w=400&auto=format&fit=crop";
        if (path.startsWith('http://') || path.startsWith('https://')) return path;

        let cleanPath = path.replace(/\\/g, '/');
        cleanPath = cleanPath.replace(/^public\//, '');
        if (cleanPath.startsWith('/')) {
            cleanPath = cleanPath.substring(1);
        }
        return BASE_URL ? `${BASE_URL}/${cleanPath}` : `/${cleanPath}`;
    };

    // Format ISO Date to readable DD MMM YYYY
    const formatDisplayDate = (isoDate) => {
        if (!isoDate) return '--';
        try {
            return new Date(isoDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return isoDate;
        }
    };

    // Fetch Combo Offer Details
    useEffect(() => {
        if (!offerId) return;

        const loadComboOfferDetails = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await UserAPI.getComboOfferDetails(offerId);

                if (response && response.success && response.data) {
                    setOffer(response.data);
                    setSelectedImageIndex(0);
                } else {
                    setError(response?.message || "Combo offer not found, it might have been deleted or expired.");
                }
            } catch (err) {
                console.error("Error fetching combo offer details:", err);
                const errMsg = err.response?.data?.message || "Failed to retrieve combo offer details.";
                setError(errMsg);
                if (showNotification) {
                    showNotification(errMsg, "error");
                }
            } finally {
                setLoading(false);
            }
        };

        loadComboOfferDetails();
    }, [offerId, showNotification]);

    // Derived objects
    const pharmacy = offer?.pharmacyId || {};
    const medicine = offer?.medicineId || {};

    const buyQty = Number(offer?.buyQty || 2);
    const getFreeQty = Number(offer?.getFreeQty || 1);
    const bundleUnitCount = buyQty + getFreeQty; // e.g., 2 + 1 = 3 units per combo

    const unitBestPrice = parseFloat(medicine?.best_price || medicine?.mrp || 0);
    const unitMrp = parseFloat(medicine?.mrp || unitBestPrice || 0);

    // Per combo bundle pricing
    const singleBundlePayable = unitBestPrice * buyQty;
    const singleBundleRegularCost = unitBestPrice * bundleUnitCount;
    const singleBundleMrpTotal = unitMrp * bundleUnitCount;
    const singleBundleSavings = Math.max(0, singleBundleMrpTotal - singleBundlePayable);
    const freeItemsValue = unitBestPrice * getFreeQty;

    const isExpired = offer?.expiryDate ? new Date(offer.expiryDate) < new Date() : false;
    const isOfferUnavailable = offer ? (!offer.isActive || isExpired) : false;

    // Build Combined Gallery (Campaign Banners first, then Medicine Images)
    const galleryImages = useMemo(() => {
        const offerImgs = Array.isArray(offer?.images) ? offer.images.filter(Boolean) : [];
        const medImgs = Array.isArray(medicine?.image_url) ? medicine.image_url.filter(Boolean) : [];
        const merged = [...offerImgs, ...medImgs];
        return merged.length > 0 ? merged : STATIC_PRODUCT_FALLBACK_GALLERY;
    }, [offer, medicine]);

    // --- CART ITEM DISCOVERY LOGIC ---
    const cartPharmacyId = typeof pharmacyCart?.pharmacyId === 'object'
        ? pharmacyCart.pharmacyId?._id
        : pharmacyCart?.pharmacyId;

    const isCorrectPharmacy = Boolean(
        cartPharmacyId &&
        pharmacy?._id &&
        cartPharmacyId.toString() === pharmacy._id.toString()
    );

    // Conflict exists if cart has items from a different pharmacy
    const isConflictPharmacy = Boolean(cartPharmacyId && pharmacy?._id && !isCorrectPharmacy);

    const cartItem = isCorrectPharmacy
        ? pharmacyCart?.items?.find((item) => {
            const mId = typeof item.medicineId === 'object' ? item.medicineId?._id : item.medicineId;
            return mId?.toString() === medicine?._id?.toString();
        })
        : null;

    const isInCartAsCombo = Boolean(cartItem && cartItem.isComboApplied);
    const isInCartRegular = Boolean(cartItem && !cartItem.isComboApplied);

    // Current units & payable display
    const stagedUnits = comboBundles * bundleUnitCount;
    const currentUnits = isInCartAsCombo ? cartItem.quantity : stagedUnits;
    const currentPayable = isInCartAsCombo
        ? Math.floor(currentUnits / bundleUnitCount) * singleBundlePayable +
        (currentUnits % bundleUnitCount) * unitBestPrice
        : comboBundles * singleBundlePayable;

    // Handle Stepper Increment
    const handleIncrement = async () => {
        if (isInCartAsCombo) {
            try {
                await updatePharmacyItemQuantity(medicine._id, 'inc', true);
            } catch (err) {
                console.error("Error incrementing combo cart quantity:", err);
                if (showNotification) {
                    showNotification(err.response?.data?.message || "Failed to update quantity.", "error");
                }
            }
        } else {
            setComboBundles((prev) => prev + 1);
        }
    };

    // Handle Stepper Decrement
    const handleDecrement = async () => {
        if (isInCartAsCombo) {
            try {
                if (cartItem.quantity <= 1) {
                    await removePharmacyItem(medicine._id);
                    setComboBundles(1);
                } else {
                    await updatePharmacyItemQuantity(medicine._id, 'dec', true);
                }
            } catch (err) {
                console.error("Error decrementing combo cart quantity:", err);
                if (showNotification) {
                    showNotification(err.response?.data?.message || "Failed to update quantity.", "error");
                }
            }
        } else {
            setComboBundles((prev) => Math.max(1, prev - 1));
        }
    };

    // Add Combo Offer to Cart
    const handleAddComboToCart = async () => {
        if (!pharmacy?._id || !medicine?._id || !offer?._id) {
            if (showNotification) {
                showNotification("Combo offer details are incomplete.", "error");
            }
            return;
        }

        if (isOfferUnavailable) {
            if (showNotification) {
                showNotification("This combo campaign has expired or is currently paused.", "error");
            }
            return;
        }

        try {
            await addToPharmacyCart({
                pharmacyId: pharmacy._id,
                medicineId: medicine._id,
                quantity: stagedUnits,
                forceReplace: false,
                isComboApplied: true,
                comboOfferId: offer._id
            });

            if (showNotification) {
                showNotification(
                    `Added "${offer.campaignDisplayName}" (${stagedUnits} units) to your cart!`,
                    "success"
                );
            }
            router.push('/otherscreens/carts/pharmacycart');
        } catch (err) {
            console.error("Error adding combo offer to cart:", err);
            if (err.response?.status === 400) {
                setShowConflictModal(true);
            } else if (showNotification) {
                showNotification(err.response?.data?.message || "Failed to add combo offer to cart.", "error");
            }
        }
    };

    // Clear existing different pharmacy cart & add combo
    const handleClearAndAdd = async () => {
        try {
            setConflictLoading(true);
            await clearPharmacyCart();

            await addToPharmacyCart({
                pharmacyId: pharmacy._id,
                medicineId: medicine._id,
                quantity: stagedUnits,
                forceReplace: false,
                isComboApplied: true,
                comboOfferId: offer._id
            });

            if (showNotification) {
                showNotification(
                    `Previous cart cleared. Added "${offer.campaignDisplayName}" from "${pharmacy.name}".`,
                    "success"
                );
            }
            setShowConflictModal(false);
            router.push('/otherscreens/carts/pharmacycart');
        } catch (err) {
            console.error("Error clearing and adding combo offer:", err);
            if (showNotification) {
                showNotification(err.response?.data?.message || "Failed to resolve cart conflict.", "error");
            }
        } finally {
            setConflictLoading(false);
        }
    };

    // Remove item from cart
    const handleRemoveFromCart = async () => {
        try {
            await removePharmacyItem(medicine._id);
            setComboBundles(1);
            if (showNotification) {
                showNotification("Combo item removed from your cart.", "success");
            }
        } catch (err) {
            console.error("Error removing combo item:", err);
        }
    };

    // --- LOADING VIEW ---
    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
                <div className="w-16 h-16 rounded-2xl bg-[#3d3f96]/10 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#3d3f96]" size={32} />
                </div>
                <p className="text-slate-800 text-sm font-bold mt-4 tracking-tight">Loading Combo Offer Details</p>
                <p className="text-slate-400 text-xs font-medium mt-1">
                    Retrieving live pharmacy inventory pricing &amp; medicine monograph...
                </p>
            </div>
        );
    }

    // --- ERROR / NOT FOUND VIEW ---
    if (error || !offer) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mb-4">
                    <AlertCircle className="text-rose-500" size={32} />
                </div>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">Combo Offer Unavailable</h1>
                <p className="text-slate-500 text-xs mt-2 max-w-sm">
                    {error || "The requested BOGO combo offer could not be found or has expired."}
                </p>
                <button
                    onClick={() => router.back()}
                    className="mt-6 inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#323480] text-white px-6 py-3 rounded-xl font-bold text-xs transition-all shadow-md shadow-[#3d3f96]/20 active:scale-95 cursor-pointer"
                >
                    <ArrowLeft size={14} /> Return Back
                </button>
            </div>
        );
    }

    const hasRx = medicine.prescription_required?.toUpperCase() === "YES";
    const bannerCount = Array.isArray(offer.images) ? offer.images.length : 0;

    return (
        <main className="min-h-screen bg-[#F8FAFC] py-6 sm:py-8 antialiased text-slate-800">
            <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">

                {/* --- CLINICAL BREADCRUMB STRIP --- */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-6 overflow-x-auto whitespace-nowrap pb-1 scrollbar-none">
                    <button
                        onClick={() => router.back()}
                        className="hover:text-slate-700 flex items-center gap-1.5 transition-colors py-1 px-2 -ml-2 rounded-lg hover:bg-slate-200/50 cursor-pointer"
                    >
                        <ArrowLeft size={13} /> Back
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-500">Pharmacy</span>
                    <ChevronRight size={12} className="text-slate-300" />
                    <span className="text-slate-500">Combo Offers</span>
                    <ChevronRight size={12} className="text-slate-300" />
                    <span className="text-[#3d3f96] font-bold truncate max-w-[260px]">
                        {offer.campaignDisplayName}
                    </span>
                </div>

                {/* --- SECTION 1: PRIMARY COMBO & MEDICINE PROFILE GRID --- */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">

                    {/* Media Column (5 Cols) */}
                    <div className="lg:col-span-5 space-y-4">
                        <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm relative overflow-hidden group">
                            <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-slate-50/60 border border-slate-100 flex items-center justify-center p-6">
                                <img
                                    src={getSanitizedImageUrl(galleryImages[selectedImageIndex])}
                                    alt={offer.campaignDisplayName}
                                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                                />

                                {/* BOGO Ribbon Badge */}
                                <div className="absolute top-3 left-3 bg-[#3d3f96] text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl shadow-md flex items-center gap-1.5 tracking-wider uppercase">
                                    <Gift size={12} className="text-amber-300" /> Buy {buyQty} Get {getFreeQty} Free
                                </div>

                                {/* Prescription Badge */}
                                {hasRx && (
                                    <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl shadow-md flex items-center gap-1.5 tracking-wider uppercase">
                                        <ShieldAlert size={12} className="stroke-[2.5]" /> Rx Required
                                    </div>
                                )}

                                {/* Media Source Tag */}
                                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-emerald-700 border border-emerald-100 text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-sm flex items-center gap-1">
                                    <CheckCircle2 size={12} className="text-emerald-500" />
                                    {selectedImageIndex < bannerCount ? 'Promo Banner' : 'Product View'}
                                </div>
                            </div>
                        </div>

                        {/* Interactive Thumbnail Strip */}
                        {galleryImages.length > 1 && (
                            <div className="flex gap-2.5 justify-center select-none overflow-x-auto py-1 scrollbar-none">
                                {galleryImages.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImageIndex(index)}
                                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 bg-white p-1 transition-all shrink-0 cursor-pointer ${selectedImageIndex === index
                                            ? 'border-[#3d3f96] shadow-sm scale-105'
                                            : 'border-slate-200/70 opacity-60 hover:opacity-100'
                                            }`}
                                    >
                                        <img
                                            src={getSanitizedImageUrl(img)}
                                            alt={`View ${index + 1}`}
                                            className="w-full h-full object-cover rounded-lg"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Trust Assurance Grid */}
                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <div className="bg-white border border-slate-200/80 p-3.5 rounded-2xl flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100/50 flex items-center justify-center text-[#3d3f96] shrink-0">
                                    <ShieldCheck size={16} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-slate-800">Verified Pharmacy</p>
                                    <p className="text-[10px] font-medium text-slate-400">Live FEFO batch pricing</p>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200/80 p-3.5 rounded-2xl flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-emerald-600 shrink-0">
                                    <Truck size={15} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-slate-800">
                                        {pharmacy.isHomeDeliveryAvailable ? "Home Delivery" : "Store Pickup"}
                                    </p>
                                    <p className="text-[10px] font-medium text-slate-400">
                                        {pharmacy.is24x7 ? "Open 24×7" : "Standard store hours"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Combo & Medicine Specifications Column (7 Cols) */}
                    <div className="lg:col-span-7 space-y-4">

                        {/* Campaign Badges & Title */}
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="inline-flex items-center gap-1.5 bg-[#3d3f96] px-3 py-1 rounded-full text-[10px] font-extrabold text-white uppercase tracking-wider">
                                    <Gift size={11} className="text-amber-300" />
                                    BOGO Combo Offer
                                </span>

                                <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-full text-[10px] font-bold text-amber-800">
                                    <Calendar size={11} /> Valid: {formatDisplayDate(offer.startDate)} – {formatDisplayDate(offer.expiryDate)}
                                </span>

                                {isOfferUnavailable && (
                                    <span className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full text-[10px] font-bold text-rose-600 uppercase">
                                        {isExpired ? "Expired" : "Paused"}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                {offer.campaignDisplayName}
                            </h1>

                            <div className="flex flex-wrap items-center gap-3 mt-2">
                                <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                                    Medicine: <span className="text-[#3d3f96] font-extrabold">{medicine.name}</span>
                                </p>
                                {medicine._id && (
                                    <button
                                        onClick={() => router.push(`/pharmacy/productdetail/${medicine._id}`)}
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3d3f96] bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                                    >
                                        View Full Medicine Profile <ExternalLink size={11} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Salt Molecule & Packaging Card */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
                            <div className="flex items-start gap-2.5">
                                <div className="p-1.5 rounded-lg bg-indigo-50 text-[#3d3f96] mt-0.5">
                                    <Pill size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                                        Active Chemical Composition
                                    </p>
                                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                                        {medicine.salt_composition || "Standard Clinical Formulation"}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <Package size={14} className="text-slate-400 shrink-0" />
                                    <div>
                                        <p className="text-[10px] font-medium text-slate-400 uppercase">Packaging Unit</p>
                                        <p className="text-xs font-bold text-slate-700">{medicine.packaging || "Standard Pack"}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <ShieldAlert size={14} className="text-slate-400 shrink-0" />
                                    <div>
                                        <p className="text-[10px] font-medium text-slate-400 uppercase">Prescription</p>
                                        <p className={`text-xs font-bold ${hasRx ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {hasRx ? "Required (Rx)" : "Not Required"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                                    <Banknote size={14} className="text-slate-400 shrink-0" />
                                    <div>
                                        <p className="text-[10px] font-medium text-slate-400 uppercase">Unit Price</p>
                                        <p className="text-xs font-bold text-slate-700">
                                            ₹{unitBestPrice}{' '}
                                            {unitMrp > unitBestPrice && (
                                                <span className="text-[10px] text-slate-400 line-through font-medium ml-1">
                                                    ₹{unitMrp}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Medicine Description Callout */}
                        {medicine.description && (
                            <div className="bg-emerald-50/70 border border-emerald-200/60 p-4 rounded-2xl flex items-start gap-3">
                                <div className="p-2 bg-emerald-500/10 text-emerald-700 rounded-xl shrink-0 mt-0.5">
                                    <Activity size={18} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase text-emerald-800 tracking-wider">
                                        About This Medicine
                                    </p>
                                    <p className="text-xs sm:text-sm text-emerald-950/90 mt-1 font-medium leading-relaxed">
                                        {medicine.description}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Combo Bundle Value Card */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase text-[#3d3f96] tracking-wider mb-1">
                                    1 Combo Bundle ({bundleUnitCount} Units Total)
                                </p>
                                <div className="flex items-baseline gap-2.5">
                                    <span className="text-3xl font-extrabold text-slate-900 leading-none">
                                        ₹{singleBundlePayable.toFixed(0)}
                                    </span>
                                    {singleBundleMrpTotal > singleBundlePayable && (
                                        <span className="text-sm text-slate-400 line-through font-semibold">
                                            ₹{singleBundleMrpTotal.toFixed(0)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[11px] text-slate-500 font-medium mt-1.5">
                                    Pay only for <strong className="text-slate-700">{buyQty}</strong> unit{buyQty > 1 ? 's' : ''} (₹{unitBestPrice}/unit) &amp; get{' '}
                                    <strong className="text-emerald-700">{getFreeQty} FREE</strong> (worth ₹{freeItemsValue.toFixed(0)})
                                </p>
                            </div>

                            {singleBundleSavings > 0 && (
                                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-xs uppercase px-4 py-2 rounded-xl tracking-wider text-center shrink-0">
                                    Save ₹{singleBundleSavings.toFixed(0)} on MRP
                                </div>
                            )}
                        </div>

                    </div>
                </div>

                {/* --- SECTION 2: FULFILLING PHARMACY & COMBO CART CONTROLLER --- */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Left: Fulfilling Pharmacy Details (7 Cols) */}
                    <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Store size={18} className="text-[#3d3f96]" />
                                <h2 className="text-base font-bold text-slate-900 tracking-tight">Fulfilling Pharmacy Partner</h2>
                            </div>
                            {pharmacy.is24x7 && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 uppercase tracking-wider flex items-center gap-1">
                                    <Clock size={11} /> Open 24×7
                                </span>
                            )}
                        </div>

                        {/* Pharmacy Card */}
                        <div className="p-4 rounded-2xl border border-[#3d3f96] bg-indigo-50/20 ring-1 ring-[#3d3f96]/30">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-white p-1">
                                        <img
                                            src={getSanitizedImageUrl(pharmacy.profileImage)}
                                            alt={pharmacy.name}
                                            className="w-full h-full object-cover rounded-lg"
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-bold text-base text-slate-900 truncate">
                                            {pharmacy.name || "Partner Pharmacy"}
                                        </h3>

                                        {(pharmacy.rating !== undefined && pharmacy.rating !== null) && (
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-md">
                                                    <Star size={11} className="fill-amber-500 text-amber-500" />
                                                    {Number(pharmacy.rating).toFixed(1)}
                                                </span>
                                                <span className="text-xs text-slate-400 font-medium">
                                                    ({pharmacy.totalReviews || 0} reviews)
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-start gap-1.5 text-xs text-slate-500 font-medium mt-1.5">
                                            <MapPin size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                                            <span>
                                                {[pharmacy.address, pharmacy.city, pharmacy.state].filter(Boolean).join(', ') || "Verified Store Location"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {pharmacy.location?.lat && pharmacy.location?.lng && (
                                    <a
                                        href={`https://www.google.com/maps?q=${pharmacy.location.lat},${pharmacy.location.lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-[#3d3f96] hover:border-[#3d3f96] transition shrink-0"
                                        title="View pharmacy on Google Maps"
                                    >
                                        <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>

                            {/* Pharmacy Capabilities Meta */}
                            <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-slate-200/70 text-[11px] font-semibold text-slate-600">
                                <span className="flex items-center gap-1.5">
                                    <Truck size={13} className="text-[#3d3f96]" />
                                    {pharmacy.isHomeDeliveryAvailable ? "Home Delivery Available" : "Store Pickup Only"}
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="flex items-center gap-1.5">
                                    <Tag size={13} className="text-emerald-600" />
                                    Live FEFO Batch Price: ₹{unitBestPrice}
                                </span>
                            </div>
                        </div>

                        {/* How BOGO Billing Works Banner */}
                        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1.5">
                            <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                                <Sparkles size={14} className="text-[#3d3f96]" />
                                Automatic BOGO Checkout Savings
                            </p>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                Adding <strong className="text-slate-700">{bundleUnitCount} units</strong> (1 combo) charges you only for{' '}
                                <strong className="text-slate-700">{buyQty} units</strong> (₹{singleBundlePayable.toFixed(0)} instead of ₹{singleBundleRegularCost.toFixed(0)}).{' '}
                                The extra <strong className="text-emerald-700">{getFreeQty} unit{getFreeQty > 1 ? 's' : ''}</strong> is automatically discounted at checkout.
                            </p>
                        </div>
                    </div>

                    {/* Right: Combo Cart Controller (5 Cols) */}
                    <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-4">
                        <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-2.5">
                            Combo Fulfillment Summary
                        </p>

                        {/* Selected Store Card */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-bold text-[#3d3f96] uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded">
                                BOGO Bundle Deal
                            </span>
                            <p className="text-sm font-bold text-slate-900 mt-2">{offer.campaignDisplayName}</p>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                                Sold by <span className="font-bold text-slate-700">{pharmacy.name}</span>
                            </p>

                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200/70">
                                <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                                    <Package size={13} className="text-[#3d3f96]" />
                                    {buyQty} Paid + {getFreeQty} Free
                                </span>
                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    {currentUnits} Total Unit{currentUnits > 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>

                        {/* Price Subtotal Calculation Box */}
                        <div className="flex justify-between items-end bg-[#3d3f96]/5 border border-[#3d3f96]/10 p-4 rounded-2xl">
                            <div>
                                <span className="text-[10px] text-[#3d3f96] font-bold uppercase tracking-wider">
                                    Estimated Combo Total
                                </span>
                                <p className="text-2xl font-extrabold text-slate-900 mt-0.5 leading-none">
                                    ₹{currentPayable.toFixed(0)}
                                </p>
                                {!isInCartAsCombo && (
                                    <p className="text-[11px] font-bold text-emerald-600 mt-1">
                                        You save ₹{(comboBundles * freeItemsValue).toFixed(0)} free value!
                                    </p>
                                )}
                            </div>
                            <span className="text-xs font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-100">
                                {isInCartAsCombo
                                    ? `${currentUnits} unit${currentUnits > 1 ? 's' : ''} in cart`
                                    : `${comboBundles} combo${comboBundles > 1 ? 's' : ''} (${stagedUnits} units)`}
                            </span>
                        </div>

                        {isInCartRegular && (
                            <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-[11px] font-semibold text-amber-800">
                                This medicine is currently in your cart as a regular item ({cartItem.quantity} unit{cartItem.quantity > 1 ? 's' : ''}). Tap &quot;Add Combo&quot; below to apply this BOGO bundle.
                            </div>
                        )}

                        {/* Stepper & CTA Action Block */}
                        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                            {/* Quantity / Bundle Stepper */}
                            <div className="flex items-center justify-between border border-slate-200 rounded-xl p-1 bg-slate-50 w-full sm:w-max shrink-0">
                                <button
                                    onClick={handleDecrement}
                                    disabled={cartLoading || (!isInCartAsCombo && comboBundles <= 1)}
                                    className="p-2.5 bg-white text-slate-700 hover:text-[#3d3f96] rounded-lg shadow-sm transition-all disabled:opacity-40 cursor-pointer"
                                    title={isInCartAsCombo ? "Decrease quantity" : "Decrease combo count"}
                                >
                                    <Minus size={13} className="stroke-[2.5]" />
                                </button>

                                <span className="text-xs font-bold text-slate-800 px-4 select-none min-w-[3.2rem] text-center">
                                    {cartLoading ? (
                                        <Loader2 size={13} className="animate-spin text-[#3d3f96] inline-block" />
                                    ) : isInCartAsCombo ? (
                                        `${currentUnits} qty`
                                    ) : (
                                        `${comboBundles}x`
                                    )}
                                </span>

                                <button
                                    onClick={handleIncrement}
                                    disabled={cartLoading || isOfferUnavailable}
                                    className="p-2.5 bg-white text-slate-700 hover:text-[#3d3f96] rounded-lg shadow-sm transition-all disabled:opacity-40 cursor-pointer"
                                    title={isInCartAsCombo ? "Increase quantity" : "Increase combo count"}
                                >
                                    <Plus size={13} className="stroke-[2.5]" />
                                </button>
                            </div>

                            {/* Call To Action Button */}
                            {isInCartAsCombo ? (
                                <button
                                    onClick={handleRemoveFromCart}
                                    disabled={cartLoading}
                                    className="w-full flex-1 py-3.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl shadow-md shadow-rose-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    <Trash2 size={15} />
                                    <span>Remove Combo</span>
                                </button>
                            ) : isConflictPharmacy ? (
                                <button
                                    onClick={() => setShowConflictModal(true)}
                                    disabled={isOfferUnavailable}
                                    className="w-full flex-1 py-3.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    <AlertTriangle size={15} />
                                    <span>Replace Cart &amp; Add Combo</span>
                                </button>
                            ) : (
                                <button
                                    onClick={handleAddComboToCart}
                                    disabled={cartLoading || isOfferUnavailable}
                                    className="w-full flex-1 py-3.5 bg-[#3d3f96] hover:bg-[#323480] text-white text-xs font-bold rounded-xl shadow-md shadow-[#3d3f96]/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    {cartLoading ? <Loader2 size={15} className="animate-spin" /> : <ShoppingBag size={15} />}
                                    <span>{isOfferUnavailable ? "Offer Unavailable" : `Add Combo (${stagedUnits} Units)`}</span>
                                </button>
                            )}
                        </div>

                        {isInCartAsCombo && (
                            <button
                                onClick={() => router.push('/otherscreens/carts/pharmacycart')}
                                className="w-full py-3 bg-[#3d3f96] hover:bg-[#323480] text-white text-xs font-bold rounded-xl shadow-md shadow-[#3d3f96]/20 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                            >
                                <ShoppingBag size={14} />
                                <span>Go to Pharmacy Cart</span>
                            </button>
                        )}
                    </div>

                </div>

                {/* --- SECTION 3: CLINICAL GUIDELINES TABBED SECTION --- */}
                <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm mt-8">
                    {/* Header Tabs */}
                    <div className="flex border-b border-slate-200/70 overflow-x-auto scrollbar-none bg-slate-50/70 p-1.5 gap-1">
                        {[
                            { id: "benefits", label: "Benefits & Overview", icon: Activity },
                            { id: "safety", label: "Safety & Warnings", icon: ShieldCheck },
                            { id: "side_effects", label: "Side Effects", icon: AlertCircle }
                        ].map((tab) => {
                            const TabIcon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${activeTab === tab.id
                                        ? 'bg-white text-[#3d3f96] shadow-sm border border-slate-200/60'
                                        : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    <TabIcon size={14} className={activeTab === tab.id ? "text-[#3d3f96]" : "text-slate-400"} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Tab Content Panes */}
                    <div className="p-6 sm:p-8 min-h-[180px]">
                        {/* Tab 1: Benefits & Overview */}
                        {activeTab === "benefits" && (
                            <div className="space-y-5">
                                {medicine.benefits ? (
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                            <Sparkles size={14} className="text-[#3d3f96]" /> Therapeutic Benefits
                                        </h3>
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">{medicine.benefits}</p>
                                    </div>
                                ) : null}

                                {medicine.description ? (
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Clinical Description</h3>
                                        <p className="text-sm font-medium text-slate-700 leading-relaxed">{medicine.description}</p>
                                    </div>
                                ) : null}

                                {!medicine.benefits && !medicine.description && (
                                    <p className="text-sm text-slate-400 font-medium">No clinical overview details available for this medicine.</p>
                                )}
                            </div>
                        )}

                        {/* Tab 2: Safety */}
                        {activeTab === "safety" && (
                            <div className="space-y-4">
                                {medicine.safety_advise ? (
                                    <div className="bg-amber-50/60 border border-amber-200/70 p-4 rounded-2xl">
                                        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                            <AlertCircle size={14} className="text-amber-600" /> Warnings &amp; Precautions
                                        </h3>
                                        <p className="text-sm font-medium text-amber-950 leading-relaxed">{medicine.safety_advise}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-400 font-medium">Consult a licensed physician or pharmacist before use.</p>
                                )}
                            </div>
                        )}

                        {/* Tab 3: Side Effects */}
                        {activeTab === "side_effects" && (
                            <div className="space-y-4">
                                {medicine.side_effect ? (
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                            Reported Side Effects
                                        </h3>
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">{medicine.side_effect}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-400 font-medium">No common side effects listed. Seek medical advice if unusual symptoms occur.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* --- MULTI-VENDOR CONFLICT MODAL --- */}
            {showConflictModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                        onClick={() => !conflictLoading && setShowConflictModal(false)}
                    />

                    {/* Modal Window */}
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-100 relative z-10 flex flex-col items-center text-center">
                        {!conflictLoading && (
                            <button
                                onClick={() => setShowConflictModal(false)}
                                className="absolute top-4 right-4 bg-slate-100 text-slate-500 hover:bg-slate-200 p-1.5 rounded-full transition-colors cursor-pointer"
                            >
                                <X size={15} />
                            </button>
                        )}

                        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-500 flex items-center justify-center mb-3">
                            <AlertTriangle size={24} />
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">Clear Current Cart?</h3>

                        <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
                            Your cart already contains items from a different pharmacy. Healthcare orders can only be fulfilled from a single seller at a time.
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                            Replace your cart with this combo offer from{' '}
                            <span className="font-bold text-slate-700">&quot;{pharmacy.name}&quot;</span>?
                        </p>

                        <div className="flex gap-2.5 w-full mt-5 shrink-0">
                            <button
                                disabled={conflictLoading}
                                onClick={() => setShowConflictModal(false)}
                                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                            >
                                Cancel
                            </button>

                            <button
                                disabled={conflictLoading}
                                onClick={handleClearAndAdd}
                                className="flex-1 py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                            >
                                {conflictLoading ? (
                                    <>
                                        <Loader2 size={13} className="animate-spin" />
                                        <span>Clearing...</span>
                                    </>
                                ) : (
                                    <span>Clear &amp; Proceed</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};

export default ComboOfferDetailPage;