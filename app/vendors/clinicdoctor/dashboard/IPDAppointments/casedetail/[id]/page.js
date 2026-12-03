"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import {
    ArrowLeft,
    BedDouble,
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
    Stethoscope,
    Clock,
    X,
    RefreshCw,
    LogOut,
    Check,
    Search,
    Plus,
    Trash2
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

    // Core Clinical Modals
    const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
    const [isMedicinesModalOpen, setIsMedicinesModalOpen] = useState(false);
    const [isTestsModalOpen, setIsTestsModalOpen] = useState(false);
    const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
    const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);

    // Start Care Modal State
    const [isStartCareModalOpen, setIsStartCareModalOpen] = useState(false);
    const [startCareNotes, setStartCareNotes] = useState('');

    // Transfer / Bedside Response Modal State
    const [respondModal, setRespondModal] = useState({
        isOpen: false,
        type: 'transfer', // 'transfer' | 'bedside'
        action: 'Accept', // 'Accept' | 'Reject'
        text: ''
    });

    // Secondary / Bedside Opinion Modal State (API #15)
    const [isBedsideOpinionOpen, setIsBedsideOpinionOpen] = useState(false);
    const [opinionForm, setOpinionForm] = useState({
        observation: '',
        patientCondition: 'Stable',
        priorityRating: 'Routine',
        vitals: { bp: '', pulse: '', temp: '', spo2: '' },
        recommendedMedicines: [],
        markCompleted: true
    });
    const [opinionMedSearch, setOpinionMedSearch] = useState('');
    const [opinionMedResults, setOpinionMedResults] = useState([]);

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

    // Search Medicines for Bedside Opinion Modal
    useEffect(() => {
        if (!isBedsideOpinionOpen || !opinionMedSearch.trim() || opinionMedSearch.length < 2) {
            setOpinionMedResults([]);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await ClinicDoctorAPI.getIpdMedicinesCatalog({
                    search: opinionMedSearch.trim(),
                    limit: 8
                });
                if (res && res.success) {
                    setOpinionMedResults(res.data || []);
                }
            } catch (err) {
                console.error('Error searching medicines for bedside opinion:', err);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [opinionMedSearch, isBedsideOpinionOpen]);

    // Step 3: Start IPD Inpatient Care
    const openStartCareModal = () => {
        setStartCareNotes(
            `Patient admitted on Bed ${caseData?.bedNumber || 'Assigned'}, starting inpatient care`
        );
        setIsStartCareModalOpen(true);
    };

    const handleConfirmStartCare = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const res = await ClinicDoctorAPI.startIpdInpatientCare(id, startCareNotes.trim());
            if (res && res.success) {
                toast.success(res.message || "Inpatient care started. Status is now 'In-Progress'");
                setIsStartCareModalOpen(false);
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

    // Step 12 & 14: Open Respond Modal for Transfer or Bedside Request
    const openRespondModal = (type, action) => {
        setRespondModal({
            isOpen: true,
            type,
            action,
            text: action === 'Accept' && type === 'transfer' ? 'Taking over inpatient care' : ''
        });
    };

    const handleSubmitResponse = async (e) => {
        e.preventDefault();
        const { type, action, text } = respondModal;

        if (action === 'Reject' && !text.trim()) {
            toast.error('Please enter a mandatory rejection reason');
            return;
        }

        setActionLoading(true);
        try {
            if (type === 'transfer') {
                const payload =
                    action === 'Accept'
                        ? { action: 'Accept', notes: text.trim() }
                        : { action: 'Reject', reason: text.trim() };
                const res = await ClinicDoctorAPI.respondToIpdCaseTransfer(id, payload);
                if (res && res.success) {
                    toast.success(res.message || `Transfer ${action.toLowerCase()}ed successfully`);
                    setRespondModal({ isOpen: false, type: 'transfer', action: 'Accept', text: '' });
                    fetchCaseDetails();
                } else {
                    toast.error(res?.message || 'Failed to respond to transfer');
                }
            } else {
                const payload =
                    action === 'Accept'
                        ? { action: 'Accept' }
                        : { action: 'Reject', rejectionReason: text.trim() };
                const res = await ClinicDoctorAPI.respondToBedsideRequest(id, payload);
                if (res && res.success) {
                    toast.success(res.message || `Bedside request ${action.toLowerCase()}ed`);
                    setRespondModal({ isOpen: false, type: 'bedside', action: 'Accept', text: '' });
                    fetchCaseDetails();
                } else {
                    toast.error(res?.message || 'Failed to respond to bedside request');
                }
            }
        } catch (err) {
            console.error('Respond action failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Error processing response');
        } finally {
            setActionLoading(false);
        }
    };

    // Step 15: Open & Submit Bedside Treatment & Opinion (Secondary Doctor)
    const openBedsideOpinionModal = () => {
        const currentVitals = caseData?.clinicalSummary?.vitals || {};
        setOpinionForm({
            observation: '',
            patientCondition: 'Stable',
            priorityRating: 'Routine',
            vitals: {
                bp: currentVitals.bp || '',
                pulse: currentVitals.pulse || '',
                temp: currentVitals.temp || '',
                spo2: currentVitals.spo2 || ''
            },
            recommendedMedicines: [],
            markCompleted: true
        });
        setOpinionMedSearch('');
        setOpinionMedResults([]);
        setIsBedsideOpinionOpen(true);
    };

    const handleAddOpinionMedicine = (item = null) => {
        setOpinionForm((prev) => ({
            ...prev,
            recommendedMedicines: [
                ...prev.recommendedMedicines,
                {
                    medicineId: item?._id || null,
                    name: item?.name || '',
                    doseInterval: '1-0-1',
                    frequency: 'Twice a day',
                    duration: '5 Days',
                    administrationTiming: 'After meals'
                }
            ]
        }));
        setOpinionMedSearch('');
        setOpinionMedResults([]);
    };

    const handleSubmitBedsideOpinion = async (e) => {
        e.preventDefault();
        if (!opinionForm.observation.trim()) {
            toast.error('Please enter your bedside clinical observation');
            return;
        }

        const hasEmptyMed = opinionForm.recommendedMedicines.some((m) => !m.name.trim());
        if (hasEmptyMed) {
            toast.error('Please fill in the name for all recommended medicines or remove empty rows');
            return;
        }

        setActionLoading(true);
        try {
            const payload = {
                observation: opinionForm.observation.trim(),
                patientCondition: opinionForm.patientCondition,
                priorityRating: opinionForm.priorityRating,
                vitals: opinionForm.vitals,
                recommendedMedicines: opinionForm.recommendedMedicines,
                markCompleted: opinionForm.markCompleted
            };
            const res = await ClinicDoctorAPI.submitBedsideTreatmentAndOpinion(id, payload);
            if (res && res.success) {
                toast.success(res.message || 'Bedside consultation & opinion submitted successfully!');
                setIsBedsideOpinionOpen(false);
                fetchCaseDetails();
            } else {
                toast.error(res?.message || 'Failed to submit bedside opinion');
            }
        } catch (err) {
            console.error('Submit bedside opinion failed:', err);
            toast.error(err?.response?.data?.message || err.message || 'Could not submit bedside opinion');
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
    const patient = caseData.resolvedPatient || caseData.patient || {};
    const patientName = patient.patientName || patient.name || 'Inpatient Admission';
    const demographics = [patient.gender, patient.age ? `${patient.age} Yrs` : null].filter(Boolean).join(', ');
    const diabeticProfile = patient.diabeticProfile || null;
    const conditions = diabeticProfile?.conditionStatus || {};
    const vitals = caseData.clinicalSummary?.vitals || {};
    const hasRecordedVitals = Boolean(vitals.bp || vitals.pulse || vitals.temp || vitals.spo2);
    const prescriptions = Array.isArray(caseData.prescriptions) ? caseData.prescriptions : [];
    const primaryRx = caseData.prescriptionId || prescriptions[0] || null;
    const allPrescriptions =
        prescriptions.length > 0 ? prescriptions : primaryRx ? [primaryRx] : [];
    const pharmacyRef = caseData.clinicPharmacyReferral || null;
    const labRef = caseData.clinicLabReferral || null;
    const bedsideTeam = Array.isArray(caseData.bedsideCareTeam) ? caseData.bedsideCareTeam : [];
    const timeline = Array.isArray(caseData.treatmentHistory) ? caseData.treatmentHistory : [];
    const billing = caseData.billingSummary || {};
    const doctor = caseData.doctorId || {};
    const stayCalc = caseData.stayCalculation || null;
    const permissions = caseData.doctorPermissions || {};

    const statusLower = (caseData.status || '').toLowerCase();
    const isInProgress = statusLower === 'in-progress';
    const isDischargePending = statusLower === 'discharge-pending';
    const isCompleted = statusLower === 'completed';
    const isCancelled = statusLower.includes('cancel');
    const canStartCare = !isInProgress && !isDischargePending && !isCompleted && !isCancelled;

    // Doctor Role & Handover / Bedside Indicators
    const isPendingHandoverTarget = Boolean(permissions.isPendingHandoverTarget);
    const canRespondBedside = Boolean(
        permissions.isBedsideSpecialist && permissions.bedsideRequestStatus === 'Pending'
    );
    const isAcceptedBedsideSpecialist = Boolean(
        permissions.isBedsideSpecialist &&
        (permissions.bedsideRequestStatus === 'Accepted' || permissions.bedsideRequestStatus === 'In-Progress')
    );
    const isPrimaryDoctor =
        permissions.isPrimaryDoctor !== undefined
            ? permissions.isPrimaryDoctor
            : !permissions.isBedsideSpecialist;

    return (
        <div className="min-h-screen text-slate-800 pb-20">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Top Nav Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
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

                {/* Handover / Bedside Response Action Bar */}
                {(isPendingHandoverTarget || canRespondBedside) && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs print:hidden">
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
                                    openRespondModal(isPendingHandoverTarget ? 'transfer' : 'bedside', 'Accept')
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
                                    openRespondModal(isPendingHandoverTarget ? 'transfer' : 'bedside', 'Reject')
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
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                    <div className="flex flex-wrap items-center gap-2.5">
                        {canStartCare && isPrimaryDoctor && (
                            <button
                                type="button"
                                onClick={openStartCareModal}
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
                                    <span>{hasRecordedVitals ? 'Edit Vitals' : 'Record Vitals'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsMedicinesModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition cursor-pointer"
                                >
                                    <Pill size={14} />
                                    <span>{primaryRx ? 'Edit / Add Ward Rx' : 'Prescribe Rx'}</span>
                                </button>

                                {isPrimaryDoctor && (
                                    <>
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

                                {isAcceptedBedsideSpecialist && (
                                    <button
                                        type="button"
                                        onClick={openBedsideOpinionModal}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition cursor-pointer"
                                    >
                                        <Stethoscope size={14} />
                                        <span>Submit Bedside Opinion &amp; Rx</span>
                                    </button>
                                )}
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

                        {isCancelled && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                <XCircle size={14} /> Admission Cancelled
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
                                <img src={patient.profilePic} alt={patientName} className="w-full h-full object-cover" />
                            ) : (
                                <span>{patientName.charAt(0)}</span>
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
                                {patientName}
                            </h1>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                                <span>{demographics || 'Demographics N/A'}</span>
                                <span>•</span>
                                <span className="font-mono font-bold text-slate-700">
                                    Blood Group: {patient.bloodGroup || 'Not Recorded'}
                                </span>
                                {patient.phone && (
                                    <>
                                        <span>•</span>
                                        <span className="flex items-center gap-1 font-mono text-slate-600">
                                            <Phone size={12} /> {patient.phone}
                                        </span>
                                    </>
                                )}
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
                                : `${caseData.stayDuration ?? 1} Days Booked`}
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
                                ₹{stayCalc?.pricePerDay ?? 600}/Day
                            </span>
                        </div>
                        <div className="p-2.5 bg-indigo-50/50 rounded-2xl border border-indigo-200 text-center">
                            <span className="block text-[10px] font-bold uppercase text-indigo-600">Actual Stay</span>
                            <span className="text-xs font-mono font-black text-indigo-950 block mt-0.5">
                                {stayCalc?.actualStayDays ?? caseData.stayDuration ?? 1} Day(s)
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
                            {vitals.notes && (
                                <div>
                                    <span className="text-[11px] font-bold text-slate-400 block uppercase">Latest Vitals Observation</span>
                                    <p className="font-medium text-slate-600 mt-0.5">{vitals.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Prescriptions & Inpatient Posology */}
                {allPrescriptions.length > 0 && (
                    <div className="space-y-4">
                        {allPrescriptions.map((rx, rxIndex) => (
                            <div key={rx._id || rxIndex} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                    <div className="flex items-center gap-2">
                                        <Pill size={18} className="text-purple-600" />
                                        <div>
                                            <h2 className="text-sm font-black text-slate-900">
                                                Ward Posology &amp; Inpatient Rx {allPrescriptions.length > 1 ? `#${rxIndex + 1}` : ''}
                                            </h2>
                                            <span className="text-[11px] text-slate-400 font-medium">
                                                Ordered by {rx.doctorId?.name || doctor.name || 'Clinician'}
                                                {rx.createdAt ? ` • ${new Date(rx.createdAt).toLocaleString()}` : ''}
                                            </span>
                                        </div>
                                    </div>
                                    {rx.pdfUrl && (
                                        <a
                                            href={rx.pdfUrl}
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
                                            {(rx.medicines || []).map((med, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/50">
                                                    <td className="py-3 px-3 font-bold text-slate-900">
                                                        {med.name} {med.strength ? `(${med.strength})` : ''}
                                                    </td>
                                                    <td className="py-3 px-3 font-mono font-bold text-purple-600">
                                                        {med.dose || med.doseInterval || '—'}
                                                    </td>
                                                    <td className="py-3 px-3 text-slate-600">{med.time || med.frequency || '—'}</td>
                                                    <td className="py-3 px-3 font-mono text-slate-700">{med.duration || '—'}</td>
                                                    <td className="py-3 px-3 text-slate-500 italic">
                                                        {med.instructions || med.administrationTiming || '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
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
                        {pharmacyRef?.medicines && pharmacyRef.medicines.length > 0 ? (
                            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                                {pharmacyRef.medicines.map((med, i) => (
                                    <div key={i} className="text-[11px] bg-emerald-50/60 border border-emerald-100 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                                        <span className="font-bold text-slate-800 truncate">{med.name}</span>
                                        <span className="font-mono text-emerald-700 shrink-0 ml-2">
                                            {med.dispenseQuantity || `Qty: ${med.quantity ?? 1}`}
                                        </span>
                                    </div>
                                ))}
                                {pharmacyRef.notes && (
                                    <p className="text-[10px] text-slate-500 italic pt-1">{pharmacyRef.notes}</p>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No pending pharmacy indents.</p>
                        )}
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
                        {labRef?.tests && labRef.tests.length > 0 ? (
                            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                                {labRef.tests.map((test, i) => (
                                    <div key={i} className="text-[11px] bg-purple-50/50 border border-purple-100 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                                        <span className="font-bold text-slate-800 truncate">{test.name}</span>
                                        <span className="font-mono text-purple-700 shrink-0 ml-2">₹{test.price ?? 0}</span>
                                    </div>
                                ))}
                                {labRef.reportUrl && (
                                    <a
                                        href={labRef.reportUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:underline pt-1"
                                    >
                                        <Download size={12} /> View Lab Report
                                    </a>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No active laboratory orders.</p>
                        )}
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
                        {bedsideTeam.length > 0 ? (
                            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                                {bedsideTeam.map((member, i) => (
                                    <div key={member._id || i} className="p-2.5 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1 text-[11px]">
                                        <div className="flex items-center justify-between gap-2">
                                            <strong className="text-slate-900 font-bold truncate">
                                                {member.doctorName || member.secondaryDoctorId?.name || 'Specialist'}
                                            </strong>
                                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700 shrink-0">
                                                {member.status || member.requestStatus || 'Requested'}
                                            </span>
                                        </div>
                                        {member.requestReason && (
                                            <p className="text-slate-500 italic line-clamp-2">{member.requestReason}</p>
                                        )}
                                        {member.observation && (
                                            <p className="text-slate-800 font-medium bg-white p-1.5 rounded-lg border border-indigo-100">
                                                Opinion: {member.observation}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No cross-consult specialists active.</p>
                        )}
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
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="font-bold text-slate-900">
                                                {step.toDoctorName || step.toDoctorId?.name || doctor.name}
                                            </strong>
                                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                                {step.action || 'Assigned'}
                                            </span>
                                            {step.unacceptedWaitDuration && (
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                    (Wait: {step.unacceptedWaitDuration})
                                                </span>
                                            )}
                                        </div>
                                        {step.notes && <p className="text-[11px] text-slate-500 mt-0.5">{step.notes}</p>}
                                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                                            {step.assignedAt || step.startTime
                                                ? new Date(step.assignedAt || step.startTime).toLocaleString()
                                                : ''}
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
                                    ₹{billing.totalAmount ?? caseData.totalAmount ?? 0}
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
                        {(billing.bedOrVisitCharges ?? 0) > 0 && (
                            <div>
                                Ward Tariff: <strong className="text-slate-800">₹{billing.bedOrVisitCharges}</strong>
                            </div>
                        )}
                        {(billing.baseDoctorFee ?? 0) > 0 && (
                            <div>
                                Rounds Fee: <strong className="text-slate-800">₹{billing.baseDoctorFee}</strong>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Start Inpatient Care Modal */}
            {isStartCareModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white w-full max-w-md rounded-3xl border border-slate-100 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
                                    <Play size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900">Start Inpatient Care</h3>
                                    <p className="text-[11px] text-slate-400">Marks bed occupied &amp; begins active stay</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsStartCareModalOpen(false)}
                                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleConfirmStartCare} className="p-5 space-y-4 text-xs">
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Admission Start Notes (Optional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={startCareNotes}
                                    onChange={(e) => setStartCareNotes(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl font-medium resize-none"
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsStartCareModalOpen(false)}
                                    className="px-4 py-2 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 cursor-pointer"
                                >
                                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                                    <span>Confirm &amp; Start</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Transfer / Bedside Response Modal */}
            {respondModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white w-full max-w-md rounded-3xl border border-slate-100 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="text-sm font-black text-slate-900">
                                {respondModal.action} {respondModal.type === 'transfer' ? 'IPD Case Transfer' : 'Bedside Request'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setRespondModal({ ...respondModal, isOpen: false })}
                                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitResponse} className="p-5 space-y-4 text-xs">
                            {(respondModal.action === 'Reject' || respondModal.type === 'transfer') && (
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                        {respondModal.action === 'Reject' ? 'Rejection Reason *' : 'Handover Notes (Optional)'}
                                    </label>
                                    <textarea
                                        rows={3}
                                        required={respondModal.action === 'Reject'}
                                        placeholder={
                                            respondModal.action === 'Reject'
                                                ? 'Enter reason for declining...'
                                                : 'Enter handover acceptance notes...'
                                        }
                                        value={respondModal.text}
                                        onChange={(e) => setRespondModal({ ...respondModal, text: e.target.value })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl font-medium resize-none"
                                    />
                                </div>
                            )}
                            {respondModal.action === 'Accept' && respondModal.type === 'bedside' && (
                                <p className="text-slate-600 font-medium">
                                    Confirm acceptance of this bedside cross-consultation request?
                                </p>
                            )}
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRespondModal({ ...respondModal, isOpen: false })}
                                    className="px-4 py-2 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold text-white disabled:opacity-50 cursor-pointer ${respondModal.action === 'Accept'
                                            ? 'bg-emerald-600 hover:bg-emerald-700'
                                            : 'bg-rose-600 hover:bg-rose-700'
                                        }`}
                                >
                                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                                    <span>Confirm {respondModal.action}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Secondary Doctor Bedside Opinion & Treatment Modal (API #15) */}
            {isBedsideOpinionOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
                    <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl border border-slate-100 shadow-2xl flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-teal-50 text-teal-600 border border-teal-100">
                                    <Stethoscope size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900">Bedside Treatment &amp; Clinical Opinion</h3>
                                    <p className="text-[11px] text-slate-400">Record specialist findings, vitals &amp; recommended medicines</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsBedsideOpinionOpen(false)}
                                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitBedsideOpinion} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                    Bedside Clinical Observation <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    required
                                    placeholder="Detailed bedside examination findings and specialist recommendation..."
                                    value={opinionForm.observation}
                                    onChange={(e) => setOpinionForm({ ...opinionForm, observation: e.target.value })}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl font-medium resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                        Patient Condition
                                    </label>
                                    <select
                                        value={opinionForm.patientCondition}
                                        onChange={(e) => setOpinionForm({ ...opinionForm, patientCondition: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                                    >
                                        <option value="Stable">Stable</option>
                                        <option value="Guarded">Guarded</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                        Priority Rating
                                    </label>
                                    <select
                                        value={opinionForm.priorityRating}
                                        onChange={(e) => setOpinionForm({ ...opinionForm, priorityRating: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                                    >
                                        <option value="Routine">Routine</option>
                                        <option value="Urgent">Urgent</option>
                                        <option value="Emergency">Emergency</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {['bp', 'pulse', 'temp', 'spo2'].map((key) => (
                                    <div key={key}>
                                        <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                                            {key.toUpperCase()}
                                        </label>
                                        <input
                                            type="text"
                                            value={opinionForm.vitals[key]}
                                            onChange={(e) =>
                                                setOpinionForm({
                                                    ...opinionForm,
                                                    vitals: { ...opinionForm.vitals, [key]: e.target.value }
                                                })
                                            }
                                            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Recommended Medicines */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                        Recommended Medicines ({opinionForm.recommendedMedicines.length})
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => handleAddOpinionMedicine(null)}
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-600 hover:text-teal-800 cursor-pointer"
                                    >
                                        <Plus size={12} /> Add Custom
                                    </button>
                                </div>

                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search medicine catalog to recommend..."
                                        value={opinionMedSearch}
                                        onChange={(e) => setOpinionMedSearch(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>

                                {opinionMedResults.length > 0 && (
                                    <div className="bg-white border border-slate-200 rounded-xl shadow-md max-h-36 overflow-y-auto p-1 space-y-1">
                                        {opinionMedResults.map((item) => (
                                            <div
                                                key={item._id}
                                                onClick={() => handleAddOpinionMedicine(item)}
                                                className="p-2 rounded-lg hover:bg-teal-50 cursor-pointer flex justify-between"
                                            >
                                                <span className="font-bold text-slate-800">{item.name}</span>
                                                <span className="text-slate-400">{item.strength}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {opinionForm.recommendedMedicines.map((med, idx) => (
                                    <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-12 gap-2 items-center">
                                        <input
                                            type="text"
                                            placeholder="Medicine name"
                                            value={med.name}
                                            onChange={(e) => {
                                                const updated = [...opinionForm.recommendedMedicines];
                                                updated[idx].name = e.target.value;
                                                setOpinionForm({ ...opinionForm, recommendedMedicines: updated });
                                            }}
                                            className="col-span-5 px-2 py-1 bg-white border border-slate-200 rounded-lg font-bold"
                                        />
                                        <input
                                            type="text"
                                            placeholder="1-0-1"
                                            value={med.doseInterval}
                                            onChange={(e) => {
                                                const updated = [...opinionForm.recommendedMedicines];
                                                updated[idx].doseInterval = e.target.value;
                                                setOpinionForm({ ...opinionForm, recommendedMedicines: updated });
                                            }}
                                            className="col-span-3 px-2 py-1 bg-white border border-slate-200 rounded-lg font-mono"
                                        />
                                        <input
                                            type="text"
                                            placeholder="5 Days"
                                            value={med.duration}
                                            onChange={(e) => {
                                                const updated = [...opinionForm.recommendedMedicines];
                                                updated[idx].duration = e.target.value;
                                                setOpinionForm({ ...opinionForm, recommendedMedicines: updated });
                                            }}
                                            className="col-span-3 px-2 py-1 bg-white border border-slate-200 rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setOpinionForm({
                                                    ...opinionForm,
                                                    recommendedMedicines: opinionForm.recommendedMedicines.filter((_, i) => i !== idx)
                                                })
                                            }
                                            className="col-span-1 text-slate-400 hover:text-rose-600 cursor-pointer flex justify-center"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <label className="flex items-center justify-between p-3 bg-teal-50/70 border border-teal-200 rounded-2xl cursor-pointer">
                                <span className="font-bold text-teal-950">Mark bedside consultation as completed</span>
                                <input
                                    type="checkbox"
                                    checked={opinionForm.markCompleted}
                                    onChange={(e) => setOpinionForm({ ...opinionForm, markCompleted: e.target.checked })}
                                    className="w-4 h-4 accent-teal-600"
                                />
                            </label>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsBedsideOpinionOpen(false)}
                                    className="px-4 py-2 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 cursor-pointer"
                                >
                                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                                    <span>Submit Bedside Opinion</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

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
                                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition disabled:opacity-50 cursor-pointer"
                                >
                                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                                    <span>Finalize Discharge</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modals from ../components/ */}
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
                initialPrescription={permissions?.isBedsideSpecialist ? null : primaryRx}
                isBedsideDoctor={Boolean(permissions?.isBedsideSpecialist)}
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