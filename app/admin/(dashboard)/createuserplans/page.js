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
    CheckCircle2,
    AlertCircle,
    Tag,
    Calendar,
    IndianRupee,
    Check,
    ShieldCheck,
    Stethoscope,
    HeartPulse,
    FlaskConical,
    Pill,
    Truck,
    FileText,
    Layers,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Adjust relative path based on your folder depth
import AdminAPI from '../../../../services/AdminAPI';

const DEFAULT_BENEFITS = {
    unlimitedCodAccess: true,
    freeDoctorAppointmentsCount: 0,
    freeNurseVisitsCount: 0,
    freeLabDeliveriesCount: 0,
    freeNurseDeliveriesCount: 0,
    freePharmacyDeliveriesCount: 0,
    freeAmbulanceTripsCount: 0,
};

const INITIAL_FORM_STATE = {
    categoryId: '',
    diseaseIds: [],
    name: '',
    validityInDays: 30,
    price: '',
    description: '',
    termsAndConditions: '',
    features: [],
    isActive: true,
    benefits: { ...DEFAULT_BENEFITS },
};

export default function SubscriptionManagementPage() {
    // --- Core States ---
    const [plans, setPlans] = useState([]);
    const [categories, setCategories] = useState([]);
    const [diseases, setDiseases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // --- Filtering & Pagination States ---
    const [search, setSearch] = useState('');
    const [filterCategoryId, setFilterCategoryId] = useState('');
    const [filterIsActive, setFilterIsActive] = useState(''); // '', 'true', 'false'
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 8;

    // --- Modal States ---
    const [selectedPlan, setSelectedPlan] = useState(null); // For Inspection Modal
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingPlanId, setEditingPlanId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [planToDelete, setPlanToDelete] = useState(null);

    // --- Create / Edit Form States ---
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [featureInput, setFeatureInput] = useState('');
    const [manualCategoryMode, setManualCategoryMode] = useState(false);
    const [manualDiseaseSpecific, setManualDiseaseSpecific] = useState(false);
    const [manualDiseaseInput, setManualDiseaseInput] = useState('');

    // --- Fetch Categories & Diseases (Optional API Hook + Fallback from Plans) ---
    const fetchCategoriesAndDiseases = async () => {
        try {
            // TODO: Replace/connect with your actual AdminAPI category & disease list functions if named differently
            const categoryFn =
                AdminAPI.adminGetSubscriptionCategories ||
                AdminAPI.getSubscriptionCategories ||
                AdminAPI.adminGetAllCategories;

            const diseaseFn =
                AdminAPI.adminGetSubscriptionDiseases ||
                AdminAPI.getSubscriptionDiseases ||
                AdminAPI.adminGetAllDiseases;

            if (typeof categoryFn === 'function') {
                const catRes = await categoryFn();
                if (catRes?.success && Array.isArray(catRes.data)) {
                    setCategories(catRes.data);
                }
            }

            if (typeof diseaseFn === 'function') {
                const disRes = await diseaseFn();
                if (disRes?.success && Array.isArray(disRes.data)) {
                    setDiseases(disRes.data);
                }
            }
        } catch (err) {
            console.warn('Category/Disease fetch skipped or failed:', err);
        }
    };

    // --- Fetch Subscription Plans ---
    const fetchPlans = async () => {
        setLoading(true);
        try {
            const params = {
                ...(filterCategoryId && { categoryId: filterCategoryId }),
                ...(filterIsActive !== '' && { isActive: filterIsActive === 'true' }),
            };

            const response = await AdminAPI.adminGetAllSubscriptionPlans(params);
            if (response && response.success) {
                const fetchedPlans = response.data || [];
                setPlans(fetchedPlans);

                // Merge any categories/diseases present in populated plans if not already loaded
                setCategories((prev) => {
                    const map = new Map(prev.map((c) => [c._id, c]));
                    fetchedPlans.forEach((p) => {
                        if (p.categoryId && typeof p.categoryId === 'object' && p.categoryId._id) {
                            map.set(p.categoryId._id, p.categoryId);
                        }
                    });
                    return Array.from(map.values());
                });

                setDiseases((prev) => {
                    const map = new Map(prev.map((d) => [d._id, d]));
                    fetchedPlans.forEach((p) => {
                        if (Array.isArray(p.diseaseIds)) {
                            p.diseaseIds.forEach((d) => {
                                if (d && typeof d === 'object' && d._id) {
                                    map.set(d._id, d);
                                }
                            });
                        }
                    });
                    return Array.from(map.values());
                });
            } else {
                toast.error(response?.message || 'Failed to load subscription plans.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error fetching subscription plans.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategoriesAndDiseases();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterCategoryId, filterIsActive]);

    useEffect(() => {
        fetchPlans();
    }, [filterCategoryId, filterIsActive]);

    // --- Client-Side Search & Pagination ---
    const filteredPlans = useMemo(() => {
        if (!search.trim()) return plans;
        const q = search.trim().toLowerCase();
        return plans.filter((plan) => {
            const nameMatch = plan.name?.toLowerCase().includes(q);
            const descMatch = plan.description?.toLowerCase().includes(q);
            const catMatch =
                typeof plan.categoryId === 'object' &&
                plan.categoryId?.name?.toLowerCase().includes(q);
            return nameMatch || descMatch || catMatch;
        });
    }, [plans, search]);

    const totalPages = Math.max(1, Math.ceil(filteredPlans.length / ITEMS_PER_PAGE));
    const paginatedPlans = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredPlans.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredPlans, currentPage]);

    // --- Selected Category Object ---
    const selectedCategoryObj = useMemo(() => {
        return categories.find((c) => c._id === formData.categoryId) || null;
    }, [categories, formData.categoryId]);

    const showDiseaseSection =
        (selectedCategoryObj && selectedCategoryObj.isDiseaseSpecific) ||
        (manualCategoryMode && manualDiseaseSpecific);

    // --- Handlers ---
    const handleResetFilters = () => {
        setSearch('');
        setFilterCategoryId('');
        setFilterIsActive('');
        setCurrentPage(1);
    };

    const openCreateModal = () => {
        setEditingPlanId(null);
        setFormData({
            ...INITIAL_FORM_STATE,
            benefits: { ...DEFAULT_BENEFITS },
            features: [],
            diseaseIds: [],
        });
        setFeatureInput('');
        setManualCategoryMode(categories.length === 0);
        setManualDiseaseSpecific(false);
        setManualDiseaseInput('');
        setShowFormModal(true);
    };

    const openEditModal = (plan) => {
        const catId =
            typeof plan.categoryId === 'object' ? plan.categoryId?._id || '' : plan.categoryId || '';
        const catIsDiseaseSpecific =
            typeof plan.categoryId === 'object' ? !!plan.categoryId?.isDiseaseSpecific : false;
        const normalizedDiseaseIds = Array.isArray(plan.diseaseIds)
            ? plan.diseaseIds.map((d) => (typeof d === 'object' ? d._id : d)).filter(Boolean)
            : [];

        setEditingPlanId(plan._id);
        setFormData({
            categoryId: catId,
            diseaseIds: normalizedDiseaseIds,
            name: plan.name || '',
            validityInDays: plan.validityInDays ?? 30,
            price: plan.price ?? 0,
            description: plan.description || '',
            termsAndConditions: plan.termsAndConditions || '',
            features: Array.isArray(plan.features) ? [...plan.features] : [],
            isActive: plan.isActive !== undefined ? plan.isActive : true,
            benefits: {
                ...DEFAULT_BENEFITS,
                ...(plan.benefits || {}),
            },
        });
        setFeatureInput('');
        setManualCategoryMode(categories.length === 0 && !catId);
        setManualDiseaseSpecific(catIsDiseaseSpecific || normalizedDiseaseIds.length > 0);
        setManualDiseaseInput('');
        setSelectedPlan(null);
        setShowFormModal(true);
    };

    const handleAddFeature = () => {
        const raw = featureInput.trim();
        if (!raw) return;

        // Support comma-separated entry or single feature
        const entries = raw
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);

        setFormData((prev) => ({
            ...prev,
            features: Array.from(new Set([...prev.features, ...entries])),
        }));
        setFeatureInput('');
    };

    const handleRemoveFeature = (indexToRemove) => {
        setFormData((prev) => ({
            ...prev,
            features: prev.features.filter((_, idx) => idx !== indexToRemove),
        }));
    };

    const handleToggleDiseaseId = (diseaseId) => {
        setFormData((prev) => {
            const exists = prev.diseaseIds.includes(diseaseId);
            return {
                ...prev,
                diseaseIds: exists
                    ? prev.diseaseIds.filter((id) => id !== diseaseId)
                    : [...prev.diseaseIds, diseaseId],
            };
        });
    };

    const handleAddManualDiseaseId = () => {
        const trimmed = manualDiseaseInput.trim();
        if (!trimmed) return;
        if (!formData.diseaseIds.includes(trimmed)) {
            setFormData((prev) => ({
                ...prev,
                diseaseIds: [...prev.diseaseIds, trimmed],
            }));
        }
        setManualDiseaseInput('');
    };

    const handleBenefitChange = (key, value) => {
        setFormData((prev) => ({
            ...prev,
            benefits: {
                ...prev.benefits,
                [key]: key === 'unlimitedCodAccess' ? Boolean(value) : Math.max(0, Number(value) || 0),
            },
        }));
    };

    // --- Submit Create / Update ---
    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.categoryId.trim()) {
            toast.error('Please select or enter a Subscription Category ID.');
            return;
        }
        if (!formData.name.trim()) {
            toast.error('Plan name is required.');
            return;
        }
        if (!formData.validityInDays || Number(formData.validityInDays) <= 0) {
            toast.error('Validity in days must be greater than 0.');
            return;
        }
        if (formData.price === '' || Number(formData.price) < 0) {
            toast.error('Please enter a valid price (₹ >= 0).');
            return;
        }

        // Capture any unsaved text sitting in featureInput
        let finalFeatures = [...formData.features];
        if (featureInput.trim()) {
            const extra = featureInput
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            finalFeatures = Array.from(new Set([...finalFeatures, ...extra]));
        }

        const payload = {
            categoryId: formData.categoryId.trim(),
            name: formData.name.trim(),
            validityInDays: Number(formData.validityInDays),
            price: Number(formData.price),
            description: formData.description.trim(),
            termsAndConditions: formData.termsAndConditions.trim(),
            features: finalFeatures,
            isActive: Boolean(formData.isActive),
            benefits: {
                unlimitedCodAccess: Boolean(formData.benefits.unlimitedCodAccess),
                freeDoctorAppointmentsCount: Number(formData.benefits.freeDoctorAppointmentsCount) || 0,
                freeNurseVisitsCount: Number(formData.benefits.freeNurseVisitsCount) || 0,
                freeLabDeliveriesCount: Number(formData.benefits.freeLabDeliveriesCount) || 0,
                freeNurseDeliveriesCount: Number(formData.benefits.freeNurseDeliveriesCount) || 0,
                freePharmacyDeliveriesCount: Number(formData.benefits.freePharmacyDeliveriesCount) || 0,
                freeAmbulanceTripsCount: Number(formData.benefits.freeAmbulanceTripsCount) || 0,
            },
        };

        if (showDiseaseSection) {
            payload.diseaseIds = formData.diseaseIds;
        }

        setActionLoading(true);
        try {
            let response;
            if (editingPlanId) {
                response = await AdminAPI.adminUpdateSubscriptionPlan(editingPlanId, payload);
            } else {
                response = await AdminAPI.adminCreateSubscriptionPlan(payload);
            }

            if (response && response.success) {
                toast.success(
                    response.message ||
                        (editingPlanId
                            ? 'Subscription plan updated successfully.'
                            : 'Subscription plan created successfully.')
                );
                setShowFormModal(false);
                setEditingPlanId(null);
                setFeatureInput('');
                fetchPlans();
            } else {
                toast.error(response?.message || 'Failed to save subscription plan.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error saving subscription plan.');
        } finally {
            setActionLoading(false);
        }
    };

    // --- Toggle Active / Inactive ---
    const handleToggleActive = async (plan) => {
        setActionLoading(true);
        try {
            const response = await AdminAPI.adminToggleSubscriptionPlanStatus(plan._id);
            if (response && response.success) {
                toast.success(response.message || 'Plan status updated.');
                fetchPlans();
            } else {
                toast.error(response?.message || 'Failed to update plan status.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error updating plan status.');
        } finally {
            setActionLoading(false);
        }
    };

    // --- Delete Plan ---
    const handleConfirmDelete = async () => {
        if (!planToDelete) return;
        setActionLoading(true);
        try {
            const response = await AdminAPI.adminDeleteSubscriptionPlan(planToDelete._id);
            if (response && response.success) {
                toast.success(response.message || 'Plan deleted successfully.');
                setShowDeleteModal(false);
                setPlanToDelete(null);
                setSelectedPlan(null);
                fetchPlans();
            } else {
                toast.error(response?.message || 'Failed to delete plan.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error deleting subscription plan.');
        } finally {
            setActionLoading(false);
        }
    };

    // Helper for benefit count badges in table
    const getTotalFreeCredits = (benefits = {}) => {
        return (
            (benefits.freeDoctorAppointmentsCount || 0) +
            (benefits.freeNurseVisitsCount || 0) +
            (benefits.freeLabDeliveriesCount || 0) +
            (benefits.freeNurseDeliveriesCount || 0) +
            (benefits.freePharmacyDeliveriesCount || 0) +
            (benefits.freeAmbulanceTripsCount || 0)
        );
    };

    return (
        <main className="min-h-screen py-0 px-0 sm:px-6 lg:px-0 antialiased select-none">
            <Toaster position="top-right" />

            {/* --- PAGE HEADER --- */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Crown className="text-[#3d3f96]" /> Subscription Management
                    </h1>
                    <p className="text-slate-500 font-semibold text-xs mt-1">
                        Create healthcare subscription plans, configure service benefits, and manage active pricing tiers.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchPlans}
                        disabled={loading}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm text-xs font-bold transition-all duration-200 disabled:opacity-50 cursor-pointer"
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh List
                    </button>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl shadow-sm text-xs font-bold transition-all duration-200 cursor-pointer"
                    >
                        <Plus size={15} /> Create Plan
                    </button>
                </div>
            </div>

            {/* --- FILTER & SEARCH BAR --- */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Search Box */}
                    <div className="md:col-span-5 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by plan name, description, or category..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="md:col-span-3">
                        <select
                            value={filterCategoryId}
                            onChange={(e) => setFilterCategoryId(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat._id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Active Status Filter */}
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

                    {/* Reset Action */}
                    <div className="md:col-span-1 flex items-center justify-center">
                        <button
                            onClick={handleResetFilters}
                            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all text-center cursor-pointer"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* --- DATA TABLE --- */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Loading Subscription Plans...
                    </p>
                </div>
            ) : paginatedPlans.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-[1000px] table-auto align-middle">
                            <thead>
                                <tr className="text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100">
                                    <th className="text-center px-6 py-4 w-16">S No.</th>
                                    <th className="text-left px-6 py-4">Plan Identity</th>
                                    <th className="text-left px-6 py-4">Category & Diseases</th>
                                    <th className="text-left px-6 py-4">Price & Validity</th>
                                    <th className="text-left px-6 py-4">Included Benefits</th>
                                    <th className="text-center px-6 py-4 w-32">Active Status</th>
                                    <th className="text-center px-6 py-4 w-36">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {paginatedPlans.map((plan, index) => {
                                    const categoryName =
                                        typeof plan.categoryId === 'object'
                                            ? plan.categoryId?.name
                                            : plan.categoryId || 'Uncategorized';
                                    const isDiseaseSpecific =
                                        typeof plan.categoryId === 'object' &&
                                        plan.categoryId?.isDiseaseSpecific;
                                    const totalCredits = getTotalFreeCredits(plan.benefits);

                                    return (
                                        <tr
                                            key={plan._id}
                                            className="hover:bg-slate-50/40 transition-colors duration-150"
                                        >
                                            {/* Serial Number */}
                                            <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">
                                                {String(
                                                    (currentPage - 1) * ITEMS_PER_PAGE + index + 1
                                                ).padStart(2, '0')}
                                            </td>

                                            {/* Plan Identity */}
                                            <td className="px-6 py-4">
                                                <h3 className="font-bold text-slate-800 tracking-tight leading-tight">
                                                    {plan.name}
                                                </h3>
                                                <p className="text-[11px] text-slate-400 font-semibold mt-1 truncate max-w-[240px]">
                                                    {plan.description || 'No description provided'}
                                                </p>
                                            </td>

                                            {/* Category & Diseases */}
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                                        <Layers size={10} /> {categoryName}
                                                    </span>
                                                    {isDiseaseSpecific && (
                                                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-100">
                                                            Disease Specific
                                                        </span>
                                                    )}
                                                </div>
                                                {Array.isArray(plan.diseaseIds) &&
                                                    plan.diseaseIds.length > 0 && (
                                                        <div className="flex flex-wrap gap-1 mt-1.5">
                                                            {plan.diseaseIds.map((d, i) => (
                                                                <span
                                                                    key={d?._id || i}
                                                                    className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                                                                >
                                                                    {typeof d === 'object' ? d.name : d}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                            </td>

                                            {/* Price & Validity */}
                                            <td className="px-6 py-4 space-y-1">
                                                <div className="flex items-center gap-1 text-sm font-black text-slate-800">
                                                    <IndianRupee size={13} className="text-[#3d3f96]" />
                                                    <span>{Number(plan.price || 0).toLocaleString('en-IN')}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-bold">
                                                    <Calendar size={11} />
                                                    <span>{plan.validityInDays} Days Validity</span>
                                                </div>
                                            </td>

                                            {/* Included Benefits Summary */}
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span
                                                        className={`inline-flex w-fit items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                                            plan.benefits?.unlimitedCodAccess
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                                : 'bg-slate-50 text-slate-500 border-slate-200'
                                                        }`}
                                                    >
                                                        {plan.benefits?.unlimitedCodAccess
                                                            ? 'Unlimited COD'
                                                            : 'Standard COD'}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-slate-500">
                                                        {totalCredits} Free Service Credits •{' '}
                                                        {plan.features?.length || 0} Features
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Active/Inactive Toggle */}
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleToggleActive(plan)}
                                                        disabled={actionLoading}
                                                        className="focus:outline-none transition-colors duration-200 cursor-pointer disabled:opacity-50"
                                                        title={plan.isActive ? 'Set Inactive' : 'Set Active'}
                                                    >
                                                        {plan.isActive ? (
                                                            <ToggleRight className="text-[#3d3f96]" size={28} />
                                                        ) : (
                                                            <ToggleLeft className="text-slate-300" size={28} />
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

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-center">
                                                <div className="inline-flex items-center justify-center gap-1.5">
                                                    <button
                                                        onClick={() => setSelectedPlan(plan)}
                                                        className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 transition-all cursor-pointer"
                                                        title="Inspect Plan Details"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => openEditModal(plan)}
                                                        className="p-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-100 transition-all cursor-pointer"
                                                        title="Edit Plan"
                                                    >
                                                        <Pencil size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setPlanToDelete(plan);
                                                            setShowDeleteModal(true);
                                                        }}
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
                        onClick={openCreateModal}
                        className="mt-4 inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        <Plus size={14} /> Create First Subscription Plan
                    </button>
                </div>
            )}

            {/* --- PAGINATION WRAPPER --- */}
            {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                        disabled={currentPage === 1 || loading}
                        className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="text-xs font-bold text-slate-500">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                        disabled={currentPage === totalPages || loading}
                        className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {/* --- INSPECTION MODAL --- */}
            {selectedPlan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setSelectedPlan(null)}
                    />

                    <div className="bg-white rounded-[2.5rem] max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        <button
                            onClick={() => setSelectedPlan(null)}
                            className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <h2 className="text-xl font-black text-slate-800 tracking-tight mb-6 flex items-center gap-2">
                            <Crown className="text-[#3d3f96]" size={20} /> Subscription Plan Details
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Column 1: Core Identity */}
                            <div className="md:col-span-1 space-y-4 border-r border-slate-100 pr-0 md:pr-6">
                                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                                    <p className="text-[10px] font-black uppercase text-indigo-400">
                                        Plan Price
                                    </p>
                                    <p className="text-2xl font-black text-[#3d3f96] mt-0.5 flex items-center gap-0.5">
                                        <IndianRupee size={20} />
                                        {Number(selectedPlan.price || 0).toLocaleString('en-IN')}
                                    </p>
                                    <p className="text-xs font-bold text-slate-500 mt-1">
                                        Valid for {selectedPlan.validityInDays} Days
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">
                                        Plan Name
                                    </p>
                                    <p className="text-sm font-black text-slate-800 mt-0.5">
                                        {selectedPlan.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">
                                        Category
                                    </p>
                                    <p className="text-xs font-bold text-slate-700 mt-0.5">
                                        {typeof selectedPlan.categoryId === 'object'
                                            ? selectedPlan.categoryId?.name
                                            : selectedPlan.categoryId || 'N/A'}
                                    </p>
                                </div>

                                {Array.isArray(selectedPlan.diseaseIds) &&
                                    selectedPlan.diseaseIds.length > 0 && (
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-slate-400">
                                                Covered Diseases
                                            </p>
                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                {selectedPlan.diseaseIds.map((d, idx) => (
                                                    <span
                                                        key={d?._id || idx}
                                                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-100"
                                                    >
                                                        {typeof d === 'object' ? d.name : d}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">
                                        Visibility Status
                                    </p>
                                    <span
                                        className={`inline-block mt-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                                            selectedPlan.isActive
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                : 'bg-slate-50 text-slate-500 border-slate-200'
                                        }`}
                                    >
                                        {selectedPlan.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>

                            {/* Column 2: Description, Features & T&C */}
                            <div className="md:col-span-1 space-y-4 border-r border-slate-100 pr-0 md:pr-6">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">
                                        Description
                                    </p>
                                    <p className="text-xs font-semibold text-slate-600 mt-1 leading-relaxed">
                                        {selectedPlan.description || 'No description added.'}
                                    </p>
                                </div>

                                <div className="pt-2 border-t border-slate-50">
                                    <p className="text-[10px] font-black uppercase text-slate-400 mb-2">
                                        Highlighted Features ({selectedPlan.features?.length || 0})
                                    </p>
                                    {selectedPlan.features?.length > 0 ? (
                                        <ul className="space-y-1.5">
                                            {selectedPlan.features.map((feat, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2 text-xs font-bold text-slate-700"
                                                >
                                                    <Check
                                                        size={14}
                                                        className="text-emerald-500 shrink-0 mt-0.5"
                                                    />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-xs font-semibold text-slate-400">
                                            No features listed.
                                        </p>
                                    )}
                                </div>

                                <div className="pt-2 border-t border-slate-50">
                                    <p className="text-[10px] font-black uppercase text-slate-400">
                                        Terms & Conditions
                                    </p>
                                    <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">
                                        {selectedPlan.termsAndConditions || 'Standard platform terms apply.'}
                                    </p>
                                </div>
                            </div>

                            {/* Column 3: Benefits Breakdown */}
                            <div className="md:col-span-1 space-y-4">
                                <div className="bg-slate-50 border border-slate-100/80 p-4 rounded-2xl">
                                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                                        <ShieldCheck size={13} className="text-[#3d3f96]" /> Plan Benefits
                                    </h4>
                                    <div className="space-y-2.5 text-xs">
                                        <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                                            <span className="text-slate-500 font-semibold">
                                                Unlimited COD Access
                                            </span>
                                            <span
                                                className={`font-black ${
                                                    selectedPlan.benefits?.unlimitedCodAccess
                                                        ? 'text-emerald-600'
                                                        : 'text-slate-400'
                                                }`}
                                            >
                                                {selectedPlan.benefits?.unlimitedCodAccess ? 'Yes' : 'No'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <Stethoscope size={12} className="text-[#3d3f96]" /> Doctor
                                                Appointments
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freeDoctorAppointmentsCount ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <HeartPulse size={12} className="text-rose-500" /> Nurse
                                                Visits
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freeNurseVisitsCount ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <FlaskConical size={12} className="text-amber-600" /> Lab
                                                Deliveries
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freeLabDeliveriesCount ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <Truck size={12} className="text-indigo-500" /> Nurse
                                                Deliveries
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freeNurseDeliveriesCount ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <Pill size={12} className="text-emerald-600" /> Pharmacy
                                                Deliveries
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freePharmacyDeliveriesCount ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                                <AlertCircle size={12} className="text-red-500" /> Ambulance
                                                Trips
                                            </span>
                                            <span className="font-black text-slate-800">
                                                {selectedPlan.benefits?.freeAmbulanceTripsCount ?? 0}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setPlanToDelete(selectedPlan);
                                    setShowDeleteModal(true);
                                }}
                                className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                                Delete Plan
                            </button>
                            <button
                                onClick={() => openEditModal(selectedPlan)}
                                className="px-5 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                                Edit Plan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- CREATE / EDIT SUBSCRIPTION PLAN MODAL --- */}
            {showFormModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setShowFormModal(false)}
                    />

                    <form
                        onSubmit={handleFormSubmit}
                        className="bg-white rounded-[2.5rem] max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    >
                        <button
                            type="button"
                            onClick={() => setShowFormModal(false)}
                            className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <h2 className="text-xl font-black text-slate-800 tracking-tight mb-1 flex items-center gap-2">
                            <Crown className="text-[#3d3f96]" size={20} />
                            {editingPlanId ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
                        </h2>
                        <p className="text-xs font-semibold text-slate-400 mb-6">
                            Configure plan pricing, validity duration, disease scope, and free service quotas.
                        </p>

                        <div className="space-y-6">
                            {/* SECTION 1: CORE PLAN INFO */}
                            <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-4">
                                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <Tag size={13} className="text-[#3d3f96]" /> Basic Plan Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Plan Name */}
                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Plan Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Chronic Diabetes & Cardiac Shield"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, name: e.target.value }))
                                            }
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] transition-all"
                                        />
                                    </div>

                                    {/* Category Selection / Manual ID */}
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                                Subscription Category <span className="text-red-500">*</span>
                                            </label>
                                            {categories.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setManualCategoryMode((v) => !v)}
                                                    className="text-[10px] font-bold text-[#3d3f96] hover:underline cursor-pointer"
                                                >
                                                    {manualCategoryMode ? 'Choose from list' : 'Enter ID manually'}
                                                </button>
                                            )}
                                        </div>

                                        {!manualCategoryMode && categories.length > 0 ? (
                                            <select
                                                required
                                                value={formData.categoryId}
                                                onChange={(e) => {
                                                    const newCatId = e.target.value;
                                                    const cat = categories.find((c) => c._id === newCatId);
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        categoryId: newCatId,
                                                        diseaseIds: cat?.isDiseaseSpecific ? prev.diseaseIds : [],
                                                    }));
                                                }}
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] transition-all cursor-pointer"
                                            >
                                                <option value="">-- Select Category --</option>
                                                {categories.map((cat) => (
                                                    <option key={cat._id} value={cat._id}>
                                                        {cat.name}{' '}
                                                        {cat.isDiseaseSpecific ? '(Disease Specific)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <div className="space-y-2">
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Paste Category MongoDB ObjectId (e.g. 67a1b2c3...)"
                                                    value={formData.categoryId}
                                                    onChange={(e) =>
                                                        setFormData((prev) => ({
                                                            ...prev,
                                                            categoryId: e.target.value,
                                                        }))
                                                    }
                                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] transition-all"
                                                />
                                                <label className="inline-flex items-center gap-2 text-[11px] font-bold text-slate-600 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={manualDiseaseSpecific}
                                                        onChange={(e) =>
                                                            setManualDiseaseSpecific(e.target.checked)
                                                        }
                                                        className="rounded border-slate-300 text-[#3d3f96] focus:ring-[#3d3f96]"
                                                    />
                                                    Category is Disease-Specific (enable Disease IDs)
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    {/* Price & Validity */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                                Price (₹) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                required
                                                placeholder="1499"
                                                value={formData.price}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        price: e.target.value,
                                                    }))
                                                }
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                                Validity (Days) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                required
                                                placeholder="90"
                                                value={formData.validityInDays}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        validityInDays: e.target.value,
                                                    }))
                                                }
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Disease IDs (Shown when Category is Disease-Specific) */}
                                {showDiseaseSection && (
                                    <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                                            Select Covered Diseases (Optional)
                                        </label>

                                        {diseases.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {diseases.map((disease) => {
                                                    const selected = formData.diseaseIds.includes(disease._id);
                                                    return (
                                                        <button
                                                            key={disease._id}
                                                            type="button"
                                                            onClick={() => handleToggleDiseaseId(disease._id)}
                                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                                selected
                                                                    ? 'bg-[#3d3f96] text-white border-[#3d3f96]'
                                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                            }`}
                                                        >
                                                            {disease.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="Add Disease ObjectId manually..."
                                                value={manualDiseaseInput}
                                                onChange={(e) => setManualDiseaseInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleAddManualDiseaseId();
                                                    }
                                                }}
                                                className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleAddManualDiseaseId}
                                                className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                            >
                                                Add ID
                                            </button>
                                        </div>

                                        {formData.diseaseIds.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {formData.diseaseIds.map((id) => {
                                                    const matched = diseases.find((d) => d._id === id);
                                                    return (
                                                        <span
                                                            key={id}
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-lg text-[11px] font-bold"
                                                        >
                                                            {matched ? matched.name : id}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleToggleDiseaseId(id)}
                                                                className="hover:text-rose-900 cursor-pointer"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Active Status Toggle */}
                                <div className="flex items-center justify-between pt-2">
                                    <div>
                                        <p className="text-xs font-bold text-slate-700">Plan Active Status</p>
                                        <p className="text-[11px] font-semibold text-slate-400">
                                            Active plans are immediately visible for users to purchase.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
                                        }
                                        className="cursor-pointer focus:outline-none"
                                    >
                                        {formData.isActive ? (
                                            <ToggleRight className="text-[#3d3f96]" size={32} />
                                        ) : (
                                            <ToggleLeft className="text-slate-300" size={32} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* SECTION 2: SERVICE BENEFITS */}
                            <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                        <ShieldCheck size={14} className="text-[#3d3f96]" /> Subscription
                                        Benefits & Free Quotas
                                    </h3>

                                    <label className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.benefits.unlimitedCodAccess}
                                            onChange={(e) =>
                                                handleBenefitChange('unlimitedCodAccess', e.target.checked)
                                            }
                                            className="rounded border-slate-300 text-[#3d3f96] focus:ring-[#3d3f96]"
                                        />
                                        <span className="text-xs font-bold text-slate-700">
                                            Unlimited COD Access
                                        </span>
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Doctor Appointments
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeDoctorAppointmentsCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freeDoctorAppointmentsCount',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Nurse Visits
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeNurseVisitsCount}
                                            onChange={(e) =>
                                                handleBenefitChange('freeNurseVisitsCount', e.target.value)
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Lab Deliveries
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeLabDeliveriesCount}
                                            onChange={(e) =>
                                                handleBenefitChange('freeLabDeliveriesCount', e.target.value)
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Nurse Deliveries
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeNurseDeliveriesCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freeNurseDeliveriesCount',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Pharmacy Deliveries
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freePharmacyDeliveriesCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freePharmacyDeliveriesCount',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Ambulance Trips
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeAmbulanceTripsCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freeAmbulanceTripsCount',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 3: FEATURES, DESCRIPTION & TERMS */}
                            <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-4">
                                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                    <FileText size={13} className="text-[#3d3f96]" /> Marketing Copy & Terms
                                </h3>

                                {/* Features Builder */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                        Plan Features (Press Enter or click Add)
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="e.g. 2 Free Doctor Consultations"
                                            value={featureInput}
                                            onChange={(e) => setFeatureInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddFeature();
                                                }
                                            }}
                                            className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddFeature}
                                            className="px-4 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                                        >
                                            Add
                                        </button>
                                    </div>

                                    {formData.features.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            {formData.features.map((feat, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-xs"
                                                >
                                                    <Check size={12} className="text-emerald-500" />
                                                    {feat}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFeature(idx)}
                                                        className="text-slate-400 hover:text-red-500 ml-1 cursor-pointer"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder="Brief summary of what this subscription offers..."
                                        value={formData.description}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                description: e.target.value,
                                            }))
                                        }
                                        className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] resize-none"
                                    />
                                </div>

                                {/* Terms and Conditions */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                        Terms & Conditions (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder="e.g. Valid for single primary user. Non-refundable once activated."
                                        value={formData.termsAndConditions}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                termsAndConditions: e.target.value,
                                            }))
                                        }
                                        className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Form Submit Controls */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowFormModal(false)}
                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="px-6 py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                            >
                                {actionLoading ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={14} />
                                        <span>{editingPlanId ? 'Update Plan' : 'Create Plan'}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- DELETE CONFIRMATION MODAL --- */}
            {showDeleteModal && planToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => {
                            setShowDeleteModal(false);
                            setPlanToDelete(null);
                        }}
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
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setPlanToDelete(null);
                                }}
                                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={actionLoading}
                                className="py-3 bg-[#EB333C] hover:bg-red-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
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
        </main>
    );
}