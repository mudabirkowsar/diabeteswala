"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import {
    ArrowLeft,
    BedDouble,
    Building2,
    CheckCircle2,
    Clock3,
    XCircle,
    Activity,
    Pill,
    FlaskConical,
    Users,
    CreditCard,
    HeartPulse,
    ShieldAlert,
    Printer,
    Download,
    Phone,
    Play,
    FileCheck,
    Stethoscope,
    UserCheck,
    ArrowRightLeft,
    Share2,
    Calendar,
    Clock,
    X,
    RefreshCw,
    LogOut,
    Check
} from 'lucide-react';

import ClinicDoctorAPI from '../../../../../../services/ClinicDoctorAPI';
import AddVitals from '../components/AddVitals';
import AddMedicines from '../components/AddMedicines';
import AddTests from '../components/AddTests';
import AddDoctor from '../components/AddDoctor';

export default function ClinicDoctorIpdCaseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

    const [caseData, setCaseData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Modal Visibility States
    const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
    const [isMedicinesModalOpen, setIsMedicinesModalOpen] = useState(false);
    const [isTestsModalOpen, setIsTestsModalOpen] = useState(false);
    const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
    const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);

    // Discharge Form State
    const [dischargeForm, setDischargeForm] = useState({
        diagnosis: '',
        investigation: '',
        treatmentResult: '',
        dischargeNote: '',
        conditionDuringAdmission: '',
        conditionDuringDischarge: ''
    });

    // Fetch IPD Case 360 Details
    const fetchCaseDetails = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const response = await ClinicDoctorAPI.getClinicDoctorIpdAppointmentDetails(id);
            if (response && response.success) {
                setCaseData(response.data);
                const summary = response.data?.clinicalSummary || {};
                setDischargeForm({
                    diagnosis: summary.diagnosis || '',
                    investigation: summary.investigation || '',
                    treatmentResult: summary.treatmentResult || 'Recovered well, stable for discharge',
                    dischargeNote: summary.dischargeNote || 'Continue medications as instructed and follow up in 7 days',
                    conditionDuringAdmission: summary.conditionDuringAdmission || 'Post-op observation',
                    conditionDuringDischarge: summary.conditionDuringDischarge || 'Stable, afebrile, vitals normal'
                });
            } else {
                toast.error(response?.message || 'Failed to load IPD admission details');
            }
        } catch (err) {
            console.error('Error fetching IPD case details:', err);
            toast.error(err?.response?.data?.message || err.message || 'Failed to retrieve case details');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchCaseDetails();
    }, [fetchCaseDetails]);

    // Step 3: Start IPD Inpatient Care
    const handleStartCare = async () => {
        const notes = window.prompt(
            'Enter admission start notes (optional):',
            `Patient admitted on Bed ${caseData?.bedNumber || ''}, starting inpatient care`
        );
        if (notes === null) return;

        setActionLoading(true);
        try {
            const res = await ClinicDoctorAPI.startIpdInpatientCare(id, notes);
            if (res && res.success) {
                toast.success(res.message || "Inpatient care started. Status is now 'In-Progress'");
                fetchCaseDetails();
            } else {
                toast.error(res?.message || 'Failed to start inpatient care');
            }
        } catch (err) {
            console.error('Start IPD care failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Could not start care');
        } finally {
            setActionLoading(false);
        }
    };

    // Step 12: Respond to Incoming Case Transfer (Target Doctor)
    const handleRespondToTransfer = async (action) => {
        let reason = '';
        let notes = '';
        if (action === 'Reject') {
            reason = window.prompt('Please enter the mandatory rejection reason:');
            if (!reason) {
                toast.error('Rejection reason is required');
                return;
            }
        } else {
            notes = window.prompt('Enter handover acceptance notes (optional):', 'Taking over inpatient care');
        }

        setActionLoading(true);
        try {
            const payload = action === 'Accept' ? { action: 'Accept', notes } : { action: 'Reject', reason };
            const res = await ClinicDoctorAPI.respondToIpdCaseTransfer(id, payload);
            if (res && res.success) {
                toast.success(res.message || `Transfer ${action.toLowerCase()}ed successfully`);
                fetchCaseDetails();
            } else {
                toast.error(res?.message || 'Failed to respond to transfer');
            }
        } catch (err) {
            console.error('Respond transfer failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Error processing response');
        } finally {
            setActionLoading(false);
        }
    };

    // Step 14: Respond to Incoming Bedside Request (Secondary Doctor)
    const handleRespondToBedside = async (action) => {
        let rejectionReason = '';
        if (action === 'Reject') {
            rejectionReason = window.prompt('Please enter the mandatory rejection reason:');
            if (!rejectionReason) {
                toast.error('Rejection reason is required');
                return;
            }
        }

        setActionLoading(true);
        try {
            const payload = action === 'Accept' ? { action: 'Accept' } : { action: 'Reject', rejectionReason };
            const res = await ClinicDoctorAPI.respondToBedsideRequest(id, payload);
            if (res && res.success) {
                toast.success(res.message || `Bedside request ${action.toLowerCase()}ed`);
                fetchCaseDetails();
            } else {
                toast.error(res?.message || 'Failed to respond to bedside request');
            }
        } catch (err) {
            console.error('Bedside response failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Error responding to bedside request');
        } finally {
            setActionLoading(false);
        }
    };

    // Step 16: Complete IPD Treatment (Moves to Discharge-Pending)
    const handleCompleteDischarge = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const res = await ClinicDoctorAPI.completeIpdTreatment(id, dischargeForm);
            if (res && res.success) {
                toast.success(res.message || "Treatment completed! Case moved to 'Discharge-Pending'.");
                setIsDischargeModalOpen(false);
                fetchCaseDetails();
            } else {
                toast.error(res?.message || 'Failed to complete IPD treatment');
            }
        } catch (err) {
            console.error('Complete IPD treatment failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Could not complete treatment');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-purple-50/20 flex flex-col items-center justify-center p-6 text-center">
                <BedDouble size={44} className="text-purple-600 animate-pulse mb-3" />
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                    Retrieving IPD Inpatient 360° Dossier...
                </h2>
                <p className="text-xs text-slate-400 mt-1">Connecting ward metrics, bedside stay logs, vitals &amp; posology</p>
            </div>
        );
    }

    if (!caseData) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
                <ShieldAlert size={48} className="text-rose-500 mb-3" />
                <h2 className="text-lg font-black text-slate-900">Admission Record Not Found</h2>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    The requested inpatient admission record is unavailable or archived.
                </p>
                <button
                    type="button"
                    onClick={() => router.push('/vendors/clinicdoctor/dashboard/IPDAppointments')}
                    className="mt-4 px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-2xl cursor-pointer"
                >
                    Return to IPD Roster
                </button>
            </div>
        );
    }

    // Extracted Structures with Safe Null Fallbacks
    const patient = caseData.resolvedPatient || {};
    const diabeticProfile = patient.diabeticProfile || null;
    const conditions = diabeticProfile?.conditionStatus || {};
    const vitals = caseData.clinicalSummary?.vitals || {};
    const prescriptions = caseData.prescriptions || [];
    const primaryRx = caseData.prescriptionId || prescriptions[0] || null;
    const pharmacyRef = caseData.clinicPharmacyReferral || null;
    const labRef = caseData.clinicLabReferral || null;
    const bedsideTeam = caseData.bedsideCareTeam || [];
    const timeline = caseData.treatmentHistory || [];
    const billing = caseData.billingSummary || {};
    const doctor = caseData.doctorId || {};
    const stayCalc = caseData.stayCalculation || null;
    const permissions = caseData.doctorPermissions || {};

    const statusLower = (caseData.status || '').toLowerCase();
    const isInProgress = statusLower === 'in-progress';
    const isDischargePending = statusLower === 'discharge-pending';
    const isCompleted = statusLower === 'completed';

    // Doctor Handover / Bedside Indicators
    const isPendingHandoverTarget = permissions.isPendingHandoverTarget;
    const canRespondBedside = permissions.isBedsideSpecialist && permissions.bedsideRequestStatus === 'Pending';

    return (
        <div className="min-h-screen text-slate-800 pb-20">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Top Nav Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={() => router.push('/vendors/clinicdoctor/dashboard/IPDAppointments')}
                        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200 transition shadow-2xs self-start cursor-pointer"
                    >
                        <ArrowLeft size={14} /> Back to IPD Roster
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 transition shadow-2xs cursor-pointer"
                        >
                            <Printer size={14} /> Print IPD Dossier
                        </button>
                    </div>
                </div>

                {/* Handover / Bedside Response Action Bar (If Doctor Action Needed) */}
                {(isPendingHandoverTarget || canRespondBedside) && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                        <div className="flex items-center gap-2.5">
                            <Clock3 className="text-amber-600 shrink-0" size={20} />
                            <div>
                                <strong className="text-xs font-black text-amber-950 block">
                                    {isPendingHandoverTarget
                                        ? 'Incoming IPD Case Transfer Request'
                                        : 'Incoming Bedside Consultation Request'}
                                </strong>
                                <span className="text-[11px] text-amber-800 font-medium">
                                    {isPendingHandoverTarget
                                        ? 'You have been requested to take over as primary attending doctor for this inpatient stay.'
                                        : 'The primary doctor has requested your bedside second opinion on this case.'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    isPendingHandoverTarget
                                        ? handleRespondToTransfer('Accept')
                                        : handleRespondToBedside('Accept')
                                }
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition cursor-pointer shadow-xs disabled:opacity-50"
                            >
                                <Check size={14} />
                                <span>Accept</span>
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    isPendingHandoverTarget
                                        ? handleRespondToTransfer('Reject')
                                        : handleRespondToBedside('Reject')
                                }
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer disabled:opacity-50"
                            >
                                <X size={14} />
                                <span>Decline</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Clinical Lifecycle Action Strip */}
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        {!isInProgress && !isDischargePending && !isCompleted && (
                            <button
                                type="button"
                                onClick={handleStartCare}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition shadow-xs cursor-pointer disabled:opacity-50"
                            >
                                <Play size={14} />
                                <span>Start Inpatient Care</span>
                            </button>
                        )}

                        {isInProgress && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsVitalsModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition cursor-pointer"
                                >
                                    <Activity size={14} />
                                    <span>{vitals.bp ? 'Edit Vitals' : 'Record Vitals'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsMedicinesModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition cursor-pointer"
                                >
                                    <Pill size={14} />
                                    <span>{primaryRx ? 'Edit Ward Rx' : 'Prescribe Rx'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsTestsModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition cursor-pointer"
                                >
                                    <FlaskConical size={14} />
                                    <span>Order Ward Labs</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsDoctorModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition cursor-pointer"
                                >
                                    <Users size={14} />
                                    <span>Transfer / Bedside Doctor</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsDischargeModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
                                >
                                    <LogOut size={14} />
                                    <span>Discharge Patient</span>
                                </button>
                            </>
                        )}

                        {isDischargePending && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <Clock3 size={14} /> Discharge Pending • Sent to Clinic Billing
                            </span>
                        )}

                        {isCompleted && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 size={14} /> Inpatient Discharged &amp; Settled
                            </span>
                        )}
                    </div>
                </div>

                {/* 1. Master Inpatient Header */}
                <div className="bg-white p-6 rounded-3xl border border-purple-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-600" />

                    <div className="flex items-start sm:items-center gap-4 pl-2">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-700 flex items-center justify-center text-white text-xl font-black shadow-md border-2 border-white shrink-0 overflow-hidden">
                            {patient.profilePic ? (
                                <img src={patient.profilePic} alt={patient.patientName} className="w-full h-full object-cover" />
                            ) : (
                                <span>{patient.patientName?.charAt(0) || 'P'}</span>
                            )}
                        </div>

                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-0.5 rounded-lg">
                                    {caseData.bookingId}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-300 px-2.5 py-0.5 rounded-lg shadow-2xs">
                                    <BedDouble size={11} className="text-purple-600" /> Inpatient Admission
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg border border-slate-200">
                                    {caseData.status}
                                </span>
                            </div>

                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                                {patient.patientName || 'Inpatient Admission'}
                            </h1>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                                <span>
                                    {patient.gender}, {patient.age} Yrs
                                </span>
                                <span>•</span>
                                <span className="font-mono font-bold text-slate-700">
                                    Blood Group: {patient.bloodGroup || 'Not Recorded'}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1 font-mono text-slate-600">
                                    <Phone size={12} /> {patient.phone}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Ward & Bed Stay Box */}
                    <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 flex items-center gap-4 self-stretch sm:self-auto justify-between sm:justify-start">
                        <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-purple-600">
                                Ward Unit
                            </span>
                            <span className="font-bold text-xs text-slate-800 block mt-0.5">
                                {caseData.wardName || 'Inpatient Ward'}
                            </span>
                            <span className="font-mono font-black text-purple-700 text-xs">
                                Bed: {caseData.bedNumber || 'Assigned'}
                            </span>
                        </div>
                        <div className="h-8 w-px bg-purple-200" />
                        <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-purple-600">
                                Attending Clinician
                            </span>
                            <span className="font-bold text-xs text-slate-800 block mt-0.5">
                                {doctor.name || 'Primary Doctor'}
                            </span>
                            <span className="text-[11px] text-slate-500 font-semibold">
                                {doctor.cabinNumber || 'Ward Rounds'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Inpatient Stay Metrics & Duration */}
                <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-black text-slate-900">
                            <BedDouble size={18} className="text-purple-600" /> Ward Stay Duration &amp; Hours
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                            {stayCalc?.exactStayHours != null
                                ? `${stayCalc.exactStayHours} Hours Logged`
                                : `${caseData.stayDuration || 1} Days Booked`}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-1">
                        <div className="p-2.5 bg-purple-50/50 rounded-2xl border border-purple-200 text-center">
                            <span className="block text-[10px] font-bold uppercase text-purple-600">Ward Unit</span>
                            <span className="text-xs font-bold text-purple-950 block mt-0.5 truncate">
                                {stayCalc?.wardName || caseData.wardName || 'Observation Ward'}
                            </span>
                        </div>
                        <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                            <span className="block text-[10px] font-bold uppercase text-slate-400">Bed Number</span>
                            <span className="text-xs font-mono font-black text-slate-800 block mt-0.5">
                                {stayCalc?.bedNumber || caseData.bedNumber || 'TBD'}
                            </span>
                        </div>
                        <div className="p-2.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
                            <span className="block text-[10px] font-bold uppercase text-emerald-600">Per Day Tariff</span>
                            <span className="text-xs font-mono font-black text-emerald-800 block mt-0.5">
                                ₹{stayCalc?.pricePerDay || 600}/Day
                            </span>
                        </div>
                        <div className="p-2.5 bg-indigo-50/50 rounded-2xl border border-indigo-200 text-center">
                            <span className="block text-[10px] font-bold uppercase text-indigo-600">Actual Stay</span>
                            <span className="text-xs font-mono font-black text-indigo-950 block mt-0.5">
                                {stayCalc?.actualStayDays || 1} Day(s)
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                        <span>
                            Admission: <strong>{caseData.startDate ? new Date(caseData.startDate).toLocaleDateString() : 'N/A'}</strong>
                        </span>
                        <span>
                            Expected Discharge: <strong>{caseData.endDate ? new Date(caseData.endDate).toLocaleDateString() : 'TBD'}</strong>
                        </span>
                    </div>
                </div>

                {/* 3. Grid: Chronic / Diabetic Profile & Inpatient Vitals */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Diabetic / Chronic Profile */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                                <HeartPulse size={16} className="text-rose-600" />
                                Chronic Medical &amp; Diabetic Profile
                            </h2>
                            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase">
                                History Since: {diabeticProfile?.sinceHowLong || 'N/A'}
                            </span>
                        </div>

                        {diabeticProfile ? (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                                        <span className="block text-[10px] font-bold uppercase text-slate-400">Type</span>
                                        <span className="font-bold text-slate-800 mt-1 block">
                                            {diabeticProfile.diabeticType || 'None'}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                                        <span className="block text-[10px] font-bold uppercase text-slate-400">Height</span>
                                        <span className="font-bold text-slate-800 mt-1 block">{diabeticProfile.height || '—'}</span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                                        <span className="block text-[10px] font-bold uppercase text-slate-400">Weight</span>
                                        <span className="font-bold text-slate-800 mt-1 block">{diabeticProfile.weight || '—'}</span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                                        <span className="block text-[10px] font-bold uppercase text-slate-400">Current Rx</span>
                                        <span className="font-bold text-slate-800 mt-1 block truncate" title={diabeticProfile.takingMedicines}>
                                            {diabeticProfile.takingMedicines || 'None'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
                                        Comorbidities &amp; Alert Flags
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {conditions?.diabetes && (
                                            <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                                Diabetes Mellitus
                                            </span>
                                        )}
                                        {conditions?.hypertension && (
                                            <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                Hypertension
                                            </span>
                                        )}
                                        {conditions?.heartDisease && (
                                            <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                                Cardiovascular
                                            </span>
                                        )}
                                        {conditions?.asthma && (
                                            <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                                Asthma
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No chronic diabetic profile recorded for this patient.</p>
                        )}
                    </div>

                    {/* Inpatient Vitals & Observations */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                                <Activity size={16} className="text-purple-600" />
                                Bedside Ward Vitals &amp; Symptoms
                            </h2>
                            <span className="text-[10px] font-mono text-slate-400">
                                {vitals.recordedAt ? new Date(vitals.recordedAt).toLocaleTimeString() : 'Current Shift'}
                            </span>
                        </div>

                        {/* Vitals Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-200 text-center">
                                <span className="block text-[10px] font-black uppercase text-rose-500">Blood Pressure</span>
                                <span className="text-base font-black font-mono text-rose-950 mt-1 block">{vitals.bp || '—'}</span>
                            </div>
                            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 text-center">
                                <span className="block text-[10px] font-black uppercase text-amber-500">Pulse (BPM)</span>
                                <span className="text-base font-black font-mono text-amber-950 mt-1 block">{vitals.pulse || '—'}</span>
                            </div>
                            <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-200 text-center">
                                <span className="block text-[10px] font-black uppercase text-blue-500">SpO2</span>
                                <span className="text-base font-black font-mono text-blue-950 mt-1 block">{vitals.spo2 || '—'}</span>
                            </div>
                            <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-200 text-center">
                                <span className="block text-[10px] font-black uppercase text-indigo-500">Temp</span>
                                <span className="text-base font-black font-mono text-indigo-950 mt-1 block">{vitals.temp || '—'}</span>
                            </div>
                        </div>

                        {/* Admission Complaint & Suggestions */}
                        <div className="space-y-2 pt-1 text-xs">
                            <div>
                                <span className="text-[11px] font-bold text-slate-400 block uppercase">Admission Reason / Diagnosis</span>
                                <p className="font-semibold text-slate-900 mt-0.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                                    {caseData.clinicalSummary?.diagnosis || caseData.bookingReason || 'Post-surgery recovery and inpatient monitoring'}
                                </p>
                            </div>
                            {caseData.clinicalSummary?.doctorSuggestions && (
                                <div>
                                    <span className="text-[11px] font-bold text-slate-400 block uppercase">Attending Doctor Suggestions</span>
                                    <p className="font-medium text-slate-700 mt-0.5 italic">
                                        {caseData.clinicalSummary.doctorSuggestions}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Prescriptions & Inpatient Posology */}
                {primaryRx && (
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Pill size={18} className="text-purple-600" />
                                <div>
                                    <h2 className="text-sm font-black text-slate-900">Ward Posology &amp; Inpatient Rx</h2>
                                    <span className="text-[11px] text-slate-400 font-medium">
                                        Ordered by {primaryRx.doctorId?.name || doctor.name}
                                    </span>
                                </div>
                            </div>
                            {primaryRx.pdfUrl && (
                                <a
                                    href={primaryRx.pdfUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition border border-purple-100"
                                >
                                    <Download size={13} /> Rx PDF
                                </a>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                        <th className="py-2.5 px-3">Medication</th>
                                        <th className="py-2.5 px-3">Dosage</th>
                                        <th className="py-2.5 px-3">Frequency / Time</th>
                                        <th className="py-2.5 px-3">Duration</th>
                                        <th className="py-2.5 px-3">Instructions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 font-medium">
                                    {(primaryRx.medicines || []).map((med, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50">
                                            <td className="py-3 px-3 font-bold text-slate-900">{med.name}</td>
                                            <td className="py-3 px-3 font-mono font-bold text-purple-600">
                                                {med.dose || med.doseInterval}
                                            </td>
                                            <td className="py-3 px-3 text-slate-600">{med.time || med.frequency}</td>
                                            <td className="py-3 px-3 font-mono text-slate-700">{med.duration}</td>
                                            <td className="py-3 px-3 text-slate-500 italic">
                                                {med.instructions || med.administrationTiming}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 5. Referrals Hub & Bedside Specialist Team */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Pharmacy Referral */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900">
                                <Pill size={15} className="text-emerald-600" /> Ward Pharmacy
                            </span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                {pharmacyRef?.status || 'None'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 italic">
                            {pharmacyRef?.medicines && pharmacyRef.medicines.length > 0
                                ? `${pharmacyRef.medicines.length} inpatient medicine(s) indented.`
                                : 'No pending pharmacy indents.'}
                        </p>
                    </div>

                    {/* Diagnostic Lab */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900">
                                <FlaskConical size={15} className="text-purple-600" /> Routine Ward Labs
                            </span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                {labRef?.priority || labRef?.status || 'None'}
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 italic">
                            {labRef?.tests && labRef.tests.length > 0
                                ? `${labRef.tests.length} diagnostic test(s) ordered.`
                                : 'No active laboratory orders.'}
                        </p>
                    </div>

                    {/* Bedside Specialist Care Team */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900">
                                <Users size={15} className="text-indigo-600" /> Bedside Specialists
                            </span>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                {bedsideTeam.length} Assigned
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 italic">
                            {bedsideTeam.length > 0
                                ? `${bedsideTeam.length} secondary clinician(s) on case.`
                                : 'No cross-consult specialists active.'}
                        </p>
                    </div>
                </div>

                {/* 6. Handover & Shift Assignment History */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                            <Clock size={16} className="text-purple-600" />
                            Inpatient Duty Shift &amp; Transfer Log
                        </h2>
                        <span className="font-mono text-xs text-slate-400 font-bold">{timeline.length} Steps</span>
                    </div>

                    {timeline.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No handover or duty shift logs recorded yet.</p>
                    ) : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {timeline.map((step, idx) => (
                                <div key={idx} className="flex items-start gap-2.5 text-xs pb-2 border-b border-slate-100 last:border-none">
                                    <div className="w-2 h-2 rounded-full bg-purple-600 mt-1.5 shrink-0" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <strong className="font-bold text-slate-900">
                                                {step.toDoctorName || step.toDoctorId?.name || doctor.name}
                                            </strong>
                                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                                {step.action || 'Assigned'}
                                            </span>
                                            {step.unacceptedWaitDuration && (
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                    (Wait: {step.unacceptedWaitDuration})
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-0.5">{step.notes}</p>
                                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                                            {step.assignedAt || step.startTime ? new Date(step.assignedAt || step.startTime).toLocaleString() : ''}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 7. Billing Summary Strip */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                                Inpatient Billing Settlement
                            </span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-xl font-black font-mono text-slate-900">
                                    ₹{billing.totalAmount || caseData.totalAmount || 0}
                                </span>
                                <span
                                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${(billing.paymentStatus || caseData.paymentStatus) === 'Paid'
                                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                        : 'text-amber-700 bg-amber-50 border-amber-200'
                                        }`}
                                >
                                    {billing.paymentStatus || caseData.paymentStatus || 'Pending'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                        {(billing.bedOrVisitCharges || 0) > 0 && (
                            <div>
                                Ward Tariff: <strong className="text-slate-800">₹{billing.bedOrVisitCharges}</strong>
                            </div>
                        )}
                        {(billing.baseDoctorFee || 0) > 0 && (
                            <div>
                                Rounds Fee: <strong className="text-slate-800">₹{billing.baseDoctorFee}</strong>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Discharge Summary Modal */}
            {isDischargeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
                    <div className="bg-white w-full max-w-xl rounded-3xl border border-slate-100 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                                    <LogOut size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-slate-900">Complete IPD Treatment</h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Finalize discharge summary and move case to &apos;Discharge-Pending&apos; for billing
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsDischargeModalOpen(false)}
                                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleCompleteDischarge} className="p-6 space-y-3.5 text-xs">
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Final Discharge Diagnosis
                                </label>
                                <input
                                    type="text"
                                    value={dischargeForm.diagnosis}
                                    onChange={(e) => setDischargeForm({ ...dischargeForm, diagnosis: e.target.value })}
                                    required
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Investigations Summary
                                </label>
                                <input
                                    type="text"
                                    value={dischargeForm.investigation}
                                    onChange={(e) => setDischargeForm({ ...dischargeForm, investigation: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                        Condition at Admission
                                    </label>
                                    <input
                                        type="text"
                                        value={dischargeForm.conditionDuringAdmission}
                                        onChange={(e) =>
                                            setDischargeForm({ ...dischargeForm, conditionDuringAdmission: e.target.value })
                                        }
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                        Condition at Discharge
                                    </label>
                                    <input
                                        type="text"
                                        value={dischargeForm.conditionDuringDischarge}
                                        onChange={(e) =>
                                            setDischargeForm({ ...dischargeForm, conditionDuringDischarge: e.target.value })
                                        }
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Treatment Result &amp; Outcome
                                </label>
                                <textarea
                                    rows={2}
                                    value={dischargeForm.treatmentResult}
                                    onChange={(e) => setDischargeForm({ ...dischargeForm, treatmentResult: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Discharge Instructions &amp; Follow-up Note
                                </label>
                                <textarea
                                    rows={2}
                                    value={dischargeForm.dischargeNote}
                                    onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeNote: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setIsDischargeModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition disabled:opacity-50"
                                >
                                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                                    <span>Finalize Discharge</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modals from ./components/ */}
            <AddVitals
                isOpen={isVitalsModalOpen}
                onClose={() => setIsVitalsModalOpen(false)}
                appointmentId={id}
                initialVitals={vitals}
                onSuccess={fetchCaseDetails}
            />

            <AddMedicines
                isOpen={isMedicinesModalOpen}
                onClose={() => setIsMedicinesModalOpen(false)}
                appointmentId={id}
                initialPrescription={primaryRx}
                onSuccess={fetchCaseDetails}
            />

            <AddTests
                isOpen={isTestsModalOpen}
                onClose={() => setIsTestsModalOpen(false)}
                appointmentId={id}
                onSuccess={fetchCaseDetails}
            />

            <AddDoctor
                isOpen={isDoctorModalOpen}
                onClose={() => setIsDoctorModalOpen(false)}
                appointmentId={id}
                onSuccess={fetchCaseDetails}
            />
        </div>
    );
}