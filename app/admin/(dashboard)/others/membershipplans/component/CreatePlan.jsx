"use client";
import React, { useState, useEffect } from 'react';
import {
    Crown,
    X,
    Loader2,
    CheckCircle2,
    Tag,
    ShieldCheck,
    FileText,
    Check,
    ToggleLeft,
    ToggleRight,
    Upload,
    Image as ImageIcon,
    Percent,
    Gift
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminAPI from '../../../../../services/AdminAPI';

const DEFAULT_BENEFITS = {
    unlimitedCodAccess: true,
    freeDoctorAppointmentsCount: 0,
    freeClinicOOPDVisitCount: 0,
    freeLabDeliveriesCount: 0,
    freePharmacyDeliveriesCount: 0,
    freeAmbulanceTripsCount: 0,
    freeDiabetecCoachCount: 0,
};

const DEFAULT_DISCOUNT_PERCENTAGES = {
    doctorAppointment: 0,
    clinicOpd: 0,
    labTest: 0,
    labDelivery: 0,
    pharmacy: 0,
    food: 0,
    ambulance: 0,
    diabeticCoach: 0,
};

const INITIAL_PLAN_FORM = {
    categoryId: '',
    diseaseIds: [],
    name: '',
    planImage: '',
    validityInDays: 90,
    price: '',
    description: '',
    termsAndConditions: '',
    features: [],
    isActive: true,
    benefits: { ...DEFAULT_BENEFITS },
    discountPercentages: { ...DEFAULT_DISCOUNT_PERCENTAGES },
};

const DISCOUNT_FIELDS = [
    { key: 'doctorAppointment', label: 'Doctor Consultation (% Off)' },
    { key: 'clinicOpd', label: 'Clinic OPD (% Off)' },
    { key: 'labTest', label: 'Lab Tests & Packages (% Off)' },
    { key: 'labDelivery', label: 'Lab Home Collection (% Off)' },
    { key: 'pharmacy', label: 'Pharmacy Orders (% Off)' },
    { key: 'food', label: 'Food Orders (% Off)' },
    { key: 'ambulance', label: 'Ambulance Bookings (% Off)' },
    { key: 'diabeticCoach', label: 'Diabetic Coach (% Off)' },
];

export default function CreatePlan({
    isOpen,
    onClose,
    editingPlan,
    allCategories = [],
    onSuccess,
    getMediaUrl,
}) {
    const [formData, setFormData] = useState(INITIAL_PLAN_FORM);
    const [benefitMode, setBenefitMode] = useState('free'); // 'free' | 'percentage'
    const [featureInput, setFeatureInput] = useState('');
    const [categoryDiseases, setCategoryDiseases] = useState([]);
    const [diseasesLoading, setDiseasesLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Image file upload states
    const [planImageFile, setPlanImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    // Fetch diseases belonging to selected category
    const fetchDiseasesByCategory = async (categoryId) => {
        if (!categoryId) {
            setCategoryDiseases([]);
            return;
        }
        setDiseasesLoading(true);
        try {
            const res = await AdminAPI.getSubscriptionDiseases({ categoryId, all: 'true' });
            if (res && res.success) {
                setCategoryDiseases(res.data || []);
            } else {
                setCategoryDiseases([]);
            }
        } catch (err) {
            console.error(err);
            setCategoryDiseases([]);
        } finally {
            setDiseasesLoading(false);
        }
    };

    // Populate form when modal opens
    useEffect(() => {
        if (!isOpen) return;

        if (editingPlan) {
            const catId =
                typeof editingPlan.categoryId === 'object'
                    ? editingPlan.categoryId?._id || ''
                    : editingPlan.categoryId || '';
            const normalizedDiseaseIds = Array.isArray(editingPlan.diseaseIds)
                ? editingPlan.diseaseIds.map((d) => (typeof d === 'object' ? d._id : d)).filter(Boolean)
                : [];

            const loadedBenefits = {
                unlimitedCodAccess:
                    editingPlan.benefits?.unlimitedCodAccess !== undefined
                        ? editingPlan.benefits.unlimitedCodAccess
                        : true,
                freeDoctorAppointmentsCount: editingPlan.benefits?.freeDoctorAppointmentsCount ?? 0,
                freeClinicOOPDVisitCount: editingPlan.benefits?.freeClinicOOPDVisitCount ?? 0,
                freeLabDeliveriesCount: editingPlan.benefits?.freeLabDeliveriesCount ?? 0,
                freePharmacyDeliveriesCount: editingPlan.benefits?.freePharmacyDeliveriesCount ?? 0,
                freeAmbulanceTripsCount: editingPlan.benefits?.freeAmbulanceTripsCount ?? 0,
                freeDiabetecCoachCount: editingPlan.benefits?.freeDiabetecCoachCount ?? 0,
            };

            const loadedDiscounts = {
                doctorAppointment: editingPlan.discountPercentages?.doctorAppointment ?? 0,
                clinicOpd: editingPlan.discountPercentages?.clinicOpd ?? 0,
                labTest: editingPlan.discountPercentages?.labTest ?? 0,
                labDelivery: editingPlan.discountPercentages?.labDelivery ?? 0,
                pharmacy: editingPlan.discountPercentages?.pharmacy ?? 0,
                food: editingPlan.discountPercentages?.food ?? 0,
                ambulance: editingPlan.discountPercentages?.ambulance ?? 0,
                diabeticCoach: editingPlan.discountPercentages?.diabeticCoach ?? 0,
            };

            const hasDiscount = Object.values(loadedDiscounts).some((val) => Number(val) > 0);
            setBenefitMode(hasDiscount ? 'percentage' : 'free');

            setFormData({
                categoryId: catId,
                diseaseIds: normalizedDiseaseIds,
                name: editingPlan.name || '',
                planImage: editingPlan.planImage || '',
                validityInDays: editingPlan.validityInDays ?? 90,
                price: editingPlan.price ?? 0,
                description: editingPlan.description || '',
                termsAndConditions: editingPlan.termsAndConditions || '',
                features: Array.isArray(editingPlan.features) ? [...editingPlan.features] : [],
                isActive: editingPlan.isActive !== undefined ? editingPlan.isActive : true,
                benefits: loadedBenefits,
                discountPercentages: loadedDiscounts,
            });
            setPlanImageFile(null);
            setPreviewUrl(editingPlan.planImage ? getMediaUrl(editingPlan.planImage) : '');
            setFeatureInput('');
            if (catId) fetchDiseasesByCategory(catId);
        } else {
            setBenefitMode('free');
            setFormData({
                ...INITIAL_PLAN_FORM,
                benefits: { ...DEFAULT_BENEFITS },
                discountPercentages: { ...DEFAULT_DISCOUNT_PERCENTAGES },
                features: [],
                diseaseIds: [],
            });
            setPlanImageFile(null);
            setPreviewUrl('');
            setFeatureInput('');
            setCategoryDiseases([]);
        }
    }, [isOpen, editingPlan]);

    // Cleanup blob preview URL
    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    if (!isOpen) return null;

    const handleCategoryChange = (newCatId) => {
        setFormData((prev) => ({
            ...prev,
            categoryId: newCatId,
            diseaseIds: [],
        }));
        fetchDiseasesByCategory(newCatId);
    };

    const handleImageFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPlanImageFile(file);
        const blobUrl = URL.createObjectURL(file);
        setPreviewUrl(blobUrl);
    };

    const handleClearImage = () => {
        setPlanImageFile(null);
        setPreviewUrl('');
        setFormData((prev) => ({ ...prev, planImage: '' }));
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

    const handleAddFeature = () => {
        const raw = featureInput.trim();
        if (!raw) return;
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

    const handleRemoveFeature = (idxToRemove) => {
        setFormData((prev) => ({
            ...prev,
            features: prev.features.filter((_, idx) => idx !== idxToRemove),
        }));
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

    const handleDiscountChange = (key, value) => {
        const clamped = Math.min(100, Math.max(0, Number(value) || 0));
        setFormData((prev) => ({
            ...prev,
            discountPercentages: {
                ...prev.discountPercentages,
                [key]: clamped,
            },
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.categoryId) {
            toast.error('Please select a Subscription Category.');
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

        let finalFeatures = [...formData.features];
        if (featureInput.trim()) {
            const extra = featureInput
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            finalFeatures = Array.from(new Set([...finalFeatures, ...extra]));
        }

        const isFreeMode = benefitMode === 'free';

        const cleanBenefits = isFreeMode
            ? {
                unlimitedCodAccess: Boolean(formData.benefits.unlimitedCodAccess),
                freeDoctorAppointmentsCount:
                    Number(formData.benefits.freeDoctorAppointmentsCount) || 0,
                freeClinicOOPDVisitCount: Number(formData.benefits.freeClinicOOPDVisitCount) || 0,
                freeLabDeliveriesCount: Number(formData.benefits.freeLabDeliveriesCount) || 0,
                freePharmacyDeliveriesCount:
                    Number(formData.benefits.freePharmacyDeliveriesCount) || 0,
                freeAmbulanceTripsCount: Number(formData.benefits.freeAmbulanceTripsCount) || 0,
                freeDiabetecCoachCount: Number(formData.benefits.freeDiabetecCoachCount) || 0,
            }
            : {
                ...DEFAULT_BENEFITS,
                unlimitedCodAccess: Boolean(formData.benefits.unlimitedCodAccess),
            };

        const cleanDiscountPercentages = !isFreeMode
            ? {
                doctorAppointment: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.doctorAppointment) || 0)
                ),
                clinicOpd: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.clinicOpd) || 0)
                ),
                labTest: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.labTest) || 0)
                ),
                labDelivery: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.labDelivery) || 0)
                ),
                pharmacy: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.pharmacy) || 0)
                ),
                food: Math.min(100, Math.max(0, Number(formData.discountPercentages.food) || 0)),
                ambulance: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.ambulance) || 0)
                ),
                diabeticCoach: Math.min(
                    100,
                    Math.max(0, Number(formData.discountPercentages.diabeticCoach) || 0)
                ),
            }
            : { ...DEFAULT_DISCOUNT_PERCENTAGES };

        let requestPayload;

        if (planImageFile) {
            // multipart/form-data when planImage file is selected
            const fd = new FormData();
            fd.append('categoryId', formData.categoryId);
            fd.append('diseaseIds', JSON.stringify(formData.diseaseIds));
            fd.append('name', formData.name.trim());
            fd.append('validityInDays', String(Number(formData.validityInDays)));
            fd.append('price', String(Number(formData.price)));
            fd.append('description', formData.description.trim());
            fd.append('termsAndConditions', formData.termsAndConditions.trim());
            fd.append('features', JSON.stringify(finalFeatures));
            fd.append('benefits', JSON.stringify(cleanBenefits));
            fd.append('discountPercentages', JSON.stringify(cleanDiscountPercentages));
            fd.append('isActive', String(Boolean(formData.isActive)));
            fd.append('planImage', planImageFile);
            requestPayload = fd;
        } else {
            // application/json payload
            requestPayload = {
                categoryId: formData.categoryId,
                diseaseIds: formData.diseaseIds,
                name: formData.name.trim(),
                planImage: formData.planImage?.trim() ? formData.planImage.trim() : null,
                validityInDays: Number(formData.validityInDays),
                price: Number(formData.price),
                description: formData.description.trim(),
                termsAndConditions: formData.termsAndConditions.trim(),
                features: finalFeatures,
                benefits: cleanBenefits,
                discountPercentages: cleanDiscountPercentages,
                isActive: Boolean(formData.isActive),
            };
        }

        setActionLoading(true);
        try {
            const res = editingPlan
                ? await AdminAPI.adminUpdateSubscriptionPlan(editingPlan._id, requestPayload)
                : await AdminAPI.adminCreateSubscriptionPlan(requestPayload);

            if (res && res.success) {
                toast.success(
                    res.message ||
                    (editingPlan
                        ? 'Subscription plan updated successfully.'
                        : 'Subscription plan created successfully.')
                );
                onSuccess?.();
                onClose();
            } else {
                toast.error(res?.message || 'Failed to save subscription plan.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error saving subscription plan.');
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-[2.5rem] max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                >
                    <X size={18} />
                </button>

                <h2 className="text-xl font-black text-slate-800 tracking-tight mb-1 flex items-center gap-2">
                    <Crown className="text-[#3d3f96]" size={20} />
                    {editingPlan ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mb-6">
                    Configure plan banner, category & diseases, pricing, and either Free Quotas or Percentage Discounts.
                </p>

                <div className="space-y-6">
                    {/* SECTION 1: PLAN IMAGE & BASIC INFO */}
                    <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-4">
                        <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <Tag size={13} className="text-[#3d3f96]" /> Basic Plan Information
                        </h3>

                        {/* Plan Image Upload / Preview */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200/80">
                            <div className="md:col-span-3">
                                <div className="h-28 w-full rounded-2xl bg-slate-50 border border-dashed border-slate-200 overflow-hidden flex items-center justify-center relative">
                                    {previewUrl ? (
                                        <img
                                            src={previewUrl}
                                            alt="Plan preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-center text-slate-300">
                                            <ImageIcon size={24} className="mx-auto mb-1" />
                                            <span className="text-[10px] font-bold">No Image</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="md:col-span-9 space-y-2.5">
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    Plan Banner / Thumbnail Image (Optional)
                                </label>
                                <div className="flex flex-wrap items-center gap-2">
                                    <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-100 rounded-xl text-xs font-bold cursor-pointer transition-all">
                                        <Upload size={14} />
                                        <span>{planImageFile ? planImageFile.name : 'Upload Image File'}</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageFileChange}
                                            className="hidden"
                                        />
                                    </label>
                                    {(previewUrl || formData.planImage) && (
                                        <button
                                            type="button"
                                            onClick={handleClearImage}
                                            className="px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                {!planImageFile && (
                                    <input
                                        type="text"
                                        placeholder="Or paste existing image URL / path (optional)..."
                                        value={formData.planImage}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setFormData((prev) => ({ ...prev, planImage: val }));
                                            setPreviewUrl(val ? getMediaUrl(val) : '');
                                        }}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96]"
                                    />
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                    Plan Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Complete Diabetes & Clinic Shield (90 Days)"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                    Subscription Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.categoryId}
                                    onChange={(e) => handleCategoryChange(e.target.value)}
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] cursor-pointer"
                                >
                                    <option value="">-- Select Category --</option>
                                    {allCategories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.name} {!cat.isActive ? '[Inactive]' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                        Price (₹) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        placeholder="1499"
                                        value={formData.price}
                                        onChange={(e) =>
                                            setFormData((prev) => ({ ...prev, price: e.target.value }))
                                        }
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                        Validity (Days) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        placeholder="90"
                                        value={formData.validityInDays}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                validityInDays: e.target.value,
                                            }))
                                        }
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Diseases Multi-select under selected category */}
                        {formData.categoryId && (
                            <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                                        Covered Diseases (Optional)
                                    </label>
                                    <span className="text-[10px] font-bold text-slate-400">
                                        {formData.diseaseIds.length} selected
                                    </span>
                                </div>

                                {diseasesLoading ? (
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 py-2">
                                        <Loader2 size={14} className="animate-spin text-[#3d3f96]" />
                                        <span>Loading diseases for selected category...</span>
                                    </div>
                                ) : categoryDiseases.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {categoryDiseases.map((disease) => {
                                            const selected = formData.diseaseIds.includes(disease._id);
                                            return (
                                                <button
                                                    key={disease._id}
                                                    type="button"
                                                    onClick={() => handleToggleDiseaseId(disease._id)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selected
                                                            ? 'bg-[#3d3f96] text-white border-[#3d3f96]'
                                                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                        }`}
                                                >
                                                    {selected && <Check size={12} />}
                                                    <span>{disease.name}</span>
                                                    {!disease.isActive && (
                                                        <span className="text-[9px] opacity-75">
                                                            (Inactive)
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-xs font-semibold text-slate-400 bg-white border border-slate-200/70 rounded-xl px-3 py-2">
                                        No diseases found under this category.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Active Toggle */}
                        <div className="flex items-center justify-between pt-2">
                            <div>
                                <p className="text-xs font-bold text-slate-700">Plan Active Status</p>
                                <p className="text-[11px] font-semibold text-slate-400">
                                    Active plans are visible in the User App for purchase.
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

                    {/* SECTION 2: TWO OPTIONS (FREE QUOTAS OR PERCENTAGE DISCOUNTS) */}
                    <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <ShieldCheck size={14} className="text-[#3d3f96]" /> Plan Benefit Type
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

                        {/* Two-Option Selector */}
                        <div className="bg-white p-1.5 rounded-2xl border border-slate-200/80 grid grid-cols-2 gap-1.5">
                            <button
                                type="button"
                                onClick={() => setBenefitMode('free')}
                                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-black transition-all cursor-pointer ${benefitMode === 'free'
                                        ? 'bg-[#3d3f96] text-white shadow-sm'
                                        : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                <Gift size={14} />
                                <span>Free Quotas</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setBenefitMode('percentage')}
                                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-black transition-all cursor-pointer ${benefitMode === 'percentage'
                                        ? 'bg-[#3d3f96] text-white shadow-sm'
                                        : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                <Percent size={14} />
                                <span>Percentage (% Off)</span>
                            </button>
                        </div>

                        {/* Option 1: Free Service Quotas */}
                        {benefitMode === 'free' && (
                            <div className="space-y-3 pt-1">
                                <p className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96] flex items-center gap-1.5">
                                    <Gift size={12} /> Free Service Quotas (Counts)
                                </p>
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
                                            Free Clinic OPD Visits
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeClinicOOPDVisitCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freeClinicOOPDVisitCount',
                                                    e.target.value
                                                )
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
                                                handleBenefitChange(
                                                    'freeLabDeliveriesCount',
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

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                            Free Diabetic Coach Sessions
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.benefits.freeDiabetecCoachCount}
                                            onChange={(e) =>
                                                handleBenefitChange(
                                                    'freeDiabetecCoachCount',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Option 2: Percentage Discounts */}
                        {benefitMode === 'percentage' && (
                            <div className="space-y-3 pt-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                                        <Percent size={12} /> Service-wise Percentage Discounts (0 – 100%)
                                    </p>
                                    <span className="text-[10px] font-semibold text-slate-400">
                                        Applied on bookings/orders
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                    {DISCOUNT_FIELDS.map((field) => (
                                        <div key={field.key}>
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                                {field.label}
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={formData.discountPercentages[field.key]}
                                                    onChange={(e) =>
                                                        handleDiscountChange(field.key, e.target.value)
                                                    }
                                                    className="w-full pl-3.5 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-emerald-600"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                                                    %
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* SECTION 3: FEATURES, DESCRIPTION & TERMS */}
                    <div className="bg-slate-50/60 p-5 rounded-3xl border border-slate-100 space-y-4">
                        <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <FileText size={13} className="text-[#3d3f96]" /> Marketing Copy & Terms
                        </h3>

                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                Plan Features (Press Enter or click Add)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="e.g. 20% Off on Lab Tests & Packages"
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
                                    className="px-4 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold cursor-pointer"
                                >
                                    Add
                                </button>
                            </div>

                            {formData.features.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {formData.features.map((feat, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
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

                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                Description (Optional)
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Free visits or service-wise percentage discounts on every order."
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                                }
                                className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                Terms & Conditions (Optional)
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Valid for 90 days from activation."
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

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={actionLoading}
                        className="px-6 py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                        {actionLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : (
                            <CheckCircle2 size={14} />
                        )}
                        <span>{editingPlan ? 'Update Plan' : 'Create Plan'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}