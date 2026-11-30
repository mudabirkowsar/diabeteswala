"use client";

import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
    UserCheck,
    X,
    Search,
    Stethoscope,
    CheckCircle2,
    RefreshCw,
    AlertTriangle,
    ShieldAlert,
    Building2,
    Clock,
    User
} from 'lucide-react';

import ClinicDoctorAPI from '../../../../../../services/ClinicDoctorAPI';

export default function ReferToDoctor({
    isOpen,
    onClose,
    appointmentId,
    defaultClinicalNotes = '',
    onSuccess
}) {
    // Doctors Catalog State
    const [doctors, setDoctors] = useState([]);
    const [loadingDoctors, setLoadingDoctors] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [specialityFilter, setSpecialityFilter] = useState('');

    // Referral Form State
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [priority, setPriority] = useState('Routine'); // 'Routine' | 'Urgent' | 'Emergency'
    const [reason, setReason] = useState('');
    const [clinicalNotes, setClinicalNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Populate default clinical notes if provided
    useEffect(() => {
        if (defaultClinicalNotes) {
            setClinicalNotes(defaultClinicalNotes);
        }
    }, [defaultClinicalNotes]);

    // Fetch Available Clinic Doctors
    const fetchAvailableDoctors = useCallback(async () => {
        if (!isOpen) return;
        setLoadingDoctors(true);
        try {
            const params = {
                appointmentId
            };
            if (searchQuery.trim()) params.search = searchQuery.trim();
            if (specialityFilter.trim()) params.speciality = specialityFilter.trim();

            const response = await ClinicDoctorAPI.getAvailableDoctorsForReferral(params);

            if (response && response.success) {
                setDoctors(response.data || []);
            } else {
                setDoctors([]);
            }
        } catch (err) {
            console.error("Error retrieving available doctors for referral:", err);
            toast.error(err?.response?.data?.message || err.message || "Failed to load clinic doctors");
            setDoctors([]);
        } finally {
            setLoadingDoctors(false);
        }
    }, [isOpen, appointmentId, searchQuery, specialityFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAvailableDoctors();
        }, 300);
        return () => clearTimeout(timer);
    }, [fetchAvailableDoctors]);

    if (!isOpen) return null;

    // Handle Doctor Selection
    const handleSelectDoctor = (doctor) => {
        if (doctor.isAlreadyAddedOnCase) {
            toast.error(`${doctor.name} is already involved on this case.`);
            return;
        }
        setSelectedDoctorId(doctor._id);
        setSelectedDoctor(doctor);
    };

    // Submit Referral Request
    const handleSubmitReferral = async (e) => {
        e.preventDefault();

        if (!selectedDoctorId) {
            toast.error("Please select a clinic doctor to refer the patient to.");
            return;
        }

        if (!reason.trim()) {
            toast.error("Please provide a clinical reason for the referral.");
            return;
        }

        setSubmitting(true);
        try {
            const referralPayload = {
                referredToDoctorId: selectedDoctorId,
                reason: reason.trim(),
                clinicalNotes: clinicalNotes.trim(),
                priority
            };

            const response = await ClinicDoctorAPI.referPatientToAnotherDoctor(
                appointmentId,
                referralPayload
            );

            if (response && response.success) {
                toast.success(
                    response.message ||
                    `Patient referred to ${selectedDoctor?.name || 'doctor'}. Request routed to Reception!`
                );
                if (onSuccess) onSuccess();
                handleCloseModal();
            } else {
                toast.error(response?.message || "Failed to submit referral request.");
            }
        } catch (err) {
            console.error("Error submitting doctor referral:", err);
            toast.error(
                err?.response?.data?.message || err.message || "Failed to refer patient to doctor."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleCloseModal = () => {
        setSelectedDoctorId('');
        setSelectedDoctor(null);
        setReason('');
        setClinicalNotes('');
        setPriority('Routine');
        setSearchQuery('');
        setSpecialityFilter('');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl border border-slate-100 shadow-2xl flex flex-col overflow-hidden">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-teal-50 border border-teal-100 text-teal-600">
                            <UserCheck size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                Refer Patient to Another Clinic Doctor
                            </h3>
                            <p className="text-xs text-slate-400 font-medium">
                                Cross-refer patient to an on-duty clinic colleague; routes directly to Clinic Reception for slot booking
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

                {/* Modal Body */}
                <form onSubmit={handleSubmitReferral} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Doctor Search & Filters */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                Select An Available Clinic Doctor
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

                    {/* Doctors List Cards */}
                    <div className="space-y-2">
                        {loadingDoctors ? (
                            <div className="p-8 text-center flex flex-col items-center justify-center bg-slate-50/60 rounded-2xl border border-slate-200">
                                <RefreshCw className="animate-spin text-teal-600 mb-2" size={24} />
                                <span className="text-xs font-bold text-slate-600">Checking on-duty doctors...</span>
                            </div>
                        ) : doctors.length === 0 ? (
                            <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 space-y-1">
                                <Stethoscope size={24} className="mx-auto text-slate-400" />
                                <h4 className="text-xs font-black text-slate-700">No Eligible Clinic Doctors Found</h4>
                                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                                    No other active, on-duty doctors in this clinic match your criteria right now.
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
                                                    ? 'bg-teal-50/70 border-teal-500 ring-2 ring-teal-500/20 shadow-xs'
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
                                                        <strong className="text-xs font-black text-slate-900 block">
                                                            {doc.name}
                                                        </strong>
                                                        {isSelected && (
                                                            <CheckCircle2 size={13} className="text-teal-600 shrink-0" />
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] font-bold text-teal-800 block">
                                                        {doc.speciality || 'Specialist'}
                                                    </span>
                                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                                                        <span>{doc.qualification || 'MBBS'}</span>
                                                        <span>•</span>
                                                        <span>{doc.experienceYears || 0} Yrs Exp</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <span className="font-mono font-black text-xs text-slate-900 block">
                                                    ₹{doc.fees?.clinic || 0}
                                                </span>
                                                <span className="text-[9px] font-bold text-slate-400 block uppercase">
                                                    OPD Fee
                                                </span>
                                                {isAlreadyAdded && (
                                                    <span className="inline-block mt-1 text-[9px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-1 py-0.2 rounded">
                                                        Added
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Selected Colleague Confirmation Banner */}
                    {selectedDoctor && (
                        <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-2xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                                <Stethoscope size={16} className="text-teal-700 shrink-0" />
                                <span className="text-teal-950 font-bold">
                                    Target Colleague: <strong>{selectedDoctor.name}</strong> ({selectedDoctor.speciality})
                                </span>
                            </div>
                            <span className="font-mono font-black text-teal-900">
                                Consultation Fee: ₹{selectedDoctor.fees?.clinic || 0}
                            </span>
                        </div>
                    )}

                    {/* Referral Priority Radio Strip */}
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                            Referral Priority Level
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

                    {/* Reason for Referral */}
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                            Reason for Referral <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g., Need endocrinologist evaluation for uncontrolled HbA1c..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                        />
                    </div>

                    {/* Clinical Notes / Handover Handshake */}
                    <div>
                        <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                            Clinical Notes &amp; Handover Findings (Optional)
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Notes for the referred doctor (e.g., Patient on Metformin 500mg BD, fasting sugar 210 mg/dL, vitals stable)..."
                            value={clinicalNotes}
                            onChange={(e) => setClinicalNotes(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition resize-none"
                        />
                    </div>

                    {/* Reception Routing Notice */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-2.5 text-xs text-slate-500">
                        <Building2 size={16} className="text-teal-600 shrink-0 mt-0.5" />
                        <span>
                            Submitting will create a cross-referral request in the <strong>Clinic Reception queue</strong> with status <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] text-slate-700 font-mono">Pending-Clinic-Booking</code> for slot allocation and billing.
                        </span>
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
                            disabled={submitting || !selectedDoctorId}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 transition shadow-xs cursor-pointer disabled:opacity-50"
                        >
                            {submitting && <RefreshCw size={13} className="animate-spin" />}
                            <span>{submitting ? "Submitting..." : "Send Referral to Reception"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}