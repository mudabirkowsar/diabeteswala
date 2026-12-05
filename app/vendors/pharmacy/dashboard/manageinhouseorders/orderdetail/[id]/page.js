"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Stethoscope,
    User,
    CheckCircle2,
    XCircle,
    Save,
    UploadCloud,
    FileText,
    AlertCircle,
    Receipt,
    RefreshCw,
    CreditCard,
    DollarSign,
    CheckSquare,
    Square
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Pharmacy API Service import
import PharmacyAPI from '../../../../../../services/PharmacyVendorAPI';

export default function DoctorReferralDetailPage() {
    const params = useParams();
    const router = useRouter();
    const appointmentId = params?.id;

    // --- State ---
    const [loading, setLoading] = useState(true);
    const [referralData, setReferralData] = useState(null);
    const [medicines, setMedicines] = useState([]);
    const [pharmacyNotes, setPharmacyNotes] = useState('');
    const [overallMedicineNote, setOverallMedicineNote] = useState('');

    // Payment Form State
    const [paymentMode, setPaymentMode] = useState('Online'); // 'Online' | 'Offline'
    const [paymentNotemessage, setPaymentNotemessage] = useState('');
    const [paymentStatus, setPaymentStatus] = useState('Paid'); // 'Paid' | 'Pending'

    // Bill / Invoice Upload Files
    const [billFiles, setBillFiles] = useState([]);

    // Action Loaders
    const [saving, setSaving] = useState(false);
    const [dispensing, setDispensing] = useState(false);

    // Reject Modal State
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    // --- Fetch Details ---
    const fetchDetails = async () => {
        try {
            setLoading(true);
            const res = await PharmacyAPI.getClinicPharmacyDoctorReferralDetails(appointmentId);
            if (res.success && res.data) {
                const data = res.data;
                setReferralData(data);
                const ref = data.clinicPharmacyReferral || {};
                
                // Initialize medicines with defaults
                setMedicines(
                    ref.medicines?.map((m) => ({
                        ...m,
                        unitPrice: m.unitPrice ?? 0,
                        quantity: m.quantity ?? 1,
                        isTicked: m.isTicked !== undefined ? m.isTicked : (m.isAvailable !== undefined ? m.isAvailable : true),
                        medicineNote: m.medicineNote || ''
                    })) || []
                );

                setPharmacyNotes(ref.notes || '');
                setOverallMedicineNote(ref.medicineNote || '');
                setPaymentMode(ref.paymentMode || 'Online');
                setPaymentNotemessage(ref.paymentNotemessage || '');
                setPaymentStatus(ref.paymentStatus || 'Paid');
            }
        } catch (error) {
            console.error('Fetch detail error:', error);
            toast.error(error?.response?.data?.message || 'Failed to load referral details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (appointmentId) {
            fetchDetails();
        }
    }, [appointmentId]);

    // --- Toggle Medicine Availability (isTicked) ---
    const handleToggleAvailability = async (index, medicineRow) => {
        const nextState = !medicineRow.isTicked;

        // Local state update immediately
        setMedicines((prev) => {
            const next = [...prev];
            next[index] = {
                ...next[index],
                isTicked: nextState,
                // Prefill note if marking unavailable and no note exists
                medicineNote: !nextState && !next[index].medicineNote 
                    ? `${next[index].name} not available in clinic pharmacy` 
                    : next[index].medicineNote
            };
            return next;
        });

        // If the entry already has an _id or medicineId, sync via single toggle API
        const entryId = medicineRow._id || medicineRow.medicineId;
        if (entryId) {
            try {
                await PharmacyAPI.toggleMedicineAvailability(appointmentId, entryId, {
                    isTicked: nextState,
                    medicineNote: !nextState ? `${medicineRow.name} not available in clinic pharmacy` : '',
                    unitPrice: Number(medicineRow.unitPrice) || 0
                });
            } catch (err) {
                console.error('Toggle availability error:', err);
            }
        }
    };

    // Update individual medicine fields (Price, Quantity, Note)
    const handleMedicineFieldChange = (index, field, value) => {
        setMedicines((prev) => {
            const next = [...prev];
            next[index] = {
                ...next[index],
                [field]: field === 'unitPrice' || field === 'quantity' ? Number(value) || 0 : value
            };
            return next;
        });
    };

    // Live Calculation: only sums ticked items
    const totalBillingAmount = useMemo(() => {
        return medicines.reduce((acc, curr) => {
            if (curr.isTicked) {
                return acc + (curr.unitPrice || 0) * (curr.quantity || 1);
            }
            return acc;
        }, 0);
    }, [medicines]);

    // Available vs Unavailable Counts
    const availableCount = useMemo(() => medicines.filter((m) => m.isTicked).length, [medicines]);
    const unavailableCount = useMemo(() => medicines.filter((m) => !m.isTicked).length, [medicines]);

    // Auto-compose overall medicine note when items are unavailable
    useEffect(() => {
        const unav = medicines.filter((m) => !m.isTicked);
        if (unav.length > 0 && !overallMedicineNote) {
            setOverallMedicineNote(`${unav.map((m) => m.name).join(', ')} clinic pharmacy me available nahi hai.`);
        }
    }, [medicines, overallMedicineNote]);

    // --- Save Draft / Payment & Dispensed Details (POST) ---
    const handleSaveMedicinesAndPayment = async (targetStatus = 'Sent') => {
        try {
            setSaving(true);
            const payload = {
                medicines: medicines.map((m) => ({
                    ...(m._id && { _id: m._id }),
                    ...(m.medicineId && { medicineId: m.medicineId }),
                    name: m.name,
                    unitPrice: Number(m.unitPrice) || 0,
                    quantity: Number(m.quantity) || 1,
                    isTicked: Boolean(m.isTicked),
                    medicineNote: m.medicineNote || '',
                    saltComposition: m.saltComposition || '',
                    packaging: m.packaging || '',
                    doseInterval: m.doseInterval || '',
                    duration: m.duration || '',
                    dispenseQuantity: m.dispenseQuantity || '',
                    instructions: m.instructions || ''
                })),
                medicineNote: overallMedicineNote,
                paymentMode: paymentMode,
                paymentNotemessage: paymentNotemessage,
                paymentStatus: paymentStatus,
                notes: pharmacyNotes,
                status: targetStatus
            };

            let dataToSend = payload;
            if (billFiles.length > 0) {
                const formData = new FormData();
                formData.append('medicines', JSON.stringify(payload.medicines));
                formData.append('medicineNote', payload.medicineNote);
                formData.append('paymentMode', payload.paymentMode);
                formData.append('paymentNotemessage', payload.paymentNotemessage);
                formData.append('paymentStatus', payload.paymentStatus);
                formData.append('notes', payload.notes);
                formData.append('status', payload.status);
                billFiles.forEach((file) => {
                    formData.append('clinicalReports', file);
                });
                dataToSend = formData;
            }

            const res = await PharmacyAPI.savePharmacyMedicinesAndPayment(appointmentId, dataToSend);
            if (res.success) {
                toast.success(res.message || 'Medicines, availability & payment saved!');
                setBillFiles([]);
                fetchDetails();
                return true;
            }
        } catch (error) {
            console.error('Save error:', error);
            toast.error(error?.response?.data?.message || 'Failed to save pharmacy details');
            return false;
        } finally {
            setSaving(false);
        }
    };

    // --- Complete Dispensation & Handover ---
    const handleMarkDispensed = async () => {
        try {
            setDispensing(true);
            // Save medicines & payment with status 'Dispensed'
            const saved = await handleSaveMedicinesAndPayment('Dispensed');
            if (!saved) return;

            // Notify & finalize status
            const res = await PharmacyAPI.updatePharmacyReferralStatus(appointmentId, {
                status: 'Dispensed',
                notes: pharmacyNotes || 'Medicines handed over to patient with invoice.'
            });

            if (res.success) {
                toast.success('Order marked as Dispensed successfully!');
                router.push('/vendors/pharmacy/dashboard/manageinhouseorders');
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to finalize dispense');
        } finally {
            setDispensing(false);
        }
    };

    // --- Accept / Reject Actions ---
    const handleAcceptReferral = async () => {
        try {
            const res = await PharmacyAPI.respondToPharmacyDoctorReferral(appointmentId, {
                action: 'Accept',
                notes: pharmacyNotes || 'Accepted at pharmacy counter'
            });
            if (res.success) {
                toast.success('Referral Accepted!');
                fetchDetails();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error accepting referral');
        }
    };

    const handleRejectReferral = async () => {
        if (!rejectReason.trim()) {
            return toast.error('Rejection reason is required');
        }
        try {
            const res = await PharmacyAPI.respondToPharmacyDoctorReferral(appointmentId, {
                action: 'Reject',
                rejectionReason: rejectReason.trim()
            });
            if (res.success) {
                toast.success('Referral rejected');
                router.push('/vendors/pharmacy/dashboard/manageinhouseorders');
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error rejecting referral');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="text-center space-y-3">
                    <RefreshCw size={32} className="animate-spin text-[#3d3f96] mx-auto" />
                    <p className="text-xs font-bold text-slate-500">Loading prescription & billing details...</p>
                </div>
            </div>
        );
    }

    if (!referralData) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
                <div className="text-center space-y-3">
                    <AlertCircle size={36} className="text-rose-500 mx-auto" />
                    <h2 className="text-base font-bold text-slate-800">Referral Request Not Found</h2>
                    <button
                        onClick={() => router.back()}
                        className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const patient = referralData.patients?.[0] || referralData.userId || {};
    const doctor = referralData.doctorId || referralData.clinicPharmacyReferral?.sentBy || {};
    const referral = referralData.clinicPharmacyReferral || {};
    const isDispensed = referral.status === 'Dispensed';

    return (
        <div className="min-h-screen text-slate-800 antialiased">
            <Toaster position="top-right" />

            <div className="max-w-7xl mx-auto space-y-6">

                {/* --- TOP BAR --- */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer self-start"
                    >
                        <ArrowLeft size={16} />
                        Back to Doctor Referrals
                    </button>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="px-3 py-1 rounded-xl text-xs font-black bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                            Token: {referralData.formattedToken || '---'}
                        </span>
                        <span
                            className={`px-3 py-1 rounded-xl text-xs font-black ${
                                isDispensed
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                        >
                            Status: {referral.status || 'Sent'}
                        </span>
                    </div>
                </div>

                {/* --- CLINICAL & APPOINTMENT OVERVIEW CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    {/* Patient Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <User size={14} className="text-[#3d3f96]" />
                            Patient Information
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">{patient.patientName || patient.name || 'N/A'}</h3>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                                {patient.patientAge || patient.age} Years • {patient.gender || 'Not specified'}
                            </p>
                            <p className="text-xs text-slate-600 font-bold mt-1">Phone: {patient.phone || referralData.userId?.phone || 'N/A'}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                            <span>Booking ID:</span>
                            <span className="font-bold text-slate-700">#{referralData.bookingId}</span>
                        </div>
                    </div>

                    {/* Attending Doctor Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <Stethoscope size={14} className="text-[#3d3f96]" />
                            Prescribing Doctor
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">{doctor.name || 'Attending Doctor'}</h3>
                            <p className="text-xs text-indigo-600 font-bold mt-0.5">
                                {doctor.speciality || 'General Medicine'} {doctor.qualification ? `(${doctor.qualification})` : ''}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">Cabin: {doctor.cabinNumber || 'OPD'}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                            <span>Date & Time:</span>
                            <span className="font-bold text-slate-700">{referralData.appointmentTime || 'Today'}</span>
                        </div>
                    </div>

                    {/* Clinical Summary & Notes */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
                            <FileText size={14} className="text-[#3d3f96]" />
                            Diagnosis & Advice
                        </div>
                        <div className="text-xs space-y-1">
                            <div>
                                <span className="text-slate-400">Diagnosis: </span>
                                <span className="font-bold text-slate-800">
                                    {referralData.clinicalSummary?.diagnosis ||
                                        referral.prescriptionId?.diagnosis?.join(', ') ||
                                        'None recorded'}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400">Advice: </span>
                                <span className="text-slate-600">
                                    {referral.prescriptionId?.adviceGiven || referralData.clinicalSummary?.doctorSuggestions || 'Take as advised'}
                                </span>
                            </div>
                            {referral.notes && (
                                <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium mt-2">
                                    <strong>Doctor Note:</strong> {referral.notes}
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* --- ACCEPT / REJECT BANNER (IF PENDING) --- */}
                {referral.acceptanceStatus === 'Pending' && !isDispensed && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <AlertCircle size={20} className="text-amber-600 shrink-0" />
                            <div>
                                <h4 className="text-xs font-black text-amber-900">Referral Acceptance Pending</h4>
                                <p className="text-xs text-amber-700">Please confirm if you accept this prescription fulfillment.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleAcceptReferral}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                            >
                                Accept Order
                            </button>
                            <button
                                onClick={() => setIsRejectOpen(true)}
                                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                )}

                {/* --- PRESCRIBED MEDICINES: TICK/UNTICK AVAILABILITY TABLE --- */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-black text-slate-900">Doctor Prescribed Medicines</h3>
                            <p className="text-xs text-slate-500">
                                Tick available medicines to include in billing. Unticked medicines stay in the prescription with ₹0 charge and an availability note.
                            </p>
                        </div>

                        {/* Summary Badges */}
                        <div className="flex items-center gap-2 text-xs font-bold">
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {availableCount} Available
                            </span>
                            {unavailableCount > 0 && (
                                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-[#EB333C] border border-rose-200">
                                    {unavailableCount} Unavailable
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-[11px] font-black uppercase text-slate-500 border-b border-slate-200">
                                    <th className="py-3 px-4 w-12 text-center">Available</th>
                                    <th className="py-3 px-4">Medicine Details</th>
                                    <th className="py-3 px-4">Dosage / Schedule</th>
                                    <th className="py-3 px-4 w-24">Dispense Qty</th>
                                    <th className="py-3 px-4 w-24">Quantity</th>
                                    <th className="py-3 px-4 w-28">Unit Price (₹)</th>
                                    <th className="py-3 px-4 text-right">Total (₹)</th>
                                    <th className="py-3 px-4 w-60">Availability Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {medicines.map((row, idx) => {
                                    const isAvailable = Boolean(row.isTicked);
                                    const rowTotal = isAvailable ? (row.unitPrice || 0) * (row.quantity || 1) : 0;

                                    return (
                                        <tr
                                            key={row._id || row.medicineId || idx}
                                            className={`transition-colors ${
                                                isAvailable ? 'hover:bg-slate-50/70' : 'bg-rose-50/20 text-slate-400'
                                            }`}
                                        >
                                            {/* Tick/Untick Checkbox */}
                                            <td className="py-3.5 px-4 text-center">
                                                <button
                                                    type="button"
                                                    disabled={isDispensed}
                                                    onClick={() => handleToggleAvailability(idx, row)}
                                                    className="cursor-pointer text-[#3d3f96] disabled:cursor-not-allowed"
                                                    title={isAvailable ? 'Click to mark unavailable' : 'Click to mark available'}
                                                >
                                                    {isAvailable ? (
                                                        <CheckSquare size={18} className="text-[#3d3f96]" />
                                                    ) : (
                                                        <Square size={18} className="text-slate-300" />
                                                    )}
                                                </button>
                                            </td>

                                            {/* Medicine Details */}
                                            <td className="py-3.5 px-4 font-bold text-slate-800">
                                                <div className={!isAvailable ? 'line-through text-slate-400' : ''}>
                                                    {row.name}
                                                </div>
                                                {row.saltComposition && (
                                                    <div className="text-[11px] text-slate-400 font-normal">{row.saltComposition}</div>
                                                )}
                                                {row.packaging && (
                                                    <div className="text-[10px] text-indigo-600 font-semibold">{row.packaging}</div>
                                                )}
                                            </td>

                                            {/* Dose Schedule */}
                                            <td className="py-3.5 px-4 text-slate-600">
                                                <div className="font-semibold">{row.doseInterval || row.dose || '1-0-1'}</div>
                                                <div className="text-[11px] text-slate-400">
                                                    {row.duration || '5 Days'} • {row.instructions || 'After meals'}
                                                </div>
                                            </td>

                                            {/* Dispense Label */}
                                            <td className="py-3.5 px-4 text-slate-600">
                                                {row.dispenseQuantity || '---'}
                                            </td>

                                            {/* Quantity Input */}
                                            <td className="py-3.5 px-4">
                                                {isDispensed || !isAvailable ? (
                                                    <span className="font-bold text-slate-800">{row.quantity}</span>
                                                ) : (
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        value={row.quantity}
                                                        onChange={(e) => handleMedicineFieldChange(idx, 'quantity', e.target.value)}
                                                        className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                                    />
                                                )}
                                            </td>

                                            {/* Unit Price */}
                                            <td className="py-3.5 px-4">
                                                {isDispensed || !isAvailable ? (
                                                    <span className="font-bold text-slate-800">₹{row.unitPrice}</span>
                                                ) : (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min={0}
                                                        value={row.unitPrice}
                                                        onChange={(e) => handleMedicineFieldChange(idx, 'unitPrice', e.target.value)}
                                                        className="w-20 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                                    />
                                                )}
                                            </td>

                                            {/* Line Total */}
                                            <td className="py-3.5 px-4 text-right font-black">
                                                <span className={isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'}>
                                                    ₹{rowTotal.toFixed(2)}
                                                </span>
                                            </td>

                                            {/* Per-Medicine Note */}
                                            <td className="py-3.5 px-4">
                                                {isDispensed ? (
                                                    <span className="text-slate-500 italic text-[11px]">{row.medicineNote || '---'}</span>
                                                ) : (
                                                    <input
                                                        type="text"
                                                        placeholder={!isAvailable ? 'Reason (e.g. out of stock)...' : 'Remarks...'}
                                                        value={row.medicineNote || ''}
                                                        onChange={(e) => handleMedicineFieldChange(idx, 'medicineNote', e.target.value)}
                                                        className={`w-full px-2 py-1 rounded-lg border text-xs focus:outline-none ${
                                                            !isAvailable
                                                                ? 'border-rose-200 bg-rose-50/40 text-[#EB333C] focus:border-[#EB333C]'
                                                                : 'border-slate-200 text-slate-700 focus:border-[#3d3f96]'
                                                        }`}
                                                    />
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Total Summary Footer */}
                    <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="text-xs text-slate-500 font-medium">
                            Total Prescribed: <span className="font-bold text-slate-800">{medicines.length}</span> (
                            <span className="text-emerald-700 font-bold">{availableCount} Ticked / Billed</span>,{' '}
                            <span className="text-rose-600 font-bold">{unavailableCount} Unticked</span>)
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pharmacy Grand Total:</span>
                            <span className="text-xl font-black text-[#3d3f96]">₹{totalBillingAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* --- PAYMENT & OVERALL MEDICINE NOTE --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Counter Payment Details */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
                            <CreditCard size={15} className="text-[#3d3f96]" />
                            Counter Payment Details
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">Payment Mode</label>
                                <select
                                    disabled={isDispensed}
                                    value={paymentMode}
                                    onChange={(e) => setPaymentMode(e.target.value)}
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
                                >
                                    <option value="Online">Online (UPI / Card / NetBanking)</option>
                                    <option value="Offline">Offline (Cash at Counter)</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">Payment Status</label>
                                <select
                                    disabled={isDispensed}
                                    value={paymentStatus}
                                    onChange={(e) => setPaymentStatus(e.target.value)}
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
                                >
                                    <option value="Paid">Paid</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-[11px] font-bold text-slate-500 block mb-1">Payment Note / Reference</label>
                            <input
                                type="text"
                                disabled={isDispensed}
                                value={paymentNotemessage}
                                onChange={(e) => setPaymentNotemessage(e.target.value)}
                                placeholder="e.g. Paid ₹180 via PhonePe UPI Ref #8899112233..."
                                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
                            />
                        </div>
                    </div>

                    {/* Overall Unavailable Medicine Note */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
                            <AlertCircle size={15} className="text-[#EB333C]" />
                            Unavailable Medicines Note (Patient & Doctor Notification)
                        </div>

                        <textarea
                            rows={3}
                            disabled={isDispensed}
                            value={overallMedicineNote}
                            onChange={(e) => setOverallMedicineNote(e.target.value)}
                            placeholder="Overall explanation regarding any medicines not available in the clinic pharmacy..."
                            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EB333C] disabled:bg-slate-50"
                        />
                        <p className="text-[11px] text-slate-400">
                            This message will be visible to both the attending doctor and patient on their prescription summary.
                        </p>
                    </div>

                </div>

                {/* --- BILL ATTACHMENT & GENERAL PHARMACY REMARKS --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Notes */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
                            General Pharmacy Remarks
                        </label>
                        <textarea
                            rows={3}
                            disabled={isDispensed}
                            value={pharmacyNotes}
                            onChange={(e) => setPharmacyNotes(e.target.value)}
                            placeholder="Add counter remarks, batch instructions, or handover notes..."
                            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
                        />
                    </div>

                    {/* Attach Invoice / Bill */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
                            Upload Counter Bill / Receipt (PDF or Image)
                        </label>

                        {!isDispensed ? (
                            <div>
                                <label className="border-2 border-dashed border-slate-200 hover:border-indigo-300 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-slate-50 hover:bg-indigo-50/20">
                                    <UploadCloud size={24} className="text-[#3d3f96]" />
                                    <span className="text-xs font-bold text-slate-600">
                                        Click to attach bill files (up to 10 files)
                                    </span>
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*,application/pdf"
                                        onChange={(e) => setBillFiles(Array.from(e.target.files || []))}
                                        className="hidden"
                                    />
                                </label>
                                {billFiles.length > 0 && (
                                    <div className="mt-2 text-xs font-bold text-emerald-600">
                                        {billFiles.length} file(s) selected to upload.
                                    </div>
                                )}
                            </div>
                        ) : null}

                        {referralData.clinicalSummary?.uploadedReports?.length > 0 && (
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-400">Attached Reports / Invoices:</span>
                                <div className="flex flex-wrap gap-2">
                                    {referralData.clinicalSummary.uploadedReports.map((fileUrl, index) => (
                                        <a
                                            key={index}
                                            href={fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
                                        >
                                            <Receipt size={12} />
                                            Invoice #{index + 1}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                </div>

                {/* --- FOOTER ACTION BUTTONS --- */}
                {!isDispensed && (
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            onClick={() => handleSaveMedicinesAndPayment('Sent')}
                            disabled={saving}
                            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                        >
                            {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                            Save Availability & Payment
                        </button>

                        <button
                            onClick={handleMarkDispensed}
                            disabled={dispensing}
                            className="px-6 py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#343580] text-white font-black text-xs flex items-center gap-2 shadow-md shadow-indigo-100 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                        >
                            {dispensing ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={16} />}
                            Mark Dispensed & Handover
                        </button>
                    </div>
                )}

            </div>

            {/* --- REJECT MODAL --- */}
            {isRejectOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2 text-[#EB333C]">
                            <AlertCircle size={20} />
                            <h3 className="text-base font-black text-slate-900">Reject Doctor Referral</h3>
                        </div>

                        <p className="text-xs text-slate-500">
                            Rejection requires a mandatory reason and will cancel the prescription referral.
                        </p>

                        <textarea
                            rows={3}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Reason for rejecting this pharmacy request..."
                            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EB333C]"
                        />

                        <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                                onClick={() => setIsRejectOpen(false)}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRejectReferral}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#EB333C] text-white hover:bg-red-700 cursor-pointer"
                            >
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}