"use client";
import React from 'react';
import {
    Crown,
    X,
    IndianRupee,
    Check,
    ShieldCheck,
    Stethoscope,
    Building2,
    FlaskConical,
    Pill,
    Truck,
    HeartPulse,
    Utensils,
    Percent,
    Image as ImageIcon
} from 'lucide-react';

export default function ViewPlan({
    plan,
    allCategories = [],
    onClose,
    onEdit,
    onDelete,
    getMediaUrl,
    onZoomImage,
}) {
    if (!plan) return null;

    const categoryName =
        typeof plan.categoryId === 'object'
            ? plan.categoryId?.name
            : allCategories.find((c) => c._id === plan.categoryId)?.name || 'N/A';

    const imageUrl = plan.planImage ? getMediaUrl(plan.planImage) : null;

    const benefits = plan.benefits || {};
    const discounts = plan.discountPercentages || {};

    const hasDiscount = Object.values(discounts).some((val) => Number(val) > 0);
    const hasFreeQuotas =
        (benefits.freeDoctorAppointmentsCount || 0) > 0 ||
        (benefits.freeClinicOOPDVisitCount || 0) > 0 ||
        (benefits.freeLabDeliveriesCount || 0) > 0 ||
        (benefits.freePharmacyDeliveriesCount || 0) > 0 ||
        (benefits.freeAmbulanceTripsCount || 0) > 0 ||
        (benefits.freeDiabetecCoachCount || 0) > 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

            <div className="bg-white rounded-[2.5rem] max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                >
                    <X size={18} />
                </button>

                <h2 className="text-xl font-black text-slate-800 tracking-tight mb-6 flex items-center gap-2">
                    <Crown className="text-[#3d3f96]" size={20} /> Subscription Plan Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Column 1: Image & Core Identity */}
                    <div className="md:col-span-1 space-y-4 border-r border-slate-100 pr-0 md:pr-6">
                        {imageUrl ? (
                            <div
                                onClick={() => onZoomImage?.(imageUrl)}
                                className="h-36 w-full rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden relative cursor-zoom-in group"
                            >
                                <img
                                    src={imageUrl}
                                    alt={plan.name}
                                    className="w-full h-full object-cover transition-transform group-hover:scale-[1.03]"
                                />
                            </div>
                        ) : (
                            <div className="h-28 w-full rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center text-slate-300">
                                <ImageIcon size={24} />
                                <span className="text-[10px] font-bold mt-1">No Plan Image</span>
                            </div>
                        )}

                        <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                            <p className="text-[10px] font-black uppercase text-indigo-400">Plan Price</p>
                            <p className="text-2xl font-black text-[#3d3f96] mt-0.5 flex items-center gap-0.5">
                                <IndianRupee size={20} />
                                {Number(plan.price || 0).toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs font-bold text-slate-500 mt-1">
                                Valid for {plan.validityInDays} Days
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-black uppercase text-slate-400">Plan Name</p>
                            <p className="text-sm font-black text-slate-800 mt-0.5">{plan.name}</p>
                        </div>

                        <div>
                            <p className="text-[10px] font-black uppercase text-slate-400">Category</p>
                            <p className="text-xs font-bold text-slate-700 mt-0.5">{categoryName}</p>
                        </div>

                        {Array.isArray(plan.diseaseIds) && plan.diseaseIds.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black uppercase text-slate-400">
                                    Covered Diseases
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                    {plan.diseaseIds.map((d, idx) => (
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
                                    plan.isActive
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                        : 'bg-slate-50 text-slate-500 border-slate-200'
                                }`}
                            >
                                {plan.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    {/* Column 2: Description, Features & T&C */}
                    <div className="md:col-span-1 space-y-4 border-r border-slate-100 pr-0 md:pr-6">
                        <div>
                            <p className="text-[10px] font-black uppercase text-slate-400">Description</p>
                            <p className="text-xs font-semibold text-slate-600 mt-1 leading-relaxed">
                                {plan.description || 'No description added.'}
                            </p>
                        </div>

                        <div className="pt-2 border-t border-slate-50">
                            <p className="text-[10px] font-black uppercase text-slate-400 mb-2">
                                Highlighted Features ({plan.features?.length || 0})
                            </p>
                            {plan.features?.length > 0 ? (
                                <ul className="space-y-1.5">
                                    {plan.features.map((feat, i) => (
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
                                <p className="text-xs font-semibold text-slate-400">No features listed.</p>
                            )}
                        </div>

                        <div className="pt-2 border-t border-slate-50">
                            <p className="text-[10px] font-black uppercase text-slate-400">
                                Terms & Conditions
                            </p>
                            <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">
                                {plan.termsAndConditions || 'Standard platform terms apply.'}
                            </p>
                        </div>
                    </div>

                    {/* Column 3: Benefits & Discount Percentages */}
                    <div className="md:col-span-1 space-y-4">
                        {/* COD Access Card */}
                        <div className="bg-slate-50 border border-slate-100/80 px-4 py-3 rounded-2xl flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-bold flex items-center gap-1.5">
                                <ShieldCheck size={13} className="text-[#3d3f96]" /> Unlimited COD Access
                            </span>
                            <span
                                className={`font-black px-2 py-0.5 rounded-md ${
                                    benefits.unlimitedCodAccess
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-200/70 text-slate-500'
                                }`}
                            >
                                {benefits.unlimitedCodAccess ? 'Yes' : 'No'}
                            </span>
                        </div>

                        {/* Free Service Quotas Card */}
                        {(hasFreeQuotas || !hasDiscount) && (
                            <div className="bg-slate-50 border border-slate-100/80 p-4 rounded-2xl">
                                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                                    <ShieldCheck size={13} className="text-[#3d3f96]" /> Free Service
                                    Quotas
                                </h4>
                                <div className="space-y-2.5 text-xs">
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Stethoscope size={12} className="text-[#3d3f96]" /> Doctor
                                            Appointments
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freeDoctorAppointmentsCount ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Building2 size={12} className="text-indigo-500" /> Clinic OPD
                                            Visits
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freeClinicOOPDVisitCount ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <FlaskConical size={12} className="text-amber-600" /> Lab
                                            Deliveries
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freeLabDeliveriesCount ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Pill size={12} className="text-emerald-600" /> Pharmacy
                                            Deliveries
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freePharmacyDeliveriesCount ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Truck size={12} className="text-red-500" /> Ambulance Trips
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freeAmbulanceTripsCount ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <HeartPulse size={12} className="text-rose-500" /> Diabetic
                                            Coach
                                        </span>
                                        <span className="font-black text-slate-800">
                                            {benefits.freeDiabetecCoachCount ?? 0}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Percentage Discounts Card */}
                        {hasDiscount && (
                            <div className="bg-emerald-50/40 border border-emerald-100 p-4 rounded-2xl">
                                <h4 className="text-[10px] font-black uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
                                    <Percent size={13} className="text-emerald-600" /> Service % Discounts
                                </h4>
                                <div className="space-y-2.5 text-xs">
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Stethoscope size={12} className="text-[#3d3f96]" /> Doctor
                                            Consultation
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.doctorAppointment ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Building2 size={12} className="text-indigo-500" /> Clinic OPD
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.clinicOpd ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <FlaskConical size={12} className="text-amber-600" /> Lab Tests
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.labTest ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <FlaskConical size={12} className="text-amber-500" /> Lab
                                            Delivery
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.labDelivery ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Pill size={12} className="text-emerald-600" /> Pharmacy
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.pharmacy ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Utensils size={12} className="text-orange-500" /> Food Orders
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.food ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <Truck size={12} className="text-red-500" /> Ambulance
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.ambulance ?? 0}% OFF
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                                            <HeartPulse size={12} className="text-rose-500" /> Diabetic
                                            Coach
                                        </span>
                                        <span className="font-black text-emerald-700">
                                            {discounts.diabeticCoach ?? 0}% OFF
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        onClick={() => onDelete(plan)}
                        className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        Delete Plan
                    </button>
                    <button
                        onClick={() => onEdit(plan)}
                        className="px-5 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        Edit Plan
                    </button>
                </div>
            </div>
        </div>
    );
}