"use client";

import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
    BedDouble,
    X,
    Building2,
    Clock,
    ShieldAlert,
    CheckCircle2,
    RefreshCw,
    Activity,
    Wind,
    Sparkles,
    CreditCard
} from 'lucide-react';

import ClinicDoctorAPI from '../../../../../../services/ClinicDoctorAPI';

export default function AdmitPatient({
    isOpen,
    onClose,
    appointmentId,
    defaultReason = '',
    onSuccess
}) {
    // Ward & Bed Catalog State
    const [wards, setWards] = useState([]);
    const [bedHoldMinutes, setBedHoldMinutes] = useState(30);
    const [loadingWards, setLoadingWards] = useState(false);
    const [selectedWardId, setSelectedWardId] = useState('');
    const [selectedBed, setSelectedBed] = useState(null);

    // Admission Form State
    const [stayDuration, setStayDuration] = useState(1);
    const [triageLevel, setTriageLevel] = useState('Urgent'); // 'Emergency' | 'Very Urgent' | 'Urgent' | 'Routine'
    const [bookingReason, setBookingReason] = useState('');
    const [wardType, setWardType] = useState('Daycare');
    const [submitting, setSubmitting] = useState(false);

    // Populate default clinical reason
    useEffect(() => {
        if (defaultReason) {
            setBookingReason(defaultReason);
        }
    }, [defaultReason]);

    // Fetch Wards and Available Beds
    const fetchWardsAndBeds = useCallback(async () => {
        if (!isOpen) return;
        setLoadingWards(true);
        try {
            const response = await ClinicDoctorAPI.getAvailableClinicWardsAndBeds();
            if (response && response.success) {
                const wardList = response.data || [];
                setWards(wardList);
                setBedHoldMinutes(response.bedHoldDurationMinutes || 30);
                if (wardList.length > 0 && !selectedWardId) {
                    setSelectedWardId(wardList[0]._id);
                    setWardType(wardList[0].type || 'General');
                }
            } else {
                setWards([]);
                toast.error(response?.message || "Failed to load clinic wards and beds");
            }
        } catch (err) {
            console.error("Error fetching available wards and beds:", err);
            toast.error(err?.response?.data?.message || err.message || "Failed to retrieve available beds");
            setWards([]);
        } finally {
            setLoadingWards(false);
        }
    }, [isOpen, selectedWardId]);

    useEffect(() => {
        if (isOpen) {
            fetchWardsAndBeds();
        }
    }, [isOpen, fetchWardsAndBeds]);

    if (!isOpen) return null;

    // Active Ward
    const activeWard = wards.find((w) => w._id === selectedWardId) || wards[0] || null;
    const availableBeds = activeWard?.availableBedsList || [];

    // Calculate Deposit
    const pricePerDay = selectedBed ? selectedBed.pricePerDay : activeWard?.pricePerDay || 0;
    const calculatedDeposit = pricePerDay * Math.max(Number(stayDuration) || 1, 1);

    // Select Bed
    const handleSelectBed = (bed) => {
        if (selectedBed?._id === bed._id) {
            setSelectedBed(null); // Toggle off if clicked again
        } else {
            setSelectedBed({
                ...bed,
                wardName: activeWard?.name,
                wardType: activeWard?.type
            });
            setWardType(activeWard?.type || 'General');
        }
    };

    // Submit IPD Admission Hold
    const handleSubmitAdmission = async (e) => {
        e.preventDefault();

        if (!bookingReason.trim()) {
            toast.error("Please provide a clinical reason for inpatient admission.");
            return;
        }

        if (Number(stayDuration) < 1) {
            toast.error("Stay duration must be at least 1 day.");
            return;
        }

        setSubmitting(true);
        try {
            const admissionPayload = {
                bedId: selectedBed?._id || undefined,
                stayDuration: Number(stayDuration),
                triageLevel,
                bookingReason: bookingReason.trim(),
                wardType: selectedBed ? activeWard?.type : wardType
            };

            const response = await ClinicDoctorAPI.referPatientForAdmissionWithBedHold(
                appointmentId,
                admissionPayload
            );

            if (response && response.success) {
                toast.success(
                    response.message ||
                    `Bed ${selectedBed ? selectedBed.bedNumber : 'admission'} held for ${response.bedHoldMinutes || bedHoldMinutes} minutes!`
                );
                if (onSuccess) onSuccess();
                handleCloseModal();
            } else {
                toast.error(response?.message || "Failed to refer patient for admission.");
            }
        } catch (err) {
            console.error("Admission referral failed:", err);
            toast.error(
                err?.response?.data?.message || err.message || "Could not process admission hold."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleCloseModal = () => {
        setSelectedBed(null);
        setStayDuration(1);
        setTriageLevel('Urgent');
        setBookingReason('');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl border border-slate-100 shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-purple-50 border border-purple-100 text-purple-600">
                            <BedDouble size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                Inpatient Admission &amp; Bed Hold Reservation
                            </h3>
                            <p className="text-xs text-slate-400 font-medium">
                                Select an active ward and bed to initiate a temporary {bedHoldMinutes}-minute admission deposit hold
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleCloseModal}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmitAdmission} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Hold Window Warning Alert */}
                    <div className="p-3.5 bg-purple-50/70 border border-purple-200/80 rounded-2xl flex items-start gap-2.5 text-xs text-purple-900">
                        <Clock size={16} className="text-purple-600 shrink-0 mt-0.5" />
                        <span>
                            Reserving an available bed places it under <strong>Reserved</strong> status for <strong>{bedHoldMinutes} minutes</strong>. An IPD admission card will be routed to Clinic Reception for deposit collection and patient check-in.
                        </span>
                    </div>

                    {/* Ward Selector Tabs */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                1. Select Ward
                            </label>
                            <span className="text-[11px] font-semibold text-slate-400">
                                {wards.length} Ward Unit(s) Available
                            </span>
                        </div>

                        {loadingWards ? (
                            <div className="p-6 text-center bg-slate-50 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                                <RefreshCw size={14} className="animate-spin text-purple-600" />
                                <span>Scanning ward occupancy and releasing expired holds...</span>
                            </div>
                        ) : wards.length === 0 ? (
                            <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400">
                                No active wards or available beds found in the clinic.
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                                {wards.map((ward) => {
                                    const isSelected = selectedWardId === ward._id;
                                    return (
                                        <button
                                            key={ward._id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedWardId(ward._id);
                                                setSelectedBed(null);
                                                setWardType(ward.type || 'General');
                                            }}
                                            className={`px-4 py-3 rounded-2xl border text-left transition shrink-0 cursor-pointer ${
                                                isSelected
                                                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-200'
                                                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <strong className="text-xs font-black block">{ward.name}</strong>
                                                <span
                                                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                                                        isSelected ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-700'
                                                    }`}
                                                >
                                                    {ward.availableBeds} Free
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-[10px]">
                                                <span className={isSelected ? 'text-purple-100' : 'text-slate-400'}>
                                                    {ward.type}
                                                </span>
                                                <span>•</span>
                                                <span className={`font-mono font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                                    ₹{ward.pricePerDay}/Day
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Bed Selection Grid for Selected Ward */}
                    {activeWard && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                    2. Available Beds in {activeWard.name} ({availableBeds.length} Open)
                                </label>
                                {selectedBed && (
                                    <span className="text-[11px] font-bold text-emerald-600">
                                        Selected Bed: {selectedBed.bedNumber}
                                    </span>
                                )}
                            </div>

                            {availableBeds.length === 0 ? (
                                <div className="p-5 text-center bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-400">
                                    No beds are currently available in this ward. You may still proceed with a bed-less admission recommendation.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {availableBeds.map((bed) => {
                                        const isSelected = selectedBed?._id === bed._id;
                                        return (
                                            <div
                                                key={bed._id}
                                                onClick={() => handleSelectBed(bed)}
                                                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                                                    isSelected
                                                        ? 'bg-purple-50/80 border-purple-500 ring-2 ring-purple-500/20 shadow-xs'
                                                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <span className="font-mono font-black text-sm text-slate-900">
                                                        {bed.bedNumber}
                                                    </span>
                                                    {isSelected ? (
                                                        <CheckCircle2 size={15} className="text-purple-600" />
                                                    ) : (
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                                    )}
                                                </div>

                                                <div className="text-[11px] font-mono font-bold text-slate-700">
                                                    ₹{bed.pricePerDay}/Day
                                                </div>

                                                {bed.isVentilatorAvailable && (
                                                    <span className="inline-flex items-center gap-1 mt-2 text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md">
                                                        <Wind size={10} /> Ventilator Ready
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Stay Duration & Triage Level */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                                Estimated Stay Duration (Days)
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min="1"
                                    max="60"
                                    value={stayDuration}
                                    onChange={(e) => setStayDuration(Math.max(1, parseInt(e.target.value) || 1))}
                                    required
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition"
                                />
                                <span className="text-xs text-slate-500 font-bold">Days</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                                Admission Triage Priority
                            </label>
                            <div className="grid grid-cols-4 gap-1.5">
                                {[
                                    { id: 'Routine', label: 'Routine', color: 'bg-slate-800 text-white' },
                                    { id: 'Urgent', label: 'Urgent', color: 'bg-amber-600 text-white' },
                                    { id: 'Very Urgent', label: 'V. Urgent', color: 'bg-orange-600 text-white' },
                                    { id: 'Emergency', label: 'Emergency', color: 'bg-rose-600 text-white' }
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setTriageLevel(t.id)}
                                        className={`py-2 px-1 rounded-xl text-[11px] font-bold transition cursor-pointer border ${
                                            triageLevel === t.id
                                                ? `${t.color} border-transparent shadow-xs`
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Clinical Admission Reason */}
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                            Clinical Reason for Inpatient Admission <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                            rows={3}
                            placeholder="e.g., Patient requires inpatient monitoring, continuous IV medication, and close observation..."
                            value={bookingReason}
                            onChange={(e) => setBookingReason(e.target.value)}
                            required
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition resize-none"
                        />
                    </div>

                    {/* Deposit Calculation Summary Card */}
                    <div className="p-4 bg-gradient-to-r from-purple-50/70 to-indigo-50/70 border border-purple-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase text-purple-600 tracking-wider">
                                Inpatient Deposit Summary
                            </span>
                            <div className="text-xs text-slate-700 font-medium">
                                {selectedBed ? (
                                    <span>
                                        Bed <strong>{selectedBed.bedNumber}</strong> ({activeWard?.name}) @ ₹{pricePerDay}/day × {stayDuration} day(s)
                                    </span>
                                ) : (
                                    <span>Ward-level recommendation ({activeWard?.name || wardType}) @ ₹{pricePerDay}/day</span>
                                )}
                            </div>
                        </div>

                        <div className="text-right">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase">Payable Deposit</span>
                            <span className="text-xl font-black font-mono text-purple-950">
                                ₹{calculatedDeposit}
                            </span>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            disabled={submitting}
                            className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition border border-slate-200 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition shadow-xs cursor-pointer disabled:opacity-50"
                        >
                            {submitting && <RefreshCw size={13} className="animate-spin" />}
                            <span>{submitting ? "Holding Bed..." : "Reserve Bed & Admit"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}