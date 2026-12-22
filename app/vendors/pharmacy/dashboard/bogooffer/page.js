"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    Gift,
    RefreshCw,
    Plus,
    Calendar,
    Edit3,
    Trash2,
    X,
    Loader2,
    Percent,
    Pill,
    Search,
    Image as ImageIcon,
    UploadCloud,
    CheckCircle2,
    AlertCircle,
    Package,
    IndianRupee,
    Sparkles
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Adjust the path to match your project structure
import PharmacyVendorAPI from '../../../../services/PharmacyVendorAPI';

const MAX_FILES = 10;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function PharmacyComboOffersPage() {
    // --- Data States ---
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    // --- Page Filter States ---
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'paused'

    // --- Modal States ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
    const [editingId, setEditingId] = useState(null);
    const [editingMedicineInfo, setEditingMedicineInfo] = useState(null);
    const [existingImages, setExistingImages] = useState([]);

    // --- Inventory Picker States (Create Mode) ---
    const [inventoryBatches, setInventoryBatches] = useState([]);
    const [inventoryLoading, setInventoryLoading] = useState(false);
    const [medicineSearch, setMedicineSearch] = useState('');
    const [selectedMedicine, setSelectedMedicine] = useState(null);

    // --- Form Field States ---
    const [formCampaignName, setFormCampaignName] = useState('');
    const [formBuyQty, setFormBuyQty] = useState('2');
    const [formGetFreeQty, setFormGetFreeQty] = useState('1');
    const [formStartDate, setFormStartDate] = useState('');
    const [formExpiryDate, setFormExpiryDate] = useState('');
    const [formProjectedMargin, setFormProjectedMargin] = useState('50');
    const [formIsActive, setFormIsActive] = useState(true);
    const [selectedFiles, setSelectedFiles] = useState([]); // Array of { file, previewUrl }

    // --- Helper: Resolve Backend Image Path ---
    const resolveImageUrl = (imgPath) => {
        if (!imgPath) return '';
        if (imgPath.startsWith('http://') || imgPath.startsWith('https://') || imgPath.startsWith('blob:')) {
            return imgPath;
        }
        const baseUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
        const cleanPath = imgPath.replace(/^\/+/, '').replace(/^public\//, '');
        return baseUrl ? `${baseUrl}/${cleanPath}` : `/${cleanPath}`;
    };

    // --- Helper: Format ISO string to Date Input format (YYYY-MM-DD) ---
    const formatForDateInput = (isoDate) => {
        if (!isoDate) return '';
        try {
            return new Date(isoDate).toISOString().split('T')[0];
        } catch {
            return '';
        }
    };

    // --- Helper: Format ISO string to Display format (DD/MM/YYYY) ---
    const formatDisplayDate = (isoDate) => {
        if (!isoDate) return '--';
        try {
            const d = new Date(isoDate);
            if (isNaN(d.getTime())) return isoDate;
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}/${month}/${year}`;
        } catch {
            return isoDate;
        }
    };

    // --- 1. Fetch All Pharmacy Combo Offers ---
    const fetchOffers = async () => {
        setLoading(true);
        try {
            const response = await PharmacyVendorAPI.getMyComboOffers();
            if (response && response.success) {
                setOffers(response.data || []);
            } else {
                toast.error(response?.message || "Failed to load combo offers.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error loading BOGO campaigns.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, []);

    // --- Fetch Inventory Batches for Medicine Picker ---
    const fetchInventory = async (search = '') => {
        setInventoryLoading(true);
        try {
            const params = search.trim() ? { search: search.trim() } : {};
            const response = await PharmacyVendorAPI.getStoreMedicineInventory(params);
            if (response && response.success) {
                setInventoryBatches(response.data || []);
            } else {
                setInventoryBatches([]);
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to fetch pharmacy inventory.");
        } finally {
            setInventoryLoading(false);
        }
    };

    // Debounced search when Create modal is open
    useEffect(() => {
        if (!isModalOpen || modalMode !== 'create') return;
        const timer = setTimeout(() => {
            fetchInventory(medicineSearch);
        }, 300);
        return () => clearTimeout(timer);
    }, [medicineSearch, isModalOpen, modalMode]);

    // Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        };
    }, [selectedFiles]);

    // Set of medicineIds that already have an active/paused combo offer
    const existingOfferMedicineIds = useMemo(() => {
        const ids = new Set();
        offers.forEach((offer) => {
            const medId = typeof offer.medicineId === 'object' ? offer.medicineId?._id : offer.medicineId;
            if (medId) ids.add(medId);
        });
        return ids;
    }, [offers]);

    // Deduplicate inventory batches by medicineId._id (since combo offers target Medicine._id)
    const uniqueInventoryMedicines = useMemo(() => {
        const map = new Map();
        inventoryBatches.forEach((batch) => {
            const med = batch.medicineId;
            if (!med || !med._id) return;

            if (!map.has(med._id)) {
                map.set(med._id, {
                    medicineId: med._id,
                    name: med.name || 'Unnamed Medicine',
                    manufacturers: med.manufacturers || '',
                    salt_composition: med.salt_composition || '',
                    mrp: batch.mrp ?? med.mrp ?? 0,
                    vendor_price: batch.vendor_price ?? 0,
                    totalStock: batch.stock_quantity || 0,
                    batchCount: 1,
                    hasExistingOffer: existingOfferMedicineIds.has(med._id),
                });
            } else {
                const existing = map.get(med._id);
                existing.totalStock += (batch.stock_quantity || 0);
                existing.batchCount += 1;
            }
        });
        return Array.from(map.values());
    }, [inventoryBatches, existingOfferMedicineIds]);

    // Filtered Offers for Grid Display
    const filteredOffers = useMemo(() => {
        return offers.filter((offer) => {
            const isLive = offer.isActive !== undefined ? offer.isActive : true;
            if (statusFilter === 'active' && !isLive) return false;
            if (statusFilter === 'paused' && isLive) return false;

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const title = (offer.campaignDisplayName || '').toLowerCase();
                const medName = (offer.medicineId?.name || '').toLowerCase();
                return title.includes(q) || medName.includes(q);
            }
            return true;
        });
    }, [offers, searchQuery, statusFilter]);

    // --- 2. Toggle Active / Paused Status ---
    const handleToggleStatus = async (offer) => {
        setTogglingId(offer._id);
        try {
            const response = await PharmacyVendorAPI.toggleComboOfferStatus(offer._id);
            if (response && response.success) {
                const updatedOffer = response.data;
                toast.success(response.message || `Campaign is now ${updatedOffer?.isActive ? 'Active' : 'Paused'}`);
                setOffers((prev) =>
                    prev.map((item) =>
                        item._id === offer._id
                            ? { ...item, isActive: updatedOffer ? updatedOffer.isActive : !item.isActive }
                            : item
                    )
                );
            } else {
                toast.error(response?.message || "Failed to update campaign status.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error toggling campaign status.");
        } finally {
            setTogglingId(null);
        }
    };

    // --- 3. Delete Combo Offer ---
    const handleDeleteOffer = async (offer) => {
        const label = offer.campaignDisplayName || offer.medicineId?.name || "this combo offer";
        if (!window.confirm(`Are you sure you want to permanently delete "${label}"?`)) return;

        setActionLoading(true);
        try {
            const response = await PharmacyVendorAPI.deleteComboOffer(offer._id);
            if (response && response.success) {
                toast.success(response.message || "Campaign deleted successfully.");
                setOffers((prev) => prev.filter((item) => item._id !== offer._id));
            } else {
                toast.error(response?.message || "Failed to delete campaign.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error deleting campaign.");
        } finally {
            setActionLoading(false);
        }
    };

    // --- Reset Modal Form ---
    const resetForm = () => {
        selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        setFormCampaignName('');
        setFormBuyQty('2');
        setFormGetFreeQty('1');
        setFormStartDate('');
        setFormExpiryDate('');
        setFormProjectedMargin('50');
        setFormIsActive(true);
        setSelectedFiles([]);
        setSelectedMedicine(null);
        setMedicineSearch('');
        setEditingId(null);
        setEditingMedicineInfo(null);
        setExistingImages([]);
    };

    // --- Open Create Modal ---
    const openCreateModal = () => {
        resetForm();
        setModalMode('create');

        const today = new Date();
        const future = new Date();
        future.setDate(today.getDate() + 30);

        setFormStartDate(today.toISOString().split('T')[0]);
        setFormExpiryDate(future.toISOString().split('T')[0]);
        setFormCampaignName('Buy 2 Get 1 Free');
        setIsModalOpen(true);
    };

    // --- Open Edit Modal ---
    const openEditModal = (offer) => {
        resetForm();
        setModalMode('edit');
        setEditingId(offer._id);
        setEditingMedicineInfo(offer.medicineId || null);
        setExistingImages(Array.isArray(offer.images) ? offer.images : []);

        setFormCampaignName(offer.campaignDisplayName || '');
        setFormBuyQty(String(offer.buyQty ?? 2));
        setFormGetFreeQty(String(offer.getFreeQty ?? 1));
        setFormStartDate(formatForDateInput(offer.startDate));
        setFormExpiryDate(formatForDateInput(offer.expiryDate));
        setFormProjectedMargin(String(offer.projectedPromoMargin ?? 50));
        setFormIsActive(offer.isActive !== undefined ? offer.isActive : true);

        setIsModalOpen(true);
    };

    // --- Handle File Input Change ---
    const handleFileSelect = (e) => {
        const incoming = Array.from(e.target.files || []);
        if (!incoming.length) return;

        const validFiles = [];
        for (const file of incoming) {
            if (!file.type.startsWith('image/')) {
                toast.error(`"${file.name}" is not a valid image file.`);
                continue;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                toast.error(`"${file.name}" exceeds the 5 MB size limit.`);
                continue;
            }
            validFiles.push({
                file,
                previewUrl: URL.createObjectURL(file),
            });
        }

        setSelectedFiles((prev) => {
            const combined = [...prev, ...validFiles];
            if (combined.length > MAX_FILES) {
                toast.error(`Maximum ${MAX_FILES} banner images allowed per campaign.`);
                combined.slice(MAX_FILES).forEach((item) => URL.revokeObjectURL(item.previewUrl));
                return combined.slice(0, MAX_FILES);
            }
            return combined;
        });

        e.target.value = '';
    };

    const removeSelectedFile = (index) => {
        setSelectedFiles((prev) => {
            const target = prev[index];
            if (target) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((_, i) => i !== index);
        });
    };

    // Quick-fill Campaign Title based on Buy/Get Quantities
    const applySuggestedTitle = (buy, free) => {
        const b = Number(buy) || 1;
        const f = Number(free) || 1;
        setFormCampaignName(`Buy ${b} Get ${f} Free`);
    };

    // --- 4. Submit Create or Update ---
    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formCampaignName.trim()) {
            toast.error("Please enter a campaign display name.");
            return;
        }

        if (modalMode === 'create' && !selectedMedicine?.medicineId) {
            toast.error("Please select a target medicine from your inventory.");
            return;
        }

        const buyQtyNum = Number(formBuyQty);
        const getFreeQtyNum = Number(formGetFreeQty);
        if (!buyQtyNum || buyQtyNum < 1) {
            toast.error("Buy quantity must be at least 1.");
            return;
        }
        if (!getFreeQtyNum || getFreeQtyNum < 1) {
            toast.error("Free quantity must be at least 1.");
            return;
        }

        if (!formStartDate || !formExpiryDate) {
            toast.error("Please select both start date and expiry date.");
            return;
        }

        if (new Date(formExpiryDate) < new Date(formStartDate)) {
            toast.error("Expiry date must be on or after the start date.");
            return;
        }

        const marginNum = Number(formProjectedMargin);
        if (modalMode === 'create' && (isNaN(marginNum) || marginNum < 0 || marginNum > 100)) {
            toast.error("Projected promo margin must be between 0 and 100.");
            return;
        }

        setActionLoading(true);
        try {
            let response;

            if (modalMode === 'create') {
                const formData = new FormData();
                formData.append('campaignDisplayName', formCampaignName.trim());
                formData.append('medicineId', selectedMedicine.medicineId);
                formData.append('buyQty', String(buyQtyNum));
                formData.append('getFreeQty', String(getFreeQtyNum));
                formData.append('startDate', formStartDate);
                formData.append('expiryDate', formExpiryDate);
                formData.append('projectedPromoMargin', String(isNaN(marginNum) ? 50 : marginNum));

                selectedFiles.forEach((item) => {
                    formData.append('images', item.file);
                });

                response = await PharmacyVendorAPI.createComboOffer(formData);
            } else {
                // Edit Mode: send FormData only if new images are uploaded, else send JSON
                if (selectedFiles.length > 0) {
                    const formData = new FormData();
                    formData.append('campaignDisplayName', formCampaignName.trim());
                    formData.append('buyQty', String(buyQtyNum));
                    formData.append('getFreeQty', String(getFreeQtyNum));
                    formData.append('startDate', formStartDate);
                    formData.append('expiryDate', formExpiryDate);
                    formData.append('isActive', String(formIsActive));

                    selectedFiles.forEach((item) => {
                        formData.append('images', item.file);
                    });

                    response = await PharmacyVendorAPI.updateComboOffer(editingId, formData);
                } else {
                    const jsonPayload = {
                        campaignDisplayName: formCampaignName.trim(),
                        buyQty: buyQtyNum,
                        getFreeQty: getFreeQtyNum,
                        startDate: formStartDate,
                        expiryDate: formExpiryDate,
                        isActive: formIsActive,
                    };

                    response = await PharmacyVendorAPI.updateComboOffer(editingId, jsonPayload);
                }
            }

            if (response && response.success) {
                toast.success(
                    response.message ||
                    (modalMode === 'create'
                        ? "BOGO Offer deployed successfully!"
                        : "Campaign offer updated successfully!")
                );
                resetForm();
                setIsModalOpen(false);
                fetchOffers();
            } else {
                toast.error(response?.message || "Failed to save combo offer.");
            }
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.message || "Error submitting BOGO offer.";
            if (errMsg.includes('E11000')) {
                toast.error("A combo offer already exists for this medicine. Please edit the existing campaign instead.");
            } else {
                toast.error(errMsg);
            }
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 py-6 pb-12 antialiased select-none text-left">
            <Toaster position="top-right" />

            {/* --- HEADER SECTION --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center border border-[#3d3f96]/10 shrink-0 shadow-sm">
                        <Gift className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Combo &amp; BOGO Offers
                        </h1>
                        <p className="text-xs text-slate-500 font-bold mt-1">
                            Launch Buy-X-Get-Y campaigns for medicines in your pharmacy inventory with custom promotional banners.
                        </p>
                    </div>
                </div>

                {/* Action Header Controls */}
                <div className="flex items-center gap-3 self-start sm:self-auto">
                    <button
                        onClick={fetchOffers}
                        disabled={loading}
                        className="p-3.5 rounded-2xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-50"
                        title="Refresh combo offers"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    </button>

                    <button
                        onClick={openCreateModal}
                        className="px-6 py-3.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-2xl transition-all shadow-lg shadow-indigo-950/10 flex items-center gap-2 cursor-pointer"
                    >
                        <Plus size={15} /> LAUNCH BOGO OFFER
                    </button>
                </div>
            </div>

            {/* --- SEARCH & FILTER BAR --- */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div className="relative flex-1 max-w-md">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by campaign name or medicine..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#3d3f96] focus:bg-white transition"
                    />
                </div>

                <div className="flex items-center gap-2">
                    {[
                        { key: 'all', label: `All (${offers.length})` },
                        { key: 'active', label: `Active (${offers.filter((o) => o.isActive !== false).length})` },
                        { key: 'paused', label: `Paused (${offers.filter((o) => o.isActive === false).length})` },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setStatusFilter(tab.key)}
                            className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${statusFilter === tab.key
                                    ? 'bg-[#3d3f96] text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- COMBO OFFERS TICKET GRID --- */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-28 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Loading pharmacy combo offers...
                    </p>
                </div>
            ) : filteredOffers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredOffers.map((offer) => {
                        const isLive = offer.isActive !== undefined ? offer.isActive : true;
                        const isExpired = offer.expiryDate && new Date(offer.expiryDate) < new Date();
                        const med = offer.medicineId || {};
                        const banners = Array.isArray(offer.images) ? offer.images : [];

                        return (
                            <div
                                key={offer._id}
                                className="bg-white rounded-3xl border border-slate-200/80 flex shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden min-h-[245px]"
                            >
                                {/* Left Ticket Cutout Block (Buy X Get Y) */}
                                <div
                                    className={`w-[32%] ${!isLive ? 'bg-slate-400' : 'bg-[#3d3f96]'
                                        } text-white flex flex-col items-center justify-center relative transition-all duration-300 select-none p-3`}
                                >
                                    {/* Ticket Edge Circle Cutouts */}
                                    <div className="w-5 h-5 rounded-full bg-[#f8fbff] absolute -top-2.5 -right-2.5 border-b border-slate-200/60" />
                                    <div className="w-5 h-5 rounded-full bg-[#f8fbff] absolute -bottom-2.5 -right-2.5 border-t border-slate-200/60" />

                                    <div className="text-center space-y-1">
                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-80 block">
                                            Buy
                                        </span>
                                        <span className="text-3xl sm:text-4xl font-black tracking-tighter font-mono leading-none block">
                                            {offer.buyQty}
                                        </span>
                                        <div className="w-8 h-[1px] bg-white/30 mx-auto my-1.5" />
                                        <span className="text-[9px] font-black uppercase tracking-widest opacity-80 block">
                                            Get Free
                                        </span>
                                        <span className="text-2xl sm:text-3xl font-black tracking-tighter font-mono leading-none block text-amber-300">
                                            +{offer.getFreeQty}
                                        </span>
                                    </div>
                                </div>

                                {/* Right Ticket Details Section */}
                                <div className="flex-1 flex flex-col justify-between p-5 pl-6 border-l border-dashed border-slate-200 relative text-left min-w-0">
                                    <div className="space-y-2">
                                        {/* Title & Badges */}
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="text-base font-black text-slate-800 tracking-tight leading-snug line-clamp-2">
                                                {offer.campaignDisplayName}
                                            </h3>
                                            {isExpired && (
                                                <span className="text-[9px] font-black bg-rose-50 border border-rose-100 text-rose-600 px-2 py-0.5 rounded-lg uppercase tracking-wider shrink-0">
                                                    Expired
                                                </span>
                                            )}
                                        </div>

                                        {/* Target Medicine Box */}
                                        <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Pill size={13} className="text-[#3d3f96] shrink-0" />
                                                <span className="text-xs font-extrabold text-[#3d3f96] truncate">
                                                    {med.name || 'Linked Medicine'}
                                                </span>
                                            </div>
                                            {(med.best_price || med.mrp) && (
                                                <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-mono font-bold">
                                                    {med.best_price && (
                                                        <span className="text-slate-800">₹{med.best_price}</span>
                                                    )}
                                                    {med.mrp && med.mrp !== med.best_price && (
                                                        <span className="text-slate-400 line-through">₹{med.mrp}</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Campaign Specs */}
                                        <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 pt-1 text-[11px] text-slate-500 font-semibold">
                                            <div className="flex items-center gap-1.5">
                                                <Percent size={12} className="text-slate-400 shrink-0" />
                                                <span>
                                                    Margin:{' '}
                                                    <strong className="text-slate-700 font-mono">
                                                        {offer.projectedPromoMargin ?? 50}%
                                                    </strong>
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <ImageIcon size={12} className="text-slate-400 shrink-0" />
                                                <span>
                                                    Banners:{' '}
                                                    <strong className="text-slate-700 font-mono">
                                                        {banners.length}
                                                    </strong>
                                                </span>
                                            </div>
                                            <div className="col-span-2 flex items-center gap-1.5 text-slate-400">
                                                <Calendar size={12} className="shrink-0" />
                                                <span>
                                                    Valid:{' '}
                                                    <strong className="font-bold text-slate-700 font-mono">
                                                        {formatDisplayDate(offer.startDate)} - {formatDisplayDate(offer.expiryDate)}
                                                    </strong>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Optional Banner Thumbnail Strip */}
                                        {banners.length > 0 && (
                                            <div className="flex items-center gap-1.5 pt-1 overflow-x-auto [&::-webkit-scrollbar]:hidden">
                                                {banners.slice(0, 4).map((imgPath, idx) => (
                                                    <img
                                                        key={idx}
                                                        src={resolveImageUrl(imgPath)}
                                                        alt={`Promo banner ${idx + 1}`}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                                                    />
                                                ))}
                                                {banners.length > 4 && (
                                                    <span className="text-[10px] font-bold text-slate-400 px-1.5">
                                                        +{banners.length - 4}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer Actions */}
                                    <div className="flex justify-between items-center pt-3 border-t border-slate-100 mt-3">
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => openEditModal(offer)}
                                                className="p-1.5 rounded-xl border border-slate-200 text-slate-400 hover:text-[#3d3f96] hover:bg-slate-50 transition cursor-pointer"
                                                title="Edit Campaign"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteOffer(offer)}
                                                disabled={actionLoading}
                                                className="p-1.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                                                title="Delete Campaign"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>

                                        {/* Status Badge Toggle */}
                                        <button
                                            type="button"
                                            disabled={togglingId === offer._id}
                                            onClick={() => handleToggleStatus(offer)}
                                            className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider border px-3 py-1 rounded-full transition-all cursor-pointer disabled:opacity-60 ${isLive
                                                    ? 'text-emerald-700 border-emerald-100 bg-emerald-50 hover:bg-emerald-100'
                                                    : 'text-slate-500 border-slate-200 bg-slate-100 hover:bg-slate-200'
                                                }`}
                                            title="Click to toggle active/paused status"
                                        >
                                            {togglingId === offer._id ? (
                                                <Loader2 size={10} className="animate-spin" />
                                            ) : (
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                                                        }`}
                                                />
                                            )}
                                            {isLive ? 'Active' : 'Paused'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-24 text-center bg-white rounded-3xl border border-slate-100 shadow-sm border-dashed">
                    <Gift size={40} className="text-slate-300 mb-3" />
                    <p className="font-bold text-slate-700">
                        {offers.length === 0 ? 'No Combo / BOGO Offers Configured' : 'No Matching Campaigns Found'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                        {offers.length === 0
                            ? 'Click "+ LAUNCH BOGO OFFER" above to promote a medicine from your inventory.'
                            : 'Try adjusting your search query or status filter.'}
                    </p>
                </div>
            )}

            {/* --- CREATE & EDIT OVERLAY MODAL --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[92vh] overflow-y-auto [&::-webkit-scrollbar]:hidden text-left my-auto">

                        {/* Modal Header */}
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-6 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center border border-[#3d3f96]/10 shrink-0">
                                    <Gift size={18} />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-slate-900 text-base sm:text-lg uppercase tracking-tight">
                                        {modalMode === 'create' ? 'Launch BOGO Combo Offer' : 'Update BOGO Campaign'}
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-0.5">
                                        {modalMode === 'create'
                                            ? 'Select an inventory medicine and configure Buy-X-Get-Y rules'
                                            : 'Modify quantities, campaign dates, status, or replace banners'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    resetForm();
                                    setIsModalOpen(false);
                                }}
                                disabled={actionLoading}
                                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Input Form */}
                        <form onSubmit={handleFormSubmit} className="space-y-5">

                            {/* Target Medicine Selector (Create Mode) / Read-Only Medicine Card (Edit Mode) */}
                            {modalMode === 'create' ? (
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Target Inventory Medicine * (1 Combo Offer per Medicine)
                                    </label>

                                    {selectedMedicine ? (
                                        <div className="p-3.5 rounded-2xl border-2 border-[#3d3f96] bg-indigo-50/50 flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 size={15} className="text-[#3d3f96] shrink-0" />
                                                    <p className="text-sm font-black text-slate-900 truncate">
                                                        {selectedMedicine.name}
                                                    </p>
                                                </div>
                                                <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                                                    {selectedMedicine.manufacturers || 'Inventory Item'} • Stock:{' '}
                                                    <span className="font-mono text-slate-700">{selectedMedicine.totalStock}</span> • Selling: ₹
                                                    <span className="font-mono text-slate-700">{selectedMedicine.vendor_price}</span>
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedMedicine(null)}
                                                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:text-rose-600 cursor-pointer shrink-0"
                                            >
                                                Change
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
                                            <div className="p-2.5 bg-white border-b border-slate-200 relative">
                                                <Search size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={medicineSearch}
                                                    onChange={(e) => setMedicineSearch(e.target.value)}
                                                    placeholder="Search inventory by medicine name, salt, manufacturer, or batch..."
                                                    className="w-full pl-8 pr-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                                                />
                                            </div>

                                            <div className="max-h-44 overflow-y-auto divide-y divide-slate-100">
                                                {inventoryLoading ? (
                                                    <div className="flex items-center justify-center py-6 gap-2 text-xs font-bold text-slate-400">
                                                        <Loader2 size={14} className="animate-spin text-[#3d3f96]" />
                                                        Searching store inventory...
                                                    </div>
                                                ) : uniqueInventoryMedicines.length > 0 ? (
                                                    uniqueInventoryMedicines.map((med) => (
                                                        <button
                                                            key={med.medicineId}
                                                            type="button"
                                                            disabled={med.hasExistingOffer}
                                                            onClick={() => setSelectedMedicine(med)}
                                                            className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition ${med.hasExistingOffer
                                                                    ? 'opacity-55 cursor-not-allowed bg-slate-100/70'
                                                                    : 'hover:bg-indigo-50/60 cursor-pointer bg-white'
                                                                }`}
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-extrabold text-slate-800 truncate">
                                                                    {med.name}
                                                                </p>
                                                                <p className="text-[10px] font-semibold text-slate-400 truncate">
                                                                    {med.salt_composition || med.manufacturers || 'Medicine'}
                                                                </p>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                {med.hasExistingOffer ? (
                                                                    <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-700 px-2 py-0.5 rounded-lg">
                                                                        Offer Exists
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                                                        <Package size={10} /> {med.totalStock} • ₹{med.vendor_price}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="py-6 text-center text-xs font-semibold text-slate-400 flex flex-col items-center gap-1">
                                                        <AlertCircle size={16} className="text-slate-300" />
                                                        No matching medicines found in your inventory.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-8 h-8 rounded-xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center shrink-0">
                                            <Pill size={15} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                                Linked Medicine (Locked)
                                            </p>
                                            <p className="text-xs sm:text-sm font-black text-slate-800 truncate">
                                                {editingMedicineInfo?.name || 'Medicine'}
                                            </p>
                                        </div>
                                    </div>
                                    {editingMedicineInfo?.best_price && (
                                        <span className="text-xs font-mono font-bold text-slate-600 flex items-center gap-0.5 shrink-0">
                                            <IndianRupee size={12} /> {editingMedicineInfo.best_price}
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Buy Qty & Get Free Qty */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Buy Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formBuyQty}
                                        onChange={(e) => setFormBuyQty(e.target.value)}
                                        placeholder="e.g. 2"
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96] font-mono"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Get Free Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formGetFreeQty}
                                        onChange={(e) => setFormGetFreeQty(e.target.value)}
                                        placeholder="e.g. 1"
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96] font-mono"
                                    />
                                </div>
                            </div>

                            {/* Campaign Display Name */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Campaign Display Name *
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => applySuggestedTitle(formBuyQty, formGetFreeQty)}
                                        className="text-[10px] font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                        <Sparkles size={11} /> Auto-fill &quot;Buy {formBuyQty || 2} Get {formGetFreeQty || 1} Free&quot;
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={formCampaignName}
                                    onChange={(e) => setFormCampaignName(e.target.value)}
                                    placeholder="e.g. Buy 2 Get 1 Free"
                                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            {/* Start Date & Expiry Date */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Start Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formStartDate}
                                        onChange={(e) => setFormStartDate(e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Expiry Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formExpiryDate}
                                        onChange={(e) => setFormExpiryDate(e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                    />
                                </div>
                            </div>

                            {/* Projected Promo Margin (Create) OR Campaign Status (Edit) */}
                            {modalMode === 'create' ? (
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Projected Promo Margin (%)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={formProjectedMargin}
                                        onChange={(e) => setFormProjectedMargin(e.target.value)}
                                        placeholder="e.g. 50"
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96] font-mono"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
                                    <div>
                                        <p className="text-xs font-extrabold text-slate-800">Campaign Visibility</p>
                                        <p className="text-[11px] font-semibold text-slate-400">
                                            Control whether customers can immediately avail this BOGO offer
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormIsActive((prev) => !prev)}
                                        className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border transition cursor-pointer ${formIsActive
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-200 text-slate-600 border-slate-300'
                                            }`}
                                    >
                                        {formIsActive ? 'Active' : 'Paused'}
                                    </button>
                                </div>
                            )}

                            {/* Promo Banner Images Upload */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                        Promo Banner Images (Max 10 files, 5 MB each)
                                    </label>
                                    {modalMode === 'edit' && existingImages.length > 0 && selectedFiles.length === 0 && (
                                        <span className="text-[10px] font-bold text-amber-600">
                                            Uploading new files replaces {existingImages.length} existing banner(s)
                                        </span>
                                    )}
                                </div>

                                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/70 hover:bg-indigo-50/30 hover:border-[#3d3f96]/50 transition cursor-pointer">
                                    <UploadCloud size={22} className="text-[#3d3f96] mb-1.5" />
                                    <span className="text-xs font-extrabold text-slate-700">
                                        Click to upload promotional images
                                    </span>
                                    <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                                        JPG, PNG, WEBP supported • Up to {MAX_FILES} images
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                </label>

                                {/* Selected New Files Preview */}
                                {selectedFiles.length > 0 && (
                                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 pt-1">
                                        {selectedFiles.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100"
                                            >
                                                <img
                                                    src={item.previewUrl}
                                                    alt={`Selected ${idx + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeSelectedFile(idx)}
                                                    className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/70 text-white hover:bg-rose-600 transition cursor-pointer"
                                                    title="Remove image"
                                                >
                                                    <X size={11} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Existing Images Preview in Edit Mode (when no new images chosen yet) */}
                                {modalMode === 'edit' && existingImages.length > 0 && selectedFiles.length === 0 && (
                                    <div className="space-y-1.5 pt-1">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Current Active Banners:
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {existingImages.map((imgPath, idx) => (
                                                <img
                                                    key={idx}
                                                    src={resolveImageUrl(imgPath)}
                                                    alt={`Existing banner ${idx + 1}`}
                                                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-50"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        resetForm();
                                        setIsModalOpen(false);
                                    }}
                                    disabled={actionLoading}
                                    className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="px-6 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/10 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-70"
                                >
                                    {actionLoading ? <Loader2 size={13} className="animate-spin" /> : null}
                                    <span>{modalMode === 'create' ? 'Deploy BOGO Offer' : 'Save Changes'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}