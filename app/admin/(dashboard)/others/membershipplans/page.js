"use client";
import React, { useState, useEffect, useMemo } from 'react';
import {
    Search,
    Crown,
    Plus,
    Pencil,
    Trash2,
    Eye,
    X,
    RefreshCw,
    Loader2,
    ToggleLeft,
    ToggleRight,
    Calendar,
    IndianRupee,
    Layers,
    Activity,
    ChevronLeft,
    ChevronRight,
    Image as ImageIcon
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Adjust relative path based on your folder depth
import AdminAPI from '../../../../services/AdminAPI';

// Modular components inside ./component/
import ManageCategories from './component/ManageCategories';
import ManageDisease from './component/ManageDisease';
import CreatePlan from './component/CreatePlan';
import ViewPlan from './component/ViewPlan';

const ITEMS_PER_PAGE = 8;

export default function SubscriptionManagementPage() {
    const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'categories' | 'diseases'

    // Shared Categories for Dropdowns across Plans & Diseases
    const [allCategories, setAllCategories] = useState([]);

    // Plans States
    const [plans, setPlans] = useState([]);
    const [plansLoading, setPlansLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [planSearch, setPlanSearch] = useState('');
    const [filterCategoryId, setFilterCategoryId] = useState('');
    const [filterIsActive, setFilterIsActive] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Modals & Signals
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [showCreatePlanModal, setShowCreatePlanModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [planToDelete, setPlanToDelete] = useState(null);

    const [categoryCreateSignal, setCategoryCreateSignal] = useState(0);
    const [diseaseCreateSignal, setDiseaseCreateSignal] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    // Image Zoom Overlay
    const [isImageZoomed, setIsImageZoomed] = useState(false);
    const [zoomedImageUrl, setZoomedImageUrl] = useState('');

    // --- Base Server URL Helper for Images ---
    const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://192.168.1.3:5002';

    const getMediaUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }
        let cleanPath = path.replace(/\\/g, '/');
        if (cleanPath.startsWith('public/')) {
            cleanPath = cleanPath.substring(7);
        }
        if (cleanPath.startsWith('/')) {
            cleanPath = cleanPath.substring(1);
        }
        return `${BASE_SERVER_URL}/${cleanPath}`;
    };

    const fetchAllCategories = async () => {
        try {
            const res = await AdminAPI.getSubscriptionCategories({ all: 'true' });
            if (res && res.success) {
                setAllCategories(res.data || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPlans = async () => {
        setPlansLoading(true);
        try {
            const params = {
                ...(filterCategoryId && { categoryId: filterCategoryId }),
                ...(filterIsActive !== '' && { isActive: filterIsActive }),
            };
            const res = await AdminAPI.adminGetAllSubscriptionPlans(params);
            if (res && res.success) {
                setPlans(res.data || []);
            } else {
                toast.error(res?.message || 'Failed to load subscription plans.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error loading subscription plans.');
        } finally {
            setPlansLoading(false);
        }
    };

    useEffect(() => {
        fetchAllCategories();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
        fetchPlans();
    }, [filterCategoryId, filterIsActive, refreshKey]);

    useEffect(() => {
        setCurrentPage(1);
    }, [planSearch]);

    const filteredPlans = useMemo(() => {
        if (!planSearch.trim()) return plans;
        const q = planSearch.trim().toLowerCase();
        return plans.filter((plan) => {
            const nameMatch = plan.name?.toLowerCase().includes(q);
            const descMatch = plan.description?.toLowerCase().includes(q);
            const catMatch =
                typeof plan.categoryId === 'object' &&
                plan.categoryId?.name?.toLowerCase().includes(q);
            return nameMatch || descMatch || catMatch;
        });
    }, [plans, planSearch]);

    const totalPages = Math.max(1, Math.ceil(filteredPlans.length / ITEMS_PER_PAGE));
    const paginatedPlans = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredPlans.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredPlans, currentPage]);

    const getTotalFreeCredits = (benefits = {}) => {
        return (
            (benefits.freeDoctorAppointmentsCount || 0) +
            (benefits.freeClinicOOPDVisitCount || 0) +
            (benefits.freeLabDeliveriesCount || 0) +
            (benefits.freePharmacyDeliveriesCount || 0) +
            (benefits.freeAmbulanceTripsCount || 0) +
            (benefits.freeDiabetecCoachCount || 0)
        );
    };

    const getDiscountSummary = (discountPercentages = {}) => {
        const activeValues = Object.values(discountPercentages || {})
            .map((v) => Number(v) || 0)
            .filter((v) => v > 0);
        return {
            count: activeValues.length,
            maxDiscount: activeValues.length > 0 ? Math.max(...activeValues) : 0,
        };
    };

    const handleTogglePlanStatus = async (plan) => {
        setActionLoading(true);
        try {
            const res = await AdminAPI.adminToggleSubscriptionPlanStatus(plan._id);
            if (res && res.success) {
                toast.success(res.message || 'Plan status updated.');
                fetchPlans();
            } else {
                toast.error(res?.message || 'Failed to update plan status.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error updating plan status.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeletePlan = async () => {
        if (!planToDelete) return;
        setActionLoading(true);
        try {
            const res = await AdminAPI.adminDeleteSubscriptionPlan(planToDelete._id);
            if (res && res.success) {
                toast.success(res.message || 'Plan deleted successfully.');
                setPlanToDelete(null);
                setSelectedPlan(null);
                fetchPlans();
            } else {
                toast.error(res?.message || 'Failed to delete plan.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error deleting plan.');
        } finally {
            setActionLoading(false);
        }
    };

    const handlePrimaryCreateClick = () => {
        if (activeTab === 'plans') {
            setEditingPlan(null);
            setShowCreatePlanModal(true);
        } else if (activeTab === 'categories') {
            setCategoryCreateSignal((s) => s + 1);
        } else if (activeTab === 'diseases') {
            setDiseaseCreateSignal((s) => s + 1);
        }
    };

    const handleRefresh = () => {
        fetchAllCategories();
        setRefreshKey((k) => k + 1);
    };

    return (
        <main className="min-h-screen py-0 px-0 sm:px-6 lg:px-0 antialiased select-none">
            <Toaster position="top-right" />

            {/* --- PAGE HEADER --- */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Crown className="text-[#3d3f96]" /> Subscription Management
                    </h1>
                    <p className="text-slate-500 font-semibold text-xs mt-1">
                        Manage subscription categories, disease conditions, and healthcare plans with free quotas or % discounts.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleRefresh}
                        disabled={plansLoading && activeTab === 'plans'}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm text-xs font-bold transition-all duration-200 disabled:opacity-50 cursor-pointer"
                    >
                        <RefreshCw
                            size={14}
                            className={plansLoading && activeTab === 'plans' ? 'animate-spin' : ''}
                        />{' '}
                        Refresh
                    </button>

                    <button
                        onClick={handlePrimaryCreateClick}
                        className="flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl shadow-sm text-xs font-bold transition-all duration-200 cursor-pointer"
                    >
                        <Plus size={15} />
                        <span>
                            {activeTab === 'plans'
                                ? 'Create Plan'
                                : activeTab === 'categories'
                                ? 'Create Category'
                                : 'Create Disease'}
                        </span>
                    </button>
                </div>
            </div>

            {/* --- NAVIGATION TABS --- */}
            <div className="bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm inline-flex flex-wrap gap-1 mb-6">
                <button
                    onClick={() => setActiveTab('plans')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        activeTab === 'plans'
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                >
                    <Crown size={14} />
                    <span>Subscription Plans</span>
                    <span
                        className={`px-2 py-0.5 rounded-md text-[10px] ${
                            activeTab === 'plans' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                        {plans.length}
                    </span>
                </button>

                <button
                    onClick={() => setActiveTab('categories')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        activeTab === 'categories'
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                >
                    <Layers size={14} />
                    <span>Categories</span>
                    <span
                        className={`px-2 py-0.5 rounded-md text-[10px] ${
                            activeTab === 'categories'
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                        {allCategories.length}
                    </span>
                </button>

                <button
                    onClick={() => setActiveTab('diseases')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        activeTab === 'diseases'
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                >
                    <Activity size={14} />
                    <span>Diseases</span>
                </button>
            </div>

            {/* --- TAB CONTENT: PLANS --- */}
            {activeTab === 'plans' && (
                <>
                    <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            <div className="md:col-span-5 relative">
                                <Search
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={16}
                                />
                                <input
                                    type="text"
                                    placeholder="Search plans by name, description, or category..."
                                    value={planSearch}
                                    onChange={(e) => setPlanSearch(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <select
                                    value={filterCategoryId}
                                    onChange={(e) => setFilterCategoryId(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                                >
                                    <option value="">All Categories</option>
                                    {allCategories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.name} {!cat.isActive ? '(Inactive)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="md:col-span-3">
                                <select
                                    value={filterIsActive}
                                    onChange={(e) => setFilterIsActive(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                                >
                                    <option value="">Status (All)</option>
                                    <option value="true">Active Only</option>
                                    <option value="false">Inactive Only</option>
                                </select>
                            </div>

                            <div className="md:col-span-1 flex items-center justify-center">
                                <button
                                    onClick={() => {
                                        setPlanSearch('');
                                        setFilterCategoryId('');
                                        setFilterIsActive('');
                                    }}
                                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    {plansLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                Loading Subscription Plans...
                            </p>
                        </div>
                    ) : paginatedPlans.length > 0 ? (
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm min-w-[1050px] table-auto align-middle">
                                    <thead>
                                        <tr className="text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100">
                                            <th className="text-center px-6 py-4 w-16">S No.</th>
                                            <th className="text-center px-6 py-4 w-24">Banner</th>
                                            <th className="text-left px-6 py-4">Plan Identity</th>
                                            <th className="text-left px-6 py-4">Category & Diseases</th>
                                            <th className="text-left px-6 py-4">Price & Validity</th>
                                            <th className="text-left px-6 py-4">Benefits & Discounts</th>
                                            <th className="text-center px-6 py-4 w-32">Active Status</th>
                                            <th className="text-center px-6 py-4 w-36">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {paginatedPlans.map((plan, index) => {
                                            const categoryName =
                                                typeof plan.categoryId === 'object'
                                                    ? plan.categoryId?.name
                                                    : allCategories.find((c) => c._id === plan.categoryId)
                                                          ?.name || 'Uncategorized';
                                            const totalCredits = getTotalFreeCredits(plan.benefits);
                                            const discountSummary = getDiscountSummary(
                                                plan.discountPercentages
                                            );
                                            const imageUrl = plan.planImage
                                                ? getMediaUrl(plan.planImage)
                                                : null;

                                            return (
                                                <tr
                                                    key={plan._id}
                                                    className="hover:bg-slate-50/40 transition-colors duration-150"
                                                >
                                                    <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">
                                                        {String(
                                                            (currentPage - 1) * ITEMS_PER_PAGE + index + 1
                                                        ).padStart(2, '0')}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {imageUrl ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setZoomedImageUrl(imageUrl);
                                                                    setIsImageZoomed(true);
                                                                }}
                                                                className="inline-flex w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden shadow-sm cursor-zoom-in"
                                                            >
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={plan.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </button>
                                                        ) : (
                                                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 text-slate-300">
                                                                <ImageIcon size={18} />
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <h3 className="font-bold text-slate-800 tracking-tight leading-tight">
                                                            {plan.name}
                                                        </h3>
                                                        <p className="text-[11px] text-slate-400 font-semibold mt-1 truncate max-w-[220px]">
                                                            {plan.description || 'No description provided'}
                                                        </p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                                            <Layers size={10} /> {categoryName}
                                                        </span>
                                                        {Array.isArray(plan.diseaseIds) &&
                                                            plan.diseaseIds.length > 0 && (
                                                                <div className="flex flex-wrap gap-1 mt-1.5">
                                                                    {plan.diseaseIds.map((d, i) => (
                                                                        <span
                                                                            key={d?._id || i}
                                                                            className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                                                                        >
                                                                            {typeof d === 'object'
                                                                                ? d.name
                                                                                : d}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                    </td>
                                                    <td className="px-6 py-4 space-y-1">
                                                        <div className="flex items-center gap-1 text-sm font-black text-slate-800">
                                                            <IndianRupee
                                                                size={13}
                                                                className="text-[#3d3f96]"
                                                            />
                                                            <span>
                                                                {Number(plan.price || 0).toLocaleString(
                                                                    'en-IN'
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-bold">
                                                            <Calendar size={11} />
                                                            <span>{plan.validityInDays} Days Validity</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-1">
                                                                <span
                                                                    className={`inline-flex items-center text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                                                        plan.benefits?.unlimitedCodAccess
                                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                            : 'bg-slate-50 text-slate-500 border-slate-200'
                                                                    }`}
                                                                >
                                                                    {plan.benefits?.unlimitedCodAccess
                                                                        ? 'Unlimited COD'
                                                                        : 'Standard COD'}
                                                                </span>

                                                                {discountSummary.count > 0 ? (
                                                                    <span className="inline-flex items-center text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                                                        Up to {discountSummary.maxDiscount}% Off
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">
                                                                        {totalCredits} Free Quotas
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <span className="text-[11px] font-bold text-slate-500">
                                                                {discountSummary.count > 0
                                                                    ? `${discountSummary.count} Service Discounts`
                                                                    : `${totalCredits} Free Credits`}{' '}
                                                                • {plan.features?.length || 0} Features
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => handleTogglePlanStatus(plan)}
                                                                disabled={actionLoading}
                                                                className="focus:outline-none cursor-pointer disabled:opacity-50"
                                                            >
                                                                {plan.isActive ? (
                                                                    <ToggleRight
                                                                        className="text-[#3d3f96]"
                                                                        size={28}
                                                                    />
                                                                ) : (
                                                                    <ToggleLeft
                                                                        className="text-slate-300"
                                                                        size={28}
                                                                    />
                                                                )}
                                                            </button>
                                                            <span
                                                                className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                                                    plan.isActive
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : 'bg-slate-100 text-slate-400'
                                                                }`}
                                                            >
                                                                {plan.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="inline-flex items-center justify-center gap-1.5">
                                                            <button
                                                                onClick={() => setSelectedPlan(plan)}
                                                                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 transition-all cursor-pointer"
                                                                title="Inspect Plan"
                                                            >
                                                                <Eye size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingPlan(plan);
                                                                    setShowCreatePlanModal(true);
                                                                }}
                                                                className="p-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-100 transition-all cursor-pointer"
                                                                title="Edit Plan"
                                                            >
                                                                <Pencil size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => setPlanToDelete(plan)}
                                                                className="p-2 rounded-xl bg-red-50/70 hover:bg-red-100 text-red-600 border border-red-100 transition-all cursor-pointer"
                                                                title="Delete Plan"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="py-24 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Crown size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-500 font-bold px-4">
                                No subscription plans matched your filter requirements.
                            </p>
                            <button
                                onClick={() => {
                                    setEditingPlan(null);
                                    setShowCreatePlanModal(true);
                                }}
                                className="mt-4 inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                                <Plus size={14} /> Create First Subscription Plan
                            </button>
                        </div>
                    )}

                    {totalPages > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-4">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="text-xs font-bold text-slate-500">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* --- TAB CONTENT: CATEGORIES --- */}
            {activeTab === 'categories' && (
                <ManageCategories
                    key={`cat-${refreshKey}`}
                    openCreateSignal={categoryCreateSignal}
                    onCategoriesChanged={() => {
                        fetchAllCategories();
                        fetchPlans();
                    }}
                />
            )}

            {/* --- TAB CONTENT: DISEASES --- */}
            {activeTab === 'diseases' && (
                <ManageDisease
                    key={`dis-${refreshKey}`}
                    allCategories={allCategories}
                    openCreateSignal={diseaseCreateSignal}
                    onDiseasesChanged={() => {
                        fetchPlans();
                    }}
                />
            )}

            {/* --- CREATE / EDIT PLAN MODAL --- */}
            <CreatePlan
                isOpen={showCreatePlanModal}
                onClose={() => {
                    setShowCreatePlanModal(false);
                    setEditingPlan(null);
                }}
                editingPlan={editingPlan}
                allCategories={allCategories}
                getMediaUrl={getMediaUrl}
                onSuccess={fetchPlans}
            />

            {/* --- VIEW PLAN INSPECTION MODAL --- */}
            <ViewPlan
                plan={selectedPlan}
                allCategories={allCategories}
                getMediaUrl={getMediaUrl}
                onZoomImage={(url) => {
                    setZoomedImageUrl(url);
                    setIsImageZoomed(true);
                }}
                onClose={() => setSelectedPlan(null)}
                onEdit={(plan) => {
                    setSelectedPlan(null);
                    setEditingPlan(plan);
                    setShowCreatePlanModal(true);
                }}
                onDelete={(plan) => setPlanToDelete(plan)}
            />

            {/* --- PLAN DELETE CONFIRMATION MODAL --- */}
            {planToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setPlanToDelete(null)}
                    />
                    <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 text-center">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 mx-auto bg-red-50 text-[#EB333C]">
                            <Trash2 size={24} />
                        </div>
                        <h3 className="text-base font-black text-slate-900">Delete Subscription Plan?</h3>
                        <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                            Are you sure you want to permanently delete{' '}
                            <span className="font-bold text-slate-700">&quot;{planToDelete.name}&quot;</span>?
                            This action cannot be undone.
                        </p>
                        <div className="grid grid-cols-2 gap-3 w-full mt-6">
                            <button
                                type="button"
                                onClick={() => setPlanToDelete(null)}
                                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeletePlan}
                                disabled={actionLoading}
                                className="py-3 bg-[#EB333C] hover:bg-red-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                {actionLoading ? (
                                    <Loader2 size={12} className="animate-spin" />
                                ) : (
                                    <span>Confirm Delete</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- FULL-SCREEN IMAGE ZOOM OVERLAY --- */}
            {isImageZoomed && (
                <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm">
                    <button
                        type="button"
                        onClick={() => setIsImageZoomed(false)}
                        className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer"
                    >
                        <X size={24} />
                    </button>
                    <img
                        src={zoomedImageUrl}
                        alt="Zoomed plan banner"
                        className="max-w-full max-h-[90vh] object-contain rounded-lg"
                    />
                </div>
            )}
        </main>
    );
}