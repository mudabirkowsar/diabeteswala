"use client";

import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
    Users,
    X,
    Search,
    Stethoscope,
    CheckCircle2,
    RefreshCw,
    ArrowRightLeft
} from 'lucide-react';

import ClinicDoctorAPI from '../../../../../../services/ClinicDoctorAPI';

export default function AddDoctor({
    isOpen,
    onClose,
    appointmentId,
    onSuccess
}) {
    // Mode Selection: 'transfer' | 'bedside'
    const [activeMode, setActiveMode] = useState('transfer');

    // Available Doctors State
    const [doctors, setDoctors] = useState([]);
    const [loadingDoctors, setLoadingDoctors] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [specialityFilter, setSpecialityFilter] = useState('');
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    // Form Common Fields
    const [priority, setPriority] = useState('Urgent'); // 'Routine' | 'Urgent' | 'Emergency'
    const [submitting, setSubmitting] = useState(false);

    // Flow A: Transfer Fields
    const [transferReason, setTransferReason] = useState('Shift ending, handing over post-op inpatient management');

    // Flow B: Bedside Secondary Doctor Fields
    const [bedsideReason, setBedsideReason] = useState('Bedside specialist consultation for diabetic & post-op monitoring');
    const [patientCondition, setPatientCondition] = useState('Stable'); // 'Stable' | 'Guarded' | 'Critical'

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setSelectedDoctorId('');
            setSelectedDoctor(null);
            setSearchQuery('');
            setSpecialityFilter('');
            setPriority('Urgent');
        }
    }, [isOpen]);

    // Fetch Available Clinic Doctors
    const fetchDoctors = useCallback(async () => {
        if (!isOpen) return;
        setLoadingDoctors(true);
        try {
            const params = {
                appointmentId
            };
            if (searchQuery.trim()) params.search = searchQuery.trim();
            if (specialityFilter.trim()) params.speciality = specialityFilter.trim();

            const res = await ClinicDoctorAPI.getAvailableClinicDoctorsForIpd(params);
            if (res && res.success) {
                const list = Array.isArray(res.data) ? res.data : (res.data?.doctors || []);
                setDoctors(list);
            } else {
                setDoctors([]);
            }
        } catch (err) {
            console.error('Error fetching clinic doctors for IPD:', err);
            toast.error(err?.response?.data?.message || err.message || 'Failed to load doctors');
            setDoctors([]);
        } finally {
            setLoadingDoctors(false);
        }
    }, [isOpen, appointmentId, searchQuery, specialityFilter]);

    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            fetchDoctors();
        }, 300);
        return () => clearTimeout(timer);
    }, [fetchDoctors, isOpen]);

    if (!isOpen) return null;

    const handleSelectDoctor = (doc) => {
        if (doc.isAlreadyAddedOnCase) {
            toast.error(`${doc.name} is already involved on this case.`);
            return;
        }
        setSelectedDoctorId(doc._id);
        setSelectedDoctor(doc);
    };

    const handleClose = () => {
        setSelectedDoctorId('');
        setSelectedDoctor(null);
        setSearchQuery('');
        setSpecialityFilter('');
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedDoctorId) {
            toast.error('Please select a clinic doctor.');
            return;
        }

        setSubmitting(true);
        try {
            if (activeMode === 'transfer') {
                if (!transferReason.trim()) {
                    toast.error('Please specify the handover reason.');
                    setSubmitting(false);
                    return;
                }

                const payload = {
                    toDoctorId: selectedDoctorId,
                    reason: transferReason.trim(),
                    priority
                };

                const res = await ClinicDoctorAPI.initiateIpdCaseTransfer(appointmentId, payload);
                if (res && res.success) {
                    toast.success(res.message || `Transfer request sent to ${selectedDoctor?.name || 'doctor'}.`);
                    if (onSuccess) onSuccess();
                    handleClose();
                } else {
                    toast.error(res?.message || 'Failed to initiate case transfer');
                }
            } else {
                if (!bedsideReason.trim()) {
                    toast.error('Please enter the reason for the bedside consultation.');
                    setSubmitting(false);
                    return;
                }

                const payload = {
                    secondaryDoctorId: selectedDoctorId,
                    roleType: 'Secondary-Doctor',
                    requestReason: bedsideReason.trim(),
                    patientCondition,
                    priority
                };

                const res = await ClinicDoctorAPI.callSecondaryDoctorBedside(appointmentId, payload);
                if (res && res.success) {
                    toast.success(res.message || `${selectedDoctor?.name || 'Doctor'} called bedside successfully.`);
                    if (onSuccess) onSuccess();
                    handleClose();
                } else {
                    toast.error(res?.message || 'Failed to call bedside doctor');
                }
            }
        } catch (err) {
            console.error('Error in doctor delegation flow:', err);
            toast.error(err?.response?.data?.message || err.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl border border-slate-100 shadow-2xl flex flex-col overflow-hidden">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-teal-50 border border-teal-100 text-teal-600">
                            <Users size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                Doctor Handover &amp; Cross-Consultation
                            </h3>
                            <p className="text-xs text-slate-400 font-medium">
                                Hand over primary inpatient care or summon a bedside specialist
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Flow Switcher Strip */}
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setActiveMode('transfer')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs font-bold transition cursor-pointer ${
                            activeMode === 'transfer'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                    >
                        <ArrowRightLeft size={15} />
                        <span>1. Full IPD Case Transfer (Shift Handover)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveMode('bedside')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs font-bold transition cursor-pointer ${
                            activeMode === 'bedside'
                                ? 'bg-teal-600 text-white shadow-xs'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                    >
                        <Stethoscope size={15} />
                        <span>2. Call Secondary Doctor Bedside (Opinion)</span>
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Notice Card for Active Mode */}
                    {activeMode === 'transfer' ? (
                        <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-2xl text-xs text-indigo-950 flex items-start gap-2.5">
                            <ArrowRightLeft size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                            <span>
                                <strong>Case Transfer:</strong> Hands over lead attending responsibility to another doctor (e.g. shift change). The target doctor must accept before duty transfers.
                            </span>
                        </div>
                    ) : (
                        <div className="p-3.5 bg-teal-50/70 border border-teal-200 rounded-2xl text-xs text-teal-950 flex items-start gap-2.5">
                            <Stethoscope size={16} className="text-teal-600 shrink-0 mt-0.5" />
                            <span>
                                <strong>Bedside Cross-Consult:</strong> Summons a specialist to the patient&apos;s bed while you remain the primary attending doctor.
                            </span>
                        </div>
                    )}

                    {/* Available Doctors Search Strip */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                Select Available On-Duty Doctor
                            </label>
                            <span className="text-[11px] font-semibold text-slate-400">
                                {doctors.length} On-Duty Doctor(s) Available
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-8 relative">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by doctor name, speciality, or qualification..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                                />
                            </div>

                            <div className="sm:col-span-4">
                                <input
                                    type="text"
                                    placeholder="Filter by Speciality (e.g. Diabetology)..."
                                    value={specialityFilter}
                                    onChange={(e) => setSpecialityFilter(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Doctors List Grid */}
                    <div className="space-y-2">
                        {loadingDoctors ? (
                            <div className="p-8 text-center flex flex-col items-center justify-center bg-slate-50/60 rounded-2xl border border-slate-200">
                                <RefreshCw className="animate-spin text-teal-600 mb-2" size={24} />
                                <span className="text-xs font-bold text-slate-600">Checking on-duty doctors...</span>
                            </div>
                        ) : doctors.length === 0 ? (
                            <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 space-y-1">
                                <Users size={24} className="mx-auto text-slate-400" />
                                <h4 className="text-xs font-black text-slate-700">No Eligible Clinic Doctors Found</h4>
                                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                                    No other active on-duty doctors match your criteria right now.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
                                {doctors.map((doc) => {
                                    const isSelected = selectedDoctorId === doc._id;
                                    const isAlreadyAdded = doc.isAlreadyAddedOnCase;

                                    return (
                                        <div
                                            key={doc._id}
                                            onClick={() => handleSelectDoctor(doc)}
                                            className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between cursor-pointer ${
                                                isAlreadyAdded
                                                    ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                                                    : isSelected
                                                    ? activeMode === 'transfer'
                                                        ? 'bg-indigo-50/80 border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                                                        : 'bg-teal-50/80 border-teal-500 ring-2 ring-teal-500/20 shadow-xs'
                                                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center text-white text-sm font-black shrink-0 overflow-hidden">
                                                    {doc.profileImage ? (
                                                        <img src={doc.profileImage} alt={doc.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span>{doc.name ? doc.name.charAt(0) : 'D'}</span>
                                                    )}
                                                </div>

                                                <div className="space-y-0.5">
                                                    <div className="flex items-center gap-1.5">
                                                        <strong className="text-xs font-black text-slate-900 block truncate">
                                                            {doc.name}
                                                        </strong>
                                                        {isSelected && (
                                                            <CheckCircle2
                                                                size={13}
                                                                className={activeMode === 'transfer' ? 'text-indigo-600' : 'text-teal-600'}
                                                            />
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] font-bold text-slate-600 block">
                                                        {doc.speciality || 'Specialist'}
                                                    </span>
                                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                                                        <span>{doc.qualification || 'MBBS'}</span>
                                                        <span>•</span>
                                                        <span>{doc.experienceYears ?? 0} Yrs Exp</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <span className="font-mono font-black text-xs text-slate-900 block">
                                                    ₹{doc.fees?.clinic ?? 0}
                                                </span>
                                                {isAlreadyAdded && (
                                                    <span className="inline-block mt-1 text-[9px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                                        On Case
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Selected Doctor Confirmation */}
                    {selectedDoctor && (
                        <div
                            className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                                activeMode === 'transfer' ? 'bg-indigo-50 border-indigo-200' : 'bg-teal-50 border-teal-200'
                            }`}
                        >
                            <span className="font-bold text-slate-900">
                                Target Doctor: <strong>{selectedDoctor.name}</strong> ({selectedDoctor.speciality})
                            </span>
                            <span className="font-mono font-black text-slate-800">
                                Cabin: {selectedDoctor.cabinNumber || 'On-Duty'}
                            </span>
                        </div>
                    )}

                    {/* Priority Selector */}
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                            Priority Level
                        </label>
                        <div className="flex items-center gap-2">
                            {[
                                { id: 'Routine', label: 'Routine', color: 'bg-indigo-600 text-white' },
                                { id: 'Urgent', label: 'Urgent', color: 'bg-amber-600 text-white' },
                                { id: 'Emergency', label: 'Emergency', color: 'bg-rose-600 text-white' }
                            ].map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setPriority(p.id)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                                        priority === p.id
                                            ? `${p.color} border-transparent shadow-xs`
                                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Dynamic Inputs Based on Flow */}
                    {activeMode === 'transfer' ? (
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Handover / Transfer Reason <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                rows={3}
                                value={transferReason}
                                onChange={(e) => setTransferReason(e.target.value)}
                                placeholder="e.g., Shift ending, handing over post-op diabetic management..."
                                required
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 resize-none"
                            />
                        </div>
                    ) : (
                        <div className="space-y-3.5">
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Bedside Request Reason <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={2}
                                    value={bedsideReason}
                                    onChange={(e) => setBedsideReason(e.target.value)}
                                    placeholder="e.g., Bedside endocrinology consultation for sliding-scale insulin..."
                                    required
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                                    Patient Condition at Time of Request
                                </label>
                                <div className="flex items-center gap-2">
                                    {['Stable', 'Guarded', 'Critical'].map((cond) => (
                                        <button
                                            key={cond}
                                            type="button"
                                            onClick={() => setPatientCondition(cond)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                                                patientCondition === cond
                                                    ? 'bg-slate-900 text-white border-transparent'
                                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                            }`}
                                        >
                                            {cond}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition border border-slate-200 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || !selectedDoctorId}
                            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50 ${
                                activeMode === 'transfer'
                                    ? 'bg-indigo-600 hover:bg-indigo-700'
                                    : 'bg-teal-600 hover:bg-teal-700'
                            }`}
                        >
                            {submitting && <RefreshCw size={13} className="animate-spin" />}
                            <span>
                                {submitting
                                    ? 'Processing...'
                                    : activeMode === 'transfer'
                                    ? 'Initiate Case Transfer'
                                    : 'Summon Bedside Doctor'}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}