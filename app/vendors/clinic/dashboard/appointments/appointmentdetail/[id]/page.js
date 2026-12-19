
"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Stethoscope,
  User,
  Calendar,
  Clock,
  MapPin,
  Video,
  Home,
  Bed,
  Receipt,
  Phone,
  Loader2,
  Percent,
  Printer,
  AlertCircle,
  FileText,
  CreditCard,
  Sparkles,
  ShieldAlert,
  UserCheck,
  UserPlus,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  X,
  History,
  AlertTriangle,
  ArrowRightLeft,
  LogOut,
  Wallet,
  CheckCheck,
  Activity,
  Pill,
  FlaskConical,
  Mail,
  Shield,
  ClipboardList,
  Users,
  Tag,
  Scissors
} from 'lucide-react';

import ClinicAPI from '../../../../../../services/ClinicAPI';
import Report from '../components/Report';

// --- BASE MEDIA HELPER ---
const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";

const getMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const cleanPath = path.startsWith("/") ? path.substring(1) : path;
  return `${BASE_SERVER_URL}/${cleanPath}`;
};

const DOC_PLACEHOLDER = "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=300&auto=format&fit=crop";

// --- DETERMINISTIC BARCODE SVG HELPER FOR STICKER ---
const BarcodeGraphic = ({ value = "DI-ORD-000000" }) => {
  const str = String(value || "DI-ORD-000000");
  const bars = [];
  let x = 2;

  // Start guard bars
  bars.push({ x, w: 2 }); x += 4;
  bars.push({ x, w: 1 }); x += 3;

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const pattern = [
      ((code >> 0) & 1) ? 2.5 : 1,
      ((code >> 1) & 1) ? 2 : 1,
      ((code >> 2) & 1) ? 2.5 : 1,
      ((code >> 3) & 1) ? 1.5 : 1,
    ];
    pattern.forEach((w, idx) => {
      if (idx % 2 === 0) {
        bars.push({ x, w });
      }
      x += w + 1.2;
    });
  }

  // End guard bars
  bars.push({ x, w: 1 }); x += 3;
  bars.push({ x, w: 2 }); x += 4;

  return (
    <svg
      viewBox={`0 0 ${Math.ceil(x)} 28`}
      className="w-full h-7"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-label={`Barcode for ${str}`}
    >
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={28} fill="#0f172a" />
      ))}
    </svg>
  );
};

export default function AppointmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentParamId = params?.id;

  // --- Main Dossier State ---
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Report PDF Modal State ---
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // --- Discharge File Sticker Modal State ---
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickerSize, setStickerSize] = useState('4x3'); // '4x3' | '4x6'
  const [includeBillingOnSticker, setIncludeBillingOnSticker] = useState(true);

  // --- Doctor Assignment / Reassignment Modal State ---
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isReassignMode, setIsReassignMode] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorWarning, setDoctorWarning] = useState(null);

  // Modal Filters & Selection
  const [doctorSearch, setDoctorSearch] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('ALL');
  const [chosenDoctor, setChosenDoctor] = useState(null);
  const [assignNotes, setAssignNotes] = useState('');
  const [assignDate, setAssignDate] = useState('');
  const [assignTime, setAssignTime] = useState('');
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState(null);
  const [actionErrorMsg, setActionErrorMsg] = useState(null);

  // --- IPD Final Settlement & Discharge State (Step 1 & 2) ---
  const [pendingSettlementInfo, setPendingSettlementInfo] = useState(null);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);
  const [settlementPaymentMethod, setSettlementPaymentMethod] = useState("Cash");
  const [settlementCollectedAmount, setSettlementCollectedAmount] = useState(0);
  const [settlementTxnRef, setSettlementTxnRef] = useState("");
  const [settlementNotes, setSettlementNotes] = useState("");
  const [settlementSubmitting, setSettlementSubmitting] = useState(false);
  const [settlementResultData, setSettlementResultData] = useState(null);
  const [settlementError, setSettlementError] = useState(null);

  // --- 1. Fetch Main Dossier Data & Pending Settlements ---
  const fetchDossier = useCallback(async () => {
    if (!appointmentParamId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await ClinicAPI.getClinicBookingDetails(appointmentParamId);
      if (response && response.success) {
        const fetchedDossier = response.data;
        setDossier(fetchedDossier);

        // Step 1: Check if this case is in the Discharge-Pending settlements queue
        try {
          const settlementsRes = await ClinicAPI.getPendingIpdSettlements();
          if (settlementsRes?.success && Array.isArray(settlementsRes.data)) {
            const currentMatch = settlementsRes.data.find(
              (item) =>
                item._id === fetchedDossier._id ||
                item.bookingId === fetchedDossier.bookingId ||
                item._id === appointmentParamId ||
                item.bookingId === appointmentParamId
            );

            if (currentMatch) {
              setPendingSettlementInfo(currentMatch);
            } else if (fetchedDossier.billingBreakdown) {
              // If already packaged inside dossier
              setPendingSettlementInfo(fetchedDossier);
            } else {
              setPendingSettlementInfo(null);
            }
          }
        } catch (settleErr) {
          console.warn("Could not check pending IPD settlements queue:", settleErr);
        }
      } else {
        setError(response?.message || "Failed to load clinical dossier details.");
        setDossier(null);
      }
    } catch (err) {
      console.error("Error fetching clinical dossier details:", err);
      setError("Network error or server unreachable. Please try again.");
      setDossier(null);
    } finally {
      setLoading(false);
    }
  }, [appointmentParamId]);

  useEffect(() => {
    fetchDossier();
  }, [fetchDossier]);

  // --- 2. Fetch Available (Free) Clinic Doctors ---
  const fetchFreeDoctors = useCallback(async (querySearch = '', speciality = 'ALL') => {
    if (!dossier) return;
    setLoadingDoctors(true);
    setActionErrorMsg(null);
    try {
      const reqQuery = {
        appointmentId: dossier._id || appointmentParamId,
      };

      if (querySearch.trim()) reqQuery.search = querySearch.trim();
      if (speciality !== 'ALL') reqQuery.speciality = speciality;

      const res = await ClinicAPI.getAvailableClinicDoctors(reqQuery);
      if (res && res.success) {
        setAvailableDoctors(res.data || []);
        setDoctorWarning(res.selectedDoctorWarning || null);

        // Auto-select patient's pre-selected doctor if present and free
        const preSelected = (res.data || []).find((d) => d.isDoctorSelectedAlready);
        if (preSelected && !chosenDoctor) {
          setChosenDoctor(preSelected);
        }
      } else {
        setAvailableDoctors([]);
      }
    } catch (err) {
      console.error("Error fetching free doctors:", err);
      setAvailableDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  }, [dossier, appointmentParamId, chosenDoctor]);

  // --- 3. Open Modal for Assign / Reassign ---
  const handleOpenAssignModal = (isReassign = false) => {
    setIsReassignMode(isReassign);
    setActionErrorMsg(null);
    setActionSuccessMsg(null);
    setChosenDoctor(null);
    setAssignNotes('');
    setDoctorSearch('');
    setSelectedSpeciality('ALL');

    if (dossier) {
      if (dossier.appointmentDate) {
        const rawDate = dossier.appointmentDate.split('T')[0];
        setAssignDate(rawDate);
      }
      setAssignTime(dossier.appointmentTime || '');
    }

    setIsAssignModalOpen(true);
    fetchFreeDoctors('', 'ALL');
  };

  // Re-trigger doctor search with debounce
  useEffect(() => {
    if (!isAssignModalOpen) return;
    const timer = setTimeout(() => {
      fetchFreeDoctors(doctorSearch, selectedSpeciality);
    }, 280);
    return () => clearTimeout(timer);
  }, [doctorSearch, selectedSpeciality, isAssignModalOpen, fetchFreeDoctors]);

  // Unique Speciality List for Filter Pill
  const uniqueSpecialities = useMemo(() => {
    const set = new Set();
    availableDoctors.forEach((d) => {
      if (d.speciality) set.add(d.speciality);
    });
    return Array.from(set);
  }, [availableDoctors]);

  // --- 4. Submit Doctor Assignment or Reassignment ---
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    if (!chosenDoctor?._id) {
      setActionErrorMsg("Please choose a doctor from the list.");
      return;
    }

    const currentDocId = dossier?.doctorId?._id || dossier?.doctorId;
    if (isReassignMode && currentDocId && currentDocId.toString() === chosenDoctor._id.toString()) {
      setActionErrorMsg("Appointment is already assigned to this doctor. Please pick a different doctor.");
      return;
    }

    setAssignSubmitting(true);
    setActionErrorMsg(null);
    setActionSuccessMsg(null);

    try {
      const targetApptId = dossier?._id || appointmentParamId;

      if (isReassignMode) {
        const payload = {
          appointmentId: targetApptId,
          newDoctorId: chosenDoctor._id,
          reason: assignNotes.trim() || undefined,
          appointmentDate: assignDate || undefined,
          appointmentTime: assignTime || undefined
        };

        const res = await ClinicAPI.reassignAppointmentToDoctor(payload);
        if (res && res.success) {
          setActionSuccessMsg(res.message || "Appointment successfully reassigned.");
          if (res.data) setDossier(res.data);
          else fetchDossier();
          setTimeout(() => setIsAssignModalOpen(false), 1200);
        } else {
          setActionErrorMsg(res?.message || "Failed to reassign appointment.");
        }
      } else {
        const payload = {
          appointmentId: targetApptId,
          doctorId: chosenDoctor._id,
          notes: assignNotes.trim() || undefined,
          appointmentDate: assignDate || undefined,
          appointmentTime: assignTime || undefined
        };

        const res = await ClinicAPI.assignAppointmentToDoctor(payload);
        if (res && res.success) {
          setActionSuccessMsg(res.message || "Doctor successfully assigned.");
          if (res.data) setDossier(res.data);
          else fetchDossier();
          setTimeout(() => setIsAssignModalOpen(false), 1200);
        } else {
          setActionErrorMsg(res?.message || "Failed to assign doctor.");
        }
      }
    } catch (err) {
      console.error("Error submitting doctor assignment:", err);
      const serverMsg = err?.response?.data?.message || err?.message || "Internal server error occurred.";
      setActionErrorMsg(serverMsg);
    } finally {
      setAssignSubmitting(false);
    }
  };

  // --- 5. Open Settlement & Discharge Modal (Step 2) ---
  const handleOpenSettlementModal = () => {
    const breakdown = pendingSettlementInfo?.billingBreakdown;
    const balanceDue = breakdown?.pendingBalanceToCollect ?? 0;
    const refundDue = breakdown?.refundDueToUser ?? 0;

    setSettlementCollectedAmount(balanceDue > 0 ? balanceDue : 0);
    setSettlementPaymentMethod("Cash");
    setSettlementTxnRef("");
    setSettlementError(null);

    if (refundDue > 0) {
      setSettlementNotes(`${breakdown?.actualStayDays || 1}-day actual stay settled; ₹${refundDue} excess deposit refunded at counter.`);
    } else if (balanceDue > 0) {
      setSettlementNotes(`Collected final stay balance of ₹${balanceDue} at reception counter.`);
    } else {
      setSettlementNotes("Final settlement verified. No balance due. Bed cleared.");
    }

    setIsSettlementModalOpen(true);
  };

  // --- 6. Submit Final Settlement & Complete Discharge ---
  const handleConfirmSettlementAndDischarge = async (e) => {
    e.preventDefault();
    setSettlementSubmitting(true);
    setSettlementError(null);

    try {
      const targetId = dossier?.bookingId || dossier?._id || appointmentParamId;
      const payload = {
        paymentMethod: settlementPaymentMethod,
        collectedAmount: Number(settlementCollectedAmount) || 0,
        transactionReference: settlementTxnRef.trim() || undefined,
        notes: settlementNotes.trim() || "IPD case settled and discharged at reception",
      };

      const res = await ClinicAPI.settleAndDischargeIpdCase(targetId, payload);
      if (res && res.success) {
        setSettlementResultData(res);
        setIsSettlementModalOpen(false);
        fetchDossier(); // Refresh dossier status
      } else {
        setSettlementError(res?.message || "Failed to process settlement & discharge.");
      }
    } catch (err) {
      console.error("Error processing settlement and discharge:", err);
      setSettlementError(err?.response?.data?.message || err?.message || "Server error processing discharge settlement.");
    } finally {
      setSettlementSubmitting(false);
    }
  };

  // --- 7. Print Discharge File Sticker ---
  const handlePrintSticker = () => {
    window.print();
  };

  const isAppointmentClosed =
    dossier?.status?.toLowerCase() === 'completed' ||
    dossier?.status?.toLowerCase() === 'cancelled';

  const hasAssignedDoctor = !!dossier?.doctorId;
  const currentAttendingDoc = typeof dossier?.doctorId === 'object' ? dossier.doctorId : null;
  const isReadyForSettlement = !!pendingSettlementInfo && !isAppointmentClosed;

  return (
    <div className="min-h-screen bg-slate-50/50 max-w-7xl mx-auto text-slate-800 antialiased select-none text-left">

      {/* Dedicated Print CSS when Sticker Modal is Open */}
      {isStickerModalOpen && (
        <style>{`
          @media print {
            @page {
              margin: 6mm;
            }
            body {
              background: #ffffff !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        `}</style>
      )}

      {/* Top Navigation & Action Buttons */}
      <div className="flex items-center justify-between gap-4 mb-6 print:hidden flex-wrap">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-2xs hover:shadow-xs"
        >
          <ArrowLeft size={16} />
          <span>Back to Admissions</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* GENERATE PDF REPORT BUTTON */}
          {dossier && (
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3d3f96] hover:bg-[#2e3077] text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm shadow-indigo-900/20"
            >
              <FileText size={16} />
              <span>Generate PDF Report</span>
            </button>
          )}

          {/* PRINT DISCHARGE FILE STICKER BUTTON */}
          {dossier && (
            <button
              type="button"
              onClick={() => setIsStickerModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <Tag size={16} />
              <span>Discharge Sticker</span>
            </button>
          )}

          {/* IPD SETTLEMENT & DISCHARGE TRIGGER BUTTON */}
          {isReadyForSettlement && (
            <button
              type="button"
              onClick={handleOpenSettlementModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-emerald-700/20 animate-pulse"
            >
              <LogOut size={15} />
              <span>Settle Bill &amp; Discharge</span>
            </button>
          )}

          {/* Quick Doctor Assignment Trigger */}
          {dossier && !isAppointmentClosed && (
            <button
              type="button"
              onClick={() => handleOpenAssignModal(hasAssignedDoctor)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
                hasAssignedDoctor
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                  : 'bg-[#3d3f96] hover:bg-[#2b2d75] text-white shadow-indigo-950/20'
              }`}
            >
              {hasAssignedDoctor ? (
                <>
                  <ArrowRightLeft size={15} />
                  <span>Reassign Doctor</span>
                </>
              ) : (
                <>
                  <UserPlus size={15} />
                  <span>Assign Doctor</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsReportModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-2xs hover:shadow-xs"
            title="Print Medical Report"
          >
            <Printer size={16} />
            <span className="hidden sm:inline">Print File</span>
          </button>
        </div>
      </div>

      {/* Main Dossier Card Container */}
      <div className={`bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 sm:p-9 space-y-7 print:border-none print:shadow-none print:p-0 ${isStickerModalOpen ? 'print:hidden' : ''}`}>

        {/* Header Record Title */}
        <div className="border-b border-slate-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[11px] font-black uppercase text-[#3d3f96] bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-xl">
                Clinical Dossier
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-mono tracking-wider">
                {dossier?.bookingId || appointmentParamId}
              </h1>
              {dossier?._id && (
                <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
                  ID: {dossier._id}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-bold">
              360-Degree Patient Admission &amp; Medical Consultation File
            </p>
            {dossier && (
              <div className="flex items-center gap-3 flex-wrap text-[11px] text-slate-400 font-mono pt-0.5">
                {dossier.createdAt && (
                  <span>Created: {new Date(dossier.createdAt).toLocaleString()}</span>
                )}
                {dossier.updatedAt && (
                  <span>&bull; Updated: {new Date(dossier.updatedAt).toLocaleString()}</span>
                )}
              </div>
            )}
          </div>

          {dossier && (
            <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
              <span
                className={`text-[11px] font-black uppercase px-3 py-1.5 rounded-xl border ${
                  dossier.status === 'Completed'
                    ? 'bg-slate-100 text-slate-700 border-slate-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {dossier.status || "Confirmed"}
              </span>
              <span className="text-[11px] font-black uppercase px-3 py-1.5 rounded-xl bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                {dossier.paymentStatus || "Paid"}
              </span>
            </div>
          )}
        </div>

        {/* Dynamic State Management */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 text-center space-y-3">
            <Loader2 className="animate-spin text-[#3d3f96]" size={42} />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Retrieving patient record dossier...
            </p>
          </div>
        ) : error || !dossier ? (
          <div className="p-12 text-center bg-slate-50 rounded-3xl border border-slate-200/60 border-dashed space-y-3 my-6">
            <AlertCircle size={40} className="text-rose-400 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">Dossier Unavailable</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {error || "Unable to load the complete clinical file for this appointment record."}
            </p>
            <button
              type="button"
              onClick={() => router.back()}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              Back to Appointments
            </button>
          </div>
        ) : (
          <div className="space-y-6">

            {/* --- IPD DISCHARGE PENDING CALLOUT BANNER --- */}
            {isReadyForSettlement && (
              <div className="p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/20">
                    <LogOut size={20} />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-white">
                        Discharge Ready
                      </span>
                      <h4 className="text-sm font-black text-slate-900">
                        Doctor Has Cleared Patient for Discharge
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      Doctor: <strong>{pendingSettlementInfo.doctor?.name || "Attending Consultant"}</strong> &bull; Stay: <strong>{pendingSettlementInfo.billingBreakdown?.actualStayDays || 1} Days ({pendingSettlementInfo.billingBreakdown?.exactStayHours || 24} hrs)</strong>
                    </p>
                    <div className="text-xs font-bold pt-1">
                      {pendingSettlementInfo.billingBreakdown?.refundDueToUser > 0 ? (
                        <span className="text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">
                          Refund Due to Patient: ₹{pendingSettlementInfo.billingBreakdown.refundDueToUser}
                        </span>
                      ) : pendingSettlementInfo.billingBreakdown?.pendingBalanceToCollect > 0 ? (
                        <span className="text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                          Pending Balance to Collect: ₹{pendingSettlementInfo.billingBreakdown.pendingBalanceToCollect}
                        </span>
                      ) : (
                        <span className="text-slate-600">All Charges Settled (₹0 Balance)</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenSettlementModal}
                  className="px-5 py-3 rounded-xl bg-[#3d3f96] hover:bg-[#2b2d75] text-white text-xs font-black uppercase tracking-wider shadow-md shadow-indigo-950/15 flex items-center justify-center gap-2 shrink-0 transition-all cursor-pointer"
                >
                  <Receipt size={14} />
                  <span>Settle Bill &amp; Release Bed</span>
                </button>
              </div>
            )}

            {/* Top Status & Lifecycle Banner */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-500">Category:</span>
                  <span className="font-black text-slate-900 uppercase bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {dossier.bookingType || "Admission"}
                  </span>
                  <span className="font-bold text-slate-500">• Mode:</span>
                  <span className="font-bold text-[#3d3f96] bg-indigo-50/60 px-2 py-0.5 rounded">
                    {dossier.consultationType || "Clinic Visit"}
                  </span>
                  {dossier.bedBookingType && (
                    <>
                      <span className="font-bold text-slate-500">• Bed Type:</span>
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        {dossier.bedBookingType}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-500">Method:</span>
                  <span className="font-bold text-slate-800 font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                    {dossier.paymentMethod || dossier.paymentDetails?.method || "Online"}
                  </span>
                </div>
              </div>

              {/* Schedule, Token, Reschedule & Hold Metadata */}
              <div className="pt-2.5 border-t border-slate-200/70 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Appt Date</span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} className="text-[#3d3f96]" />
                    {dossier.appointmentDate ? new Date(dossier.appointmentDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Time Slot</span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Clock size={12} className="text-[#3d3f96]" />
                    {dossier.appointmentTime || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Token / Room</span>
                  <span className="font-mono font-bold text-slate-800 block mt-0.5">
                    {dossier.formattedToken || dossier.tokenNumber || '—'} {dossier.opdRoomNumber ? `(${dossier.opdRoomNumber})` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Token Interval / Skips</span>
                  <span className="font-mono font-bold text-slate-700 block mt-0.5">
                    {dossier.tokenIntervalMinutes ?? 15} mins &bull; Skips: {dossier.tokenSkipCount ?? 0} {dossier.isTokenSkipped ? '(Skipped)' : ''}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Reschedules / Cancels</span>
                  <span className="font-mono font-bold text-slate-700 block mt-0.5">
                    {dossier.rescheduleCount ?? 0} Resched &bull; {dossier.cancellationCount ?? 0} Cancel
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Hold Window</span>
                  <span className="font-mono font-bold text-slate-700 block mt-0.5">
                    {dossier.admissionHoldMinutes ?? 30} mins
                  </span>
                </div>
              </div>

              {(dossier.rescheduleReason || dossier.tokenSkipReason || dossier.admissionHoldExpiresAt) && (
                <div className="pt-2 border-t border-slate-200/70 flex flex-wrap gap-4 text-[11px] text-slate-600">
                  {dossier.rescheduleReason && (
                    <span><strong>Reschedule Reason:</strong> {dossier.rescheduleReason}</span>
                  )}
                  {dossier.tokenSkipReason && (
                    <span><strong>Token Skip Reason:</strong> {dossier.tokenSkipReason}</span>
                  )}
                  {dossier.tokenSkippedAt && (
                    <span><strong>Skipped At:</strong> {new Date(dossier.tokenSkippedAt).toLocaleString()}</span>
                  )}
                  {dossier.admissionHoldExpiresAt && (
                    <span><strong>Hold Expires:</strong> {new Date(dossier.admissionHoldExpiresAt).toLocaleString()}</span>
                  )}
                </div>
              )}
            </div>

            {/* 1. Patient Profile & Account Holder Card */}
            {(() => {
              const primaryPatient = dossier.patients?.[0] || {};
              const user = dossier.userId || {};
              const allPatients = Array.isArray(dossier.patients) ? dossier.patients : [];

              return (
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                    <div className="flex items-center gap-2 text-[#3d3f96]">
                      <User size={18} />
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                        Patient Profile &amp; Account Holder
                      </h4>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                      {primaryPatient.relation || "SELF"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Patient Name</span>
                      <strong className="text-sm text-slate-900 block mt-0.5">
                        {primaryPatient.patientName || user.name || "Primary User"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Age / Gender</span>
                      <span className="text-slate-800 font-bold block mt-0.5">
                        {primaryPatient.patientAge ?? '30'} Yrs • {primaryPatient.gender || user.gender || 'Male'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Contact Phone</span>
                      <span className="text-slate-800 font-bold block mt-0.5 font-mono">
                        {user.phone || "Not Provided"}
                      </span>
                    </div>
                  </div>

                  {/* Account Holder (userId) Full Details */}
                  {user && (user._id || user.name || user.email) && (
                    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-3">
                        {user.profilePic && (
                          <img
                            src={getMediaUrl(user.profilePic)}
                            alt={user.name || "User"}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        )}
                        <div>
                          <span className="text-[10px] font-black uppercase text-slate-400 block">Booked By (User Account)</span>
                          <div className="font-bold text-slate-900">
                            {user.name} <span className="font-mono text-[10px] text-slate-400">({user._id})</span>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap text-[11px] text-slate-600 mt-0.5">
                            {user.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail size={11} className="text-slate-400" /> {user.email}
                              </span>
                            )}
                            {user.dob && (
                              <span>DOB: {new Date(user.dob).toLocaleDateString()}</span>
                            )}
                            {user.gender && <span>Gender: {user.gender}</span>}
                          </div>
                        </div>
                      </div>

                      {dossier.address && (
                        <div className="text-right">
                          <span className="text-[10px] font-black uppercase text-slate-400 block">Address Type</span>
                          <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 mt-0.5">
                            <Home size={11} className="text-[#3d3f96]" />
                            {dossier.address.addressType || "Home"}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Full Patients List */}
                  {allPatients.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                        Registered Patient(s) ({allPatients.length})
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {allPatients.map((p, idx) => (
                          <div
                            key={p._id || idx}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-black text-slate-900 flex items-center gap-2">
                                <span>{p.patientName}</span>
                                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                                  {p.relation || "SELF"}
                                </span>
                                {p.isMainUser && (
                                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-indigo-50 text-[#3d3f96]">
                                    Main User
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                                Age: {p.patientAge} &bull; Gender: {p.gender}
                                {p.reasonForVisit ? ` • Reason: ${p.reasonForVisit}` : ''}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(dossier.bookingReason || primaryPatient.reasonForVisit) && (
                    <div className="pt-2 border-t border-slate-50 space-y-1.5">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                        Chief Medical Complaint
                      </span>
                      <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed font-medium">
                        &ldquo;{dossier.bookingReason || primaryPatient.reasonForVisit}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 2. Attending Specialist Card (With Quick Assign / Reassign Button) */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2 text-[#3d3f96]">
                  <Stethoscope size={18} />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Attending Specialist
                  </h4>
                </div>

                {!isAppointmentClosed && (
                  <button
                    type="button"
                    onClick={() => handleOpenAssignModal(hasAssignedDoctor)}
                    className="text-xs font-black text-[#3d3f96] hover:text-[#282a69] hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    {hasAssignedDoctor ? (
                      <>
                        <ArrowRightLeft size={13} />
                        <span>Change / Reassign Doctor</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={13} />
                        <span>Assign Doctor Now</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {hasAssignedDoctor && currentAttendingDoc ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0">
                        <img
                          src={getMediaUrl(currentAttendingDoc.profileImage) || DOC_PLACEHOLDER}
                          alt={currentAttendingDoc.name || "Doctor"}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = DOC_PLACEHOLDER; }}
                        />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="text-sm font-black text-slate-900 truncate">
                            {currentAttendingDoc.name}
                          </h5>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                            {currentAttendingDoc.dutyStatus || "On Duty"}
                          </span>
                          {dossier.doctorAcceptanceStatus && (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                              {dossier.doctorAcceptanceStatus}
                            </span>
                          )}
                          {dossier.isDoctorSelectedAlready && (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100">
                              Pre-Selected by Patient
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#3d3f96] truncate">
                          {currentAttendingDoc.speciality} {currentAttendingDoc.qualification ? `(${currentAttendingDoc.qualification})` : ''}
                          {currentAttendingDoc.experienceYears ? ` • ${currentAttendingDoc.experienceYears} Yrs Exp` : ''}
                        </p>
                        {currentAttendingDoc.phone && (
                          <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                            <Phone size={11} /> {currentAttendingDoc.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Consultation Fee</span>
                      <strong className="text-sm font-mono font-black text-slate-900 block mt-0.5">
                        ₹{currentAttendingDoc.fees?.clinic || currentAttendingDoc.fees?.online || 900}
                      </strong>
                      {currentAttendingDoc.fees && (
                        <span className="text-[10px] font-mono text-slate-400 block">
                          Clinic: ₹{currentAttendingDoc.fees.clinic ?? 0} &bull; Online: ₹{currentAttendingDoc.fees.online ?? 0} &bull; Home: ₹{currentAttendingDoc.fees.home ?? 0}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Doctor Response & Metadata Row */}
                  <div className="pt-3 border-t border-slate-50 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Doctor Responded At</span>
                      <span className="font-mono text-slate-700 font-bold block mt-0.5">
                        {dossier.doctorRespondedAt ? new Date(dossier.doctorRespondedAt).toLocaleString() : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Languages</span>
                      <span className="text-slate-700 font-bold block mt-0.5">
                        {Array.isArray(currentAttendingDoc.languages) && currentAttendingDoc.languages.length > 0
                          ? currentAttendingDoc.languages.join(', ')
                          : 'Standard'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Rejection / Pending Info</span>
                      <span className="text-slate-700 font-bold block mt-0.5">
                        {dossier.doctorRejectionReason || (dossier.pendingDoctorId ? `Pending: ${dossier.pendingDoctorId}` : 'None')}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-amber-50/60 border border-amber-200/80 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-amber-900 uppercase">
                        Doctor Pending Assignment
                      </h5>
                      <p className="text-xs text-amber-700 font-medium">
                        No doctor has been confirmed yet for this clinical admission.
                      </p>
                    </div>
                  </div>

                  {!isAppointmentClosed && (
                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal(false)}
                      className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2b2d75] text-white rounded-xl text-xs font-black tracking-wider transition-all cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      Assign Free Doctor
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 2B. Clinic Facility & Case Linkages Card */}
            {(dossier.clinicId || dossier.prescriptionId || dossier.opdAppointmentId || dossier.ambulanceId || dossier.isReferredCase) && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[#3d3f96]">
                    <Building2 size={18} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Facility &amp; Case References
                    </h4>
                  </div>
                  {dossier.isReferredCase && (
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-100">
                      Referred Case
                    </span>
                  )}
                </div>

                {dossier.clinicId && typeof dossier.clinicId === 'object' && (
                  <div className="flex items-center gap-4 flex-wrap">
                    {dossier.clinicId.image && (
                      <img
                        src={getMediaUrl(dossier.clinicId.image)}
                        alt={dossier.clinicId.clinicName || dossier.clinicId.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                    <div className="space-y-0.5 text-xs">
                      <h5 className="text-sm font-black text-slate-900">
                        {dossier.clinicId.clinicName || dossier.clinicId.name}
                      </h5>
                      <p className="text-slate-600 font-medium flex items-center gap-1">
                        <MapPin size={12} className="text-[#3d3f96]" />
                        {[dossier.clinicId.address, dossier.clinicId.city, dossier.clinicId.state].filter(Boolean).join(', ')}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        Contact Person: {dossier.clinicId.name} &bull; Clinic ID: {dossier.clinicId._id}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-50 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Prescription ID</span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5">
                      {dossier.prescriptionId || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">OPD / Ambulance Ref</span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5">
                      OPD: {dossier.opdAppointmentId || '—'} &bull; Amb: {dossier.ambulanceId || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">External Referral</span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5">
                      {dossier.isReferredCase
                        ? `By: ${dossier.referredByDoctorId || '—'} (Ref: ${dossier.referralRecordId || dossier.referredFromAppointmentId || '—'})`
                        : 'Direct / Non-Referred'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Inpatient Ward Stay & Bed Allocation */}
            {(dossier.wardName || dossier.wardId || dossier.bedId) && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Bed size={18} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Inpatient Ward &amp; Bed Allocation
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-black text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      {dossier.stayDuration || 1} Days Stay
                    </span>
                    {dossier.bedId?.status && (
                      <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
                        Bed Status: {dossier.bedId.status}
                      </span>
                    )}
                    {dossier.status === 'Completed' && (
                      <span className="text-xs font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                        Bed Released (Available)
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Ward Category</span>
                    <strong className="text-slate-900 block mt-0.5">
                      {dossier.wardName || dossier.wardId?.name}
                    </strong>
                    {dossier.wardId?.type && (
                      <span className="text-[10px] text-slate-500 font-bold">Type: {dossier.wardId.type}</span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Bed Number</span>
                    <span className="font-mono font-black text-emerald-700 block mt-0.5">
                      Bed #{dossier.bedNumber || dossier.bedId?.bedNumber} ({dossier.bedBookingType || "General-Bed"})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Tariff Per Day</span>
                    <span className="font-mono font-black text-slate-900 block mt-0.5">
                      ₹{dossier.bedId?.pricePerDay ?? dossier.wardId?.pricePerDay ?? 0} / day
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Stay Dates</span>
                    <span className="text-slate-800 font-bold block mt-0.5">
                      {dossier.startDate ? new Date(dossier.startDate).toLocaleDateString() : ''} to {dossier.endDate ? new Date(dossier.endDate).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>

                {dossier.admissionReferral && (
                  <div className="pt-3 border-t border-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[10px] font-black uppercase text-slate-400">
                      Admission Referral Status:
                    </span>
                    <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                      {dossier.admissionReferral.status || "None"}
                      {dossier.admissionReferral.wardType ? ` • ${dossier.admissionReferral.wardType}` : ''}
                      {dossier.admissionReferral.triageLevel ? ` • Triage: ${dossier.admissionReferral.triageLevel}` : ''}
                      {dossier.admissionReferral.reason ? ` • ${dossier.admissionReferral.reason}` : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* 3B. Clinical Summary, Vitals & Uploaded Reports */}
            {dossier.clinicalSummary && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[#3d3f96]">
                    <Activity size={18} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Clinical Summary, Vitals &amp; Medical Notes
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {dossier.clinicalSummary.triagePriority && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-100">
                        Triage: {dossier.clinicalSummary.triagePriority}
                      </span>
                    )}
                    {dossier.clinicalSummary.bloodGroup && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-100">
                        Blood: {dossier.clinicalSummary.bloodGroup}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Chief Complaint</span>
                    <p className="font-bold text-slate-800">{dossier.clinicalSummary.chiefComplaint || '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Diagnosis</span>
                    <p className="font-bold text-slate-800">{dossier.clinicalSummary.diagnosis || '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Treatment Result</span>
                    <p className="font-bold text-slate-800">{dossier.clinicalSummary.treatmentResult || '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2 lg:col-span-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Investigations Advised</span>
                    <p className="font-bold text-slate-800">{dossier.clinicalSummary.investigation || '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Doctor Suggestions</span>
                    <p className="font-bold text-slate-800">{dossier.clinicalSummary.doctorSuggestions || '—'}</p>
                  </div>
                </div>

                {/* Vitals Snapshot */}
                {dossier.clinicalSummary.vitals && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-[#3d3f96] tracking-wider">
                        Patient Vitals
                      </span>
                      {dossier.clinicalSummary.vitals.recordedAt && (
                        <span className="text-[10px] font-mono text-slate-500">
                          Recorded: {new Date(dossier.clinicalSummary.vitals.recordedAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">BP</span>
                        <span className="font-mono font-bold text-slate-800">{dossier.clinicalSummary.vitals.bp || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Pulse</span>
                        <span className="font-mono font-bold text-slate-800">{dossier.clinicalSummary.vitals.pulse || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Temp</span>
                        <span className="font-mono font-bold text-slate-800">{dossier.clinicalSummary.vitals.temp || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">SpO2</span>
                        <span className="font-mono font-bold text-slate-800">{dossier.clinicalSummary.vitals.spo2 || '—'}</span>
                      </div>
                    </div>
                    {dossier.clinicalSummary.vitals.notes && (
                      <p className="text-[11px] text-slate-600 font-medium">
                        Vitals Notes: {dossier.clinicalSummary.vitals.notes}
                      </p>
                    )}
                  </div>
                )}

                {/* Admission / Surgery / Discharge Summary Fields */}
                {(dossier.clinicalSummary.admissionNote ||
                  dossier.clinicalSummary.dischargeNote ||
                  dossier.clinicalSummary.dischargedAt ||
                  dossier.clinicalSummary.dateOfSurgery ||
                  dossier.clinicalSummary.conditionDuringAdmission ||
                  dossier.clinicalSummary.conditionDuringDischarge ||
                  dossier.clinicalSummary.dischargeSummaryPdf ||
                  (Array.isArray(dossier.clinicalSummary.uploadedReports) && dossier.clinicalSummary.uploadedReports.length > 0)) && (
                  <div className="pt-2 border-t border-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {dossier.clinicalSummary.admissionNote && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Admission Note</span>
                        <span className="text-slate-700 font-medium">{dossier.clinicalSummary.admissionNote}</span>
                      </div>
                    )}
                    {dossier.clinicalSummary.dischargeNote && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Discharge Note</span>
                        <span className="text-slate-700 font-medium">{dossier.clinicalSummary.dischargeNote}</span>
                      </div>
                    )}
                    {dossier.clinicalSummary.conditionDuringAdmission && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Condition on Admission</span>
                        <span className="text-slate-700 font-medium">{dossier.clinicalSummary.conditionDuringAdmission}</span>
                      </div>
                    )}
                    {dossier.clinicalSummary.conditionDuringDischarge && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Condition on Discharge</span>
                        <span className="text-slate-700 font-medium">{dossier.clinicalSummary.conditionDuringDischarge}</span>
                      </div>
                    )}
                    {dossier.clinicalSummary.dateOfSurgery && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Date of Surgery</span>
                        <span className="font-mono text-slate-700 font-bold">
                          {new Date(dossier.clinicalSummary.dateOfSurgery).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {dossier.clinicalSummary.dischargedAt && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Discharged At</span>
                        <span className="font-mono text-slate-700 font-bold">
                          {new Date(dossier.clinicalSummary.dischargedAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {dossier.clinicalSummary.dischargeSummaryPdf && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Discharge Summary PDF</span>
                        <a
                          href={getMediaUrl(dossier.clinicalSummary.dischargeSummaryPdf)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#3d3f96] font-bold underline"
                        >
                          View Discharge PDF
                        </a>
                      </div>
                    )}
                    {Array.isArray(dossier.clinicalSummary.uploadedReports) && dossier.clinicalSummary.uploadedReports.length > 0 && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Uploaded Reports</span>
                        <div className="flex flex-wrap gap-2">
                          {dossier.clinicalSummary.uploadedReports.map((rep, idx) => (
                            <a
                              key={idx}
                              href={getMediaUrl(typeof rep === 'string' ? rep : rep?.url || rep?.fileUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 bg-slate-100 rounded-lg text-[11px] font-bold text-[#3d3f96] hover:bg-slate-200"
                            >
                              Report #{idx + 1}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 3C. Clinic Pharmacy Referral & Prescribed Medicines */}
            {dossier.clinicPharmacyReferral && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[#3d3f96]">
                    <Pill size={18} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Clinic Pharmacy Referral &amp; Medications
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                      Status: {dossier.clinicPharmacyReferral.status || 'None'}
                    </span>
                    {dossier.clinicPharmacyReferral.acceptanceStatus && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                        {dossier.clinicPharmacyReferral.acceptanceStatus}
                      </span>
                    )}
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-100">
                      Pay: {dossier.clinicPharmacyReferral.paymentStatus || 'Pending'}
                    </span>
                  </div>
                </div>

                {/* Pharmacy Summary Metadata */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Pharmacy ID</span>
                    <span className="font-mono font-bold text-slate-800 break-all">
                      {dossier.clinicPharmacyReferral.pharmacyId || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Pharmacy Amt</span>
                    <span className="font-mono font-black text-[#3d3f96]">
                      ₹{dossier.clinicPharmacyReferral.totalPharmacyAmount ?? 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Sent At</span>
                    <span className="font-mono font-bold text-slate-700">
                      {dossier.clinicPharmacyReferral.sentAt ? new Date(dossier.clinicPharmacyReferral.sentAt).toLocaleString() : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Responded At</span>
                    <span className="font-mono font-bold text-slate-700">
                      {dossier.clinicPharmacyReferral.respondedAt ? new Date(dossier.clinicPharmacyReferral.respondedAt).toLocaleString() : '—'}
                    </span>
                  </div>
                </div>

                {dossier.clinicPharmacyReferral.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium">
                    <strong>Pharmacy Notes:</strong> {dossier.clinicPharmacyReferral.notes}
                  </p>
                )}

                {(dossier.clinicPharmacyReferral.medicineNote ||
                  dossier.clinicPharmacyReferral.rejectionReason ||
                  dossier.clinicPharmacyReferral.paymentMode ||
                  dossier.clinicPharmacyReferral.paymentNotemessage) && (
                  <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                    {dossier.clinicPharmacyReferral.paymentMode && (
                      <span><strong>Payment Mode:</strong> {dossier.clinicPharmacyReferral.paymentMode}</span>
                    )}
                    {dossier.clinicPharmacyReferral.paymentNotemessage && (
                      <span><strong>Payment Note:</strong> {dossier.clinicPharmacyReferral.paymentNotemessage}</span>
                    )}
                    {dossier.clinicPharmacyReferral.medicineNote && (
                      <span><strong>Medicine Note:</strong> {dossier.clinicPharmacyReferral.medicineNote}</span>
                    )}
                    {dossier.clinicPharmacyReferral.rejectionReason && (
                      <span className="text-rose-600"><strong>Rejection Reason:</strong> {dossier.clinicPharmacyReferral.rejectionReason}</span>
                    )}
                  </div>
                )}

                {/* Medicines Cards */}
                {Array.isArray(dossier.clinicPharmacyReferral.medicines) && dossier.clinicPharmacyReferral.medicines.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                      Prescribed Medicines ({dossier.clinicPharmacyReferral.medicines.length})
                    </span>
                    <div className="space-y-2.5">
                      {dossier.clinicPharmacyReferral.medicines.map((med, idx) => (
                        <div
                          key={med._id || idx}
                          className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between flex-wrap gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <strong className="text-sm text-slate-900">{med.name}</strong>
                                {med.strength && (
                                  <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                                    {med.strength}
                                  </span>
                                )}
                                <span
                                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                                    med.isAvailable
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {med.isAvailable ? 'Available' : 'Unavailable'}
                                </span>
                                {med.isTicked && (
                                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                    Dispense Ticked
                                  </span>
                                )}
                              </div>
                              {med.saltComposition && (
                                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                                  {med.saltComposition} {med.packaging ? `• ${med.packaging}` : ''}
                                </p>
                              )}
                            </div>

                            <div className="text-right">
                              <span className="font-mono font-black text-slate-900 text-sm block">
                                ₹{med.unitPrice ?? 0}
                              </span>
                              <span className="text-[10px] text-slate-500 font-bold">
                                Qty: {med.quantity ?? 1} {med.dispenseQuantity ? `(${med.dispenseQuantity})` : ''}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200/60 text-[11px]">
                            <div>
                              <span className="text-slate-400 font-bold uppercase block text-[9px]">Dose / Interval</span>
                              <span className="font-bold text-slate-800">{med.dose || med.doseInterval || '—'}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-bold uppercase block text-[9px]">Frequency</span>
                              <span className="font-bold text-slate-800">{med.frequency || '—'}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-bold uppercase block text-[9px]">Duration</span>
                              <span className="font-bold text-slate-800">{med.duration || '—'}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-bold uppercase block text-[9px]">Instructions</span>
                              <span className="font-bold text-slate-800">{med.instructions || med.administrationTiming || '—'}</span>
                            </div>
                          </div>

                          {med.timeSchedule && (
                            <div className="flex items-center flex-wrap gap-2 pt-1 text-[10px]">
                              <span className="font-black uppercase text-slate-400">Schedule:</span>
                              {med.timeSchedule.morning && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold">Morning</span>}
                              {med.timeSchedule.afternoon && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold">Afternoon</span>}
                              {med.timeSchedule.evening && <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-bold">Evening</span>}
                              {med.timeSchedule.night && <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-bold">Night</span>}
                              {med.timeSchedule.mealRelation && (
                                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-bold">
                                  {med.timeSchedule.mealRelation}
                                </span>
                              )}
                              {Array.isArray(med.timeSchedule.customTimes) && med.timeSchedule.customTimes.length > 0 && (
                                <span className="font-mono text-slate-600">
                                  ({med.timeSchedule.customTimes.join(', ')})
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 pt-1">
                            {med.prescribedByName && (
                              <span>Prescribed By: <strong>{med.prescribedByName}</strong></span>
                            )}
                            {med.medicineNote && (
                              <span className="text-rose-600 font-bold">Note: {med.medicineNote}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3D. Clinic Lab Referral, Tests & Sample Tracking */}
            {dossier.clinicLabReferral && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[#3d3f96]">
                    <FlaskConical size={18} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Clinic Lab Referral, Diagnostics &amp; Sample Details
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {dossier.clinicLabReferral.priority && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-100">
                        Priority: {dossier.clinicLabReferral.priority}
                      </span>
                    )}
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {dossier.clinicLabReferral.status || 'None'}
                    </span>
                    {dossier.clinicLabReferral.acceptanceStatus && (
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                        {dossier.clinicLabReferral.acceptanceStatus}
                      </span>
                    )}
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-100">
                      Pay: {dossier.clinicLabReferral.paymentStatus || 'Pending'} ({dossier.clinicLabReferral.paymentMode || 'Online'})
                    </span>
                  </div>
                </div>

                {/* Lab Overview Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Collection Mode / Type</span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {dossier.clinicLabReferral.collectionMode || '—'} ({dossier.clinicLabReferral.collectionType || '—'})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Vials / Qty</span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {dossier.clinicLabReferral.Vial || '—'} {dossier.clinicLabReferral.sampleQuantity ? `(${dossier.clinicLabReferral.sampleQuantity})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Lab Amount</span>
                    <span className="font-mono font-black text-[#3d3f96] block mt-0.5">
                      ₹{dossier.clinicLabReferral.totalLabAmount ?? dossier.clinicLabReferral.testsAmount ?? 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Report Ready</span>
                    <span className="font-bold text-emerald-700 block mt-0.5">
                      {dossier.clinicLabReferral.reportIsReady ? 'Yes (Ready)' : 'Pending'}
                    </span>
                  </div>
                </div>

                {/* Timestamps & Extra Charges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-slate-600">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Lab ID</span>
                    <span className="font-mono font-bold text-slate-700 break-all">{dossier.clinicLabReferral.labId || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Sent / Responded</span>
                    <span className="font-mono block">
                      {dossier.clinicLabReferral.sentAt ? new Date(dossier.clinicLabReferral.sentAt).toLocaleString() : '—'}
                    </span>
                    {dossier.clinicLabReferral.respondedAt && (
                      <span className="font-mono text-slate-400 block">
                        Resp: {new Date(dossier.clinicLabReferral.respondedAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Sample Collected</span>
                    <span className="font-mono block">
                      {dossier.clinicLabReferral.sampleCollectedAt ? new Date(dossier.clinicLabReferral.sampleCollectedAt).toLocaleString() : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Report Ready At</span>
                    <span className="font-mono block">
                      {dossier.clinicLabReferral.reportReadyAt ? new Date(dossier.clinicLabReferral.reportReadyAt).toLocaleString() : '—'}
                    </span>
                  </div>
                </div>

                {(dossier.clinicLabReferral.rapidReportCharge > 0 ||
                  dossier.clinicLabReferral.sampleAtHomeCharge > 0 ||
                  dossier.clinicLabReferral.isRapidReport ||
                  dossier.clinicLabReferral.scheduledDate ||
                  dossier.clinicLabReferral.scheduledTime ||
                  dossier.clinicLabReferral.paidAt) && (
                  <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 pt-1">
                    <span><strong>Rapid Report:</strong> {dossier.clinicLabReferral.isRapidReport ? `Yes (₹${dossier.clinicLabReferral.rapidReportCharge})` : 'No'}</span>
                    <span><strong>Home Sample Fee:</strong> ₹{dossier.clinicLabReferral.sampleAtHomeCharge ?? 0}</span>
                    {dossier.clinicLabReferral.scheduledDate && (
                      <span><strong>Scheduled:</strong> {new Date(dossier.clinicLabReferral.scheduledDate).toLocaleDateString()} {dossier.clinicLabReferral.scheduledTime}</span>
                    )}
                    {dossier.clinicLabReferral.paidAt && (
                      <span><strong>Paid At:</strong> {new Date(dossier.clinicLabReferral.paidAt).toLocaleString()}</span>
                    )}
                  </div>
                )}

                {dossier.clinicLabReferral.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium">
                    <strong>Lab Notes:</strong> {dossier.clinicLabReferral.notes}
                  </p>
                )}

                {/* Ordered Lab Tests List */}
                {Array.isArray(dossier.clinicLabReferral.tests) && dossier.clinicLabReferral.tests.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                      Ordered Lab Tests &amp; Packages ({dossier.clinicLabReferral.tests.length})
                    </span>
                    <div className="space-y-2">
                      {dossier.clinicLabReferral.tests.map((test, idx) => (
                        <div
                          key={test._id || idx}
                          className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-slate-900">{test.name || test.nameOfTest}</strong>
                              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                                {test.itemType || 'LabTest'}
                              </span>
                              <span
                                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                  test.isAvailable
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {test.isAvailable ? 'Available' : 'Unavailable'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {test.Vial ? `Vial: ${test.Vial} • ` : ''}
                              {test.sampleQuantity ? `Qty: ${test.sampleQuantity} • ` : ''}
                              {test.instructions ? `Instructions: ${test.instructions}` : ''}
                            </p>
                            {test.testNote && (
                              <p className="text-[11px] text-amber-700 font-bold">Note: {test.testNote}</p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono font-black text-slate-900 text-sm">
                              ₹{test.price ?? 0}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sample Details Breakdown */}
                {Array.isArray(dossier.clinicLabReferral.sampleDetails) && dossier.clinicLabReferral.sampleDetails.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                      Collected Sample Details ({dossier.clinicLabReferral.sampleDetails.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {dossier.clinicLabReferral.sampleDetails.map((samp, idx) => (
                        <div
                          key={samp._id || idx}
                          className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs flex items-center justify-between gap-2"
                        >
                          <div>
                            <strong className="text-slate-900 block">{samp.nameOfTest}</strong>
                            <span className="text-[11px] text-slate-600">Vial: {samp.Vial}</span>
                          </div>
                          <span className="font-mono font-black text-emerald-800 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                            Qty: {samp.sampleQuantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Home Collection Tracking (when active) */}
                {dossier.clinicLabReferral.homeCollectionTracking &&
                  dossier.clinicLabReferral.homeCollectionTracking.status &&
                  dossier.clinicLabReferral.homeCollectionTracking.status !== 'None' && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                      Home Collection Tracking
                    </span>
                    <div className="flex flex-wrap gap-4 text-[11px] text-slate-700">
                      <span><strong>Status:</strong> {dossier.clinicLabReferral.homeCollectionTracking.status}</span>
                      {dossier.clinicLabReferral.homeCollectionTracking.otp && (
                        <span><strong>OTP:</strong> {dossier.clinicLabReferral.homeCollectionTracking.otp}</span>
                      )}
                      {dossier.clinicLabReferral.homeCollectionTracking.collectedAt && (
                        <span><strong>Collected:</strong> {new Date(dossier.clinicLabReferral.homeCollectionTracking.collectedAt).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3E. Special Services & Bedside Care Team */}
            {((Array.isArray(dossier.specialServices) && dossier.specialServices.length > 0) ||
              (Array.isArray(dossier.bedsideCareTeam) && dossier.bedsideCareTeam.length > 0)) && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-[#3d3f96] border-b border-slate-50 pb-3">
                  <Users size={18} />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Special Services &amp; Bedside Care Team
                  </h4>
                </div>

                {Array.isArray(dossier.specialServices) && dossier.specialServices.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Special Services</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {dossier.specialServices.map((srv, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-bold text-slate-800">
                          {typeof srv === 'string' ? srv : (srv.name || srv.serviceName || JSON.stringify(srv))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(dossier.bedsideCareTeam) && dossier.bedsideCareTeam.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Bedside Care Team</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {dossier.bedsideCareTeam.map((member, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-bold text-slate-800">
                          {typeof member === 'string' ? member : (member.name || member.role || JSON.stringify(member))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. Treatment History & Shift Handover Timeline */}
            {Array.isArray(dossier.treatmentHistory) && dossier.treatmentHistory.length > 0 && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <div className="flex items-center gap-2 text-slate-800">
                    <History size={18} className="text-[#3d3f96]" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      Doctor Handover &amp; Treatment History
                    </h4>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {dossier.treatmentHistory.length} Event(s)
                  </span>
                </div>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {dossier.treatmentHistory.map((step, idx) => (
                    <div key={step._id || idx} className="relative group text-xs">
                      <span className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-[#3d3f96] ring-4 ring-indigo-50" />
                      <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70 space-y-1.5">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-slate-900 uppercase tracking-wider text-[11px]">
                              {step.action || "Duty Log"}
                            </span>
                            {step.acceptanceStatus && (
                              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {step.acceptanceStatus}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">
                            {step.startTime ? new Date(step.startTime).toLocaleString() : ''}
                          </span>
                        </div>

                        {step.notes && (
                          <p className="text-slate-600 font-medium leading-relaxed">
                            {step.notes}
                          </p>
                        )}

                        <div className="flex items-center flex-wrap gap-2 pt-1 text-[10px]">
                          {step.durationDisplay && (
                            <div className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded inline-block">
                              Duration: {step.durationDisplay}
                            </div>
                          )}
                          {step.unacceptedWaitDuration && (
                            <div className="font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded inline-block">
                              Wait Time: {step.unacceptedWaitDuration}
                            </div>
                          )}
                          {step.assignedAt && (
                            <span className="font-mono text-slate-500">
                              Assigned: {new Date(step.assignedAt).toLocaleString()}
                            </span>
                          )}
                          {step.acceptedAt && (
                            <span className="font-mono text-slate-500">
                              Accepted: {new Date(step.acceptedAt).toLocaleString()}
                            </span>
                          )}
                          {step.endTime && (
                            <span className="font-mono text-slate-500">
                              Ended: {new Date(step.endTime).toLocaleString()}
                            </span>
                          )}
                          {step.subscriptionDetails?.isSubscriptionApplied && (
                            <span className="font-bold text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded">
                              Subscription: {step.subscriptionDetails.planName || 'Applied'}
                            </span>
                          )}
                        </div>
                        {step.rejectionReason && (
                          <p className="text-[11px] text-rose-600 font-bold">
                            Rejection Reason: {step.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Itemized Accounting, Insurance & Payment Details Breakdown */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2 text-[#3d3f96]">
                  <Receipt size={18} />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Itemized Accounting Breakdown
                  </h4>
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                  {dossier.paymentStatus || "Paid"}
                </span>
              </div>

              <div className="space-y-2.5 text-xs font-medium text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Doctor Base Consultation Fee</span>
                  <span className="font-mono font-bold text-slate-900">₹{dossier.pricingBreakdown?.baseFee || 0}</span>
                </div>

                {dossier.pricingBreakdown?.originalBaseFee > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Original Base Fee</span>
                    <span className="font-mono font-bold text-slate-500">₹{dossier.pricingBreakdown.originalBaseFee}</span>
                  </div>
                )}

                {dossier.pricingBreakdown?.visitCharges > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Inpatient Ward Stay Charges</span>
                    <span className="font-mono font-bold text-slate-900">₹{dossier.pricingBreakdown.visitCharges}</span>
                  </div>
                )}

                {dossier.pricingBreakdown?.extraCharges > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Extra Facility / Triage Fees</span>
                    <span className="font-mono font-bold text-slate-900">₹{dossier.pricingBreakdown.extraCharges}</span>
                  </div>
                )}

                {dossier.pricingBreakdown?.subtotal > 0 && (
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono font-bold text-slate-900">₹{dossier.pricingBreakdown.subtotal}</span>
                  </div>
                )}

                {dossier.pricingBreakdown?.discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-bold bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                    <span className="flex items-center gap-1">
                      <Percent size={13} /> Coupon ({dossier.couponDetails?.couponCode || "DISCOUNT"})
                    </span>
                    <span className="font-mono">- ₹{dossier.pricingBreakdown.discountAmount}</span>
                  </div>
                )}

                {(dossier.pricingBreakdown?.cancellationFeeApplied > 0 || dossier.pricingBreakdown?.noShowFeeApplied > 0) && (
                  <div className="flex items-center justify-between text-rose-600 font-bold">
                    <span>Cancellation / No-Show Fee</span>
                    <span className="font-mono">
                      ₹{(dossier.pricingBreakdown.cancellationFeeApplied || 0) + (dossier.pricingBreakdown.noShowFeeApplied || 0)}
                    </span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between text-slate-900">
                  <span className="text-xs font-black uppercase">Net Total Billed</span>
                  <strong className="text-2xl font-black font-mono text-[#3d3f96]">
                    ₹{dossier.totalAmount}
                  </strong>
                </div>
              </div>

              {/* Complete Payment Gateway Metadata */}
              {dossier.paymentDetails && (
                <div className="pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500 space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span>Payment Ref: {dossier.paymentDetails.razorpayPaymentId || '—'}</span>
                    {dossier.paymentDetails.paidAt && (
                      <span>Paid At: {new Date(dossier.paymentDetails.paidAt).toLocaleString()}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between flex-wrap gap-2 text-[10px] text-slate-400">
                    {dossier.paymentDetails.razorpayOrderId && (
                      <span>Order ID: {dossier.paymentDetails.razorpayOrderId}</span>
                    )}
                    <span>
                      Currency: {dossier.paymentDetails.currency || 'INR'}
                      {dossier.paymentDetails.method ? ` • Method: ${dossier.paymentDetails.method}` : ''}
                      {dossier.paymentDetails.bank ? ` • Bank: ${dossier.paymentDetails.bank}` : ''}
                      {dossier.paymentDetails.vpa ? ` • VPA: ${dossier.paymentDetails.vpa}` : ''}
                      {dossier.paymentDetails.wallet ? ` • Wallet: ${dossier.paymentDetails.wallet}` : ''}
                    </span>
                  </div>
                  {dossier.paymentDetails.razorpaySignature && (
                    <div className="text-[10px] text-slate-400 truncate" title={dossier.paymentDetails.razorpaySignature}>
                      Signature: {dossier.paymentDetails.razorpaySignature}
                    </div>
                  )}
                </div>
              )}

              {/* Insurance & Cancellation Metadata */}
              {(dossier.insuranceDetails || dossier.cancellationDetails) && (
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {dossier.insuranceDetails && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1 mb-1">
                        <Shield size={11} className="text-[#3d3f96]" /> Insurance Coverage
                      </span>
                      {dossier.insuranceDetails.hasInsurance ? (
                        <div className="space-y-0.5 font-medium text-slate-700">
                          <div><strong>Company:</strong> {dossier.insuranceDetails.companyName || '—'}</div>
                          <div><strong>Policy #:</strong> {dossier.insuranceDetails.insuranceNumber || '—'} ({dossier.insuranceDetails.insuranceType || 'Standard'})</div>
                          {dossier.insuranceDetails.insuranceDocument && (
                            <a
                              href={getMediaUrl(dossier.insuranceDetails.insuranceDocument)}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#3d3f96] font-bold underline block mt-1"
                            >
                              View Insurance Document
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500 font-bold">No Insurance Linked (Self-Pay)</span>
                      )}
                    </div>
                  )}

                  {dossier.cancellationDetails && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                        Cancellation Status
                      </span>
                      {dossier.cancellationDetails.cancelledAt || dossier.cancellationDetails.reason ? (
                        <div className="space-y-0.5 text-rose-700 font-medium">
                          <div><strong>Reason:</strong> {dossier.cancellationDetails.reason}</div>
                          <div>
                            <strong>Refund:</strong> ₹{dossier.cancellationDetails.refundAmountCalculated ?? 0} &bull;{' '}
                            <strong>Penalty:</strong> ₹{dossier.cancellationDetails.penaltyApplied ?? 0}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-500 font-bold">Active / Not Cancelled</span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Back, Generate Report & Discharge Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
              <button
                type="button"
                onClick={() => router.back()}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all cursor-pointer"
              >
                Return to Facility Admissions
              </button>

              <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsStickerModalOpen(true)}
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2"
                >
                  <Tag size={15} />
                  <span>Print File Sticker</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(true)}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#3d3f96] hover:bg-[#2b2d75] text-white transition-all cursor-pointer shadow-md shadow-indigo-950/20 flex items-center justify-center gap-2"
                >
                  <FileText size={15} />
                  <span>Generate Report (PDF)</span>
                </button>

                {isReadyForSettlement && (
                  <button
                    type="button"
                    onClick={handleOpenSettlementModal}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2"
                  >
                    <LogOut size={15} />
                    <span>Settle Bill &amp; Discharge Patient</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* --- PRINTABLE DISCHARGE FILE STICKER MODAL ---                            */}
      {/* ========================================================================= */}
      {isStickerModalOpen && dossier && (() => {
        const primaryPatient = dossier.patients?.[0] || {};
        const user = dossier.userId || {};
        const clinic = typeof dossier.clinicId === 'object' ? dossier.clinicId : null;
        const doc = typeof dossier.doctorId === 'object' ? dossier.doctorId : null;
        const breakdown = pendingSettlementInfo?.billingBreakdown;

        const patientName = primaryPatient.patientName || user.name || "Patient";
        const patientAge = primaryPatient.patientAge ?? "—";
        const patientGender = primaryPatient.gender || user.gender || "—";
        const relation = primaryPatient.relation || "SELF";

        const admitDate = dossier.startDate || dossier.appointmentDate;
        const dischargeDate = dossier.clinicalSummary?.dischargedAt || dossier.endDate;
        const stayDays = breakdown?.actualStayDays || dossier.stayDuration || 1;

        const hospitalTotal = breakdown?.totalActualBill ?? dossier.totalAmount ?? 0;
        const pharmacyTotal = dossier.clinicPharmacyReferral?.totalPharmacyAmount ?? 0;
        const labTotal = dossier.clinicLabReferral?.totalLabAmount ?? dossier.clinicLabReferral?.testsAmount ?? 0;

        return (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 z-50 antialiased print:static print:inset-auto print:block print:p-0 print:bg-transparent"
            role="dialog"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs transition-opacity print:hidden"
              onClick={() => setIsStickerModalOpen(false)}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[94vh] print:shadow-none print:border-none print:rounded-none print:max-w-none print:w-auto print:max-h-none print:overflow-visible">

              {/* Modal Header Controls (Hidden in Print) */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3 bg-white shrink-0 print:hidden flex-wrap">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200 flex items-center gap-1">
                      <Scissors size={11} /> Adhesive File Sticker
                    </span>
                    <span className="font-mono font-bold text-xs text-slate-500">
                      {dossier.bookingId}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900">
                    Discharge Folder Label Preview
                  </h3>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Sticker Dimension Toggle */}
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setStickerSize('4x3')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        stickerSize === '4x3'
                          ? 'bg-white text-slate-900 shadow-2xs font-black'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      4&quot; &times; 3&quot; Compact
                    </button>
                    <button
                      type="button"
                      onClick={() => setStickerSize('4x6')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        stickerSize === '4x6'
                          ? 'bg-white text-slate-900 shadow-2xs font-black'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      4&quot; &times; 6&quot; Folder
                    </button>
                  </div>

                  {/* Billing Toggle */}
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeBillingOnSticker}
                      onChange={(e) => setIncludeBillingOnSticker(e.target.checked)}
                      className="rounded accent-[#3d3f96]"
                    />
                    <span>Show Billing</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setIsStickerModalOpen(false)}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Preview Stage */}
              <div className="p-6 sm:p-8 bg-slate-100/80 overflow-y-auto flex-1 flex flex-col items-center justify-center print:p-0 print:bg-white print:overflow-visible">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 print:hidden">
                  <Scissors size={12} /> Peel &amp; Stick on Patient Discharge Folder ({stickerSize === '4x3' ? '4 in × 3 in' : '4 in × 6 in'})
                </p>

                {/* ========================================================= */}
                {/* ACTUAL PRINTABLE STICKER BOX                              */}
                {/* ========================================================= */}
                <div
                  id="discharge-file-sticker"
                  className={`bg-white text-slate-900 border-2 border-slate-900 rounded-lg overflow-hidden shadow-md print:shadow-none print:rounded-none mx-auto ${
                    stickerSize === '4x3'
                      ? 'w-[4in] min-h-[3in] p-2.5'
                      : 'w-[4in] min-h-[5.5in] p-3.5'
                  } flex flex-col justify-between text-left`}
                  style={{ boxSizing: 'border-box' }}
                >
                  {/* Top Clinic Header + Label Badge */}
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2 border-b-2 border-slate-900 pb-1.5">
                      <div className="min-w-0">
                        <div className="text-[11px] font-black uppercase tracking-tight text-slate-900 leading-tight truncate">
                          {clinic?.clinicName || clinic?.name || "Medical Care Facility"}
                        </div>
                        {clinic && (
                          <div className="text-[8.5px] font-semibold text-slate-600 leading-tight truncate">
                            {[clinic.address, clinic.city, clinic.state].filter(Boolean).join(', ')}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 text-[8px] font-black uppercase tracking-wider bg-slate-900 text-white px-1.5 py-0.5 rounded-xs">
                        {dossier.bookingType === 'Admission' ? 'IPD DISCHARGE FILE' : 'PATIENT FILE'}
                      </span>
                    </div>

                    {/* File ID + Status + Crisp SVG Barcode */}
                    <div className="grid grid-cols-12 gap-2 items-center border border-slate-300 rounded px-2 py-1 bg-slate-50/70">
                      <div className="col-span-7">
                        <span className="text-[7.5px] font-black uppercase text-slate-500 block leading-none">
                          File / Booking ID
                        </span>
                        <div className="text-[12px] font-black font-mono tracking-wider text-slate-900 leading-tight mt-0.5">
                          {dossier.bookingId || appointmentParamId}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                          <span className="text-[7.5px] font-black uppercase px-1 py-0.2 border border-slate-800 rounded-xs text-slate-900">
                            {dossier.status || 'Confirmed'}
                          </span>
                          <span className="text-[7.5px] font-black uppercase px-1 py-0.2 bg-slate-200 rounded-xs text-slate-900">
                            {dossier.paymentStatus || 'Paid'}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-5 flex flex-col items-end">
                        <BarcodeGraphic value={dossier.bookingId || appointmentParamId} />
                        <span className="text-[7px] font-mono text-slate-500 leading-none mt-0.5">
                          {dossier.bookingId}
                        </span>
                      </div>
                    </div>

                    {/* Patient Identity Block */}
                    <div className="border border-slate-300 rounded px-2 py-1.5 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[7.5px] font-black uppercase text-slate-500 block leading-none">
                            Patient Name
                          </span>
                          <strong className="text-[12px] font-black text-slate-900 leading-tight block truncate">
                            {patientName}
                          </strong>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[8.5px] font-black text-slate-900 bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded-xs">
                            {patientAge}Y / {patientGender} ({relation})
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-[8.5px] pt-0.5 border-t border-slate-200">
                        <div className="truncate">
                          <span className="text-slate-500 font-bold">Ph:</span>{' '}
                          <span className="font-mono font-black text-slate-900">{user.phone || '—'}</span>
                        </div>
                        <div className="text-right truncate">
                          <span className="text-slate-500 font-bold">Blood:</span>{' '}
                          <span className="font-black text-slate-900">
                            {dossier.clinicalSummary?.bloodGroup || 'N/A'}
                          </span>
                          {dossier.clinicalSummary?.triagePriority && (
                            <span className="ml-1 font-black text-slate-700">
                              • {dossier.clinicalSummary.triagePriority}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Ward / Bed / Dates & Attending Doctor Grid */}
                    <div className="grid grid-cols-2 gap-1.5 text-[8.5px]">
                      <div className="border border-slate-300 rounded px-2 py-1">
                        <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                          Ward &amp; Bed
                        </span>
                        <div className="font-black text-slate-900 leading-tight mt-0.5 truncate">
                          {dossier.wardName || dossier.wardId?.name || 'OPD'} • {dossier.bedNumber || dossier.bedId?.bedNumber || '—'}
                        </div>
                        <div className="text-[7.5px] font-semibold text-slate-600 leading-tight">
                          {dossier.bedBookingType || dossier.consultationType || 'Standard'} • {stayDays} Day(s)
                        </div>
                      </div>

                      <div className="border border-slate-300 rounded px-2 py-1">
                        <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                          Attending Doctor
                        </span>
                        <div className="font-black text-slate-900 leading-tight mt-0.5 truncate">
                          {doc?.name || 'Unassigned'}
                        </div>
                        <div className="text-[7.5px] font-semibold text-slate-600 leading-tight truncate">
                          {[doc?.speciality, doc?.qualification].filter(Boolean).join(' • ') || 'Consultant'}
                        </div>
                      </div>
                    </div>

                    {/* Admission & Discharge Dates Row */}
                    <div className="grid grid-cols-2 gap-1.5 text-[8.5px] border border-slate-300 rounded px-2 py-1 bg-slate-50/50">
                      <div>
                        <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                          Admitted / Appt
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {admitDate ? new Date(admitDate).toLocaleDateString() : '—'}
                          {dossier.appointmentTime ? ` ${dossier.appointmentTime}` : ''}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                          Discharge / End Date
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {dischargeDate ? new Date(dischargeDate).toLocaleDateString() : '—'}
                        </span>
                      </div>
                    </div>

                    {/* Diagnosis / Clinical Summary */}
                    <div className="border border-slate-300 rounded px-2 py-1 text-[8.5px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[7px] font-black uppercase text-slate-500">
                          Diagnosis / Chief Complaint
                        </span>
                        {dossier.clinicalSummary?.treatmentResult && (
                          <span className="text-[7px] font-black uppercase text-slate-700">
                            Result: {dossier.clinicalSummary.treatmentResult}
                          </span>
                        )}
                      </div>
                      <p className={`font-bold text-slate-900 leading-snug ${stickerSize === '4x3' ? 'line-clamp-2' : ''}`}>
                        {dossier.clinicalSummary?.diagnosis || dossier.clinicalSummary?.chiefComplaint || dossier.bookingReason || 'Under Clinical Observation'}
                        {dossier.clinicalSummary?.chiefComplaint && dossier.clinicalSummary?.diagnosis
                          ? ` (${dossier.clinicalSummary.chiefComplaint})`
                          : ''}
                      </p>
                    </div>

                    {/* Extended Details for 4x6 Folder Sticker */}
                    {stickerSize === '4x6' && (
                      <div className="space-y-1.5 text-[8.5px]">
                        {dossier.clinicalSummary?.investigation && (
                          <div className="border border-slate-300 rounded px-2 py-1">
                            <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                              Investigations / Labs
                            </span>
                            <p className="font-semibold text-slate-800 leading-snug mt-0.5">
                              {dossier.clinicalSummary.investigation}
                            </p>
                          </div>
                        )}

                        {dossier.clinicalSummary?.doctorSuggestions && (
                          <div className="border border-slate-300 rounded px-2 py-1">
                            <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                              Discharge Advice / Suggestions
                            </span>
                            <p className="font-semibold text-slate-800 leading-snug mt-0.5">
                              {dossier.clinicalSummary.doctorSuggestions}
                            </p>
                          </div>
                        )}

                        {Array.isArray(dossier.clinicPharmacyReferral?.medicines) &&
                          dossier.clinicPharmacyReferral.medicines.length > 0 && (
                          <div className="border border-slate-300 rounded px-2 py-1">
                            <span className="text-[7px] font-black uppercase text-slate-500 block leading-none">
                              Prescribed Medicines ({dossier.clinicPharmacyReferral.medicines.length})
                            </span>
                            <p className="font-semibold text-slate-800 leading-snug mt-0.5">
                              {dossier.clinicPharmacyReferral.medicines
                                .map((m) => `${m.name} (${m.dose || m.frequency || 'As directed'}, ${m.duration || ''})`)
                                .join(' • ')}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional Financial Clearance Strip */}
                    {includeBillingOnSticker && (
                      <div className="border border-slate-800 rounded px-2 py-1 bg-slate-100/70 text-[8px] flex items-center justify-between gap-2">
                        <div>
                          <span className="font-black uppercase text-slate-600">IPD/Consult:</span>{' '}
                          <strong className="font-mono text-slate-900">₹{hospitalTotal}</strong>
                        </div>
                        <div>
                          <span className="font-black uppercase text-slate-600">Rx:</span>{' '}
                          <strong className="font-mono text-slate-900">₹{pharmacyTotal}</strong>
                        </div>
                        <div>
                          <span className="font-black uppercase text-slate-600">Lab:</span>{' '}
                          <strong className="font-mono text-slate-900">₹{labTotal}</strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sticker Bottom Signature & Timestamp Footer */}
                  <div className="pt-1.5 mt-1.5 border-t border-dashed border-slate-400 flex items-end justify-between text-[7.5px] text-slate-600">
                    <div>
                      <span className="font-mono block">
                        Printed: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="font-mono text-[7px] text-slate-400">
                        Ref: {dossier._id}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="w-24 border-b border-slate-700 mb-0.5" />
                      <span className="font-black uppercase tracking-wider text-slate-800">
                        Verified / Auth. Sign
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions (Hidden in Print) */}
              <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0 print:hidden">
                <span className="text-[11px] font-bold text-slate-500 hidden sm:inline">
                  Tip: In Print dialog, set Margins to &ldquo;None&rdquo; or &ldquo;Minimum&rdquo; for thermal/label printers.
                </span>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsStickerModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 transition-all cursor-pointer"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintSticker}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer shadow-md"
                  >
                    <Printer size={14} />
                    <span>Print Sticker Now</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* --- CLINICAL DOSSIER PDF REPORT COMPONENT ---                             */}
      {/* ========================================================================= */}
      <Report
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        dossier={dossier}
        pendingSettlementInfo={pendingSettlementInfo}
      />

      {/* ========================================================================= */}
      {/* --- IPD FINAL SETTLEMENT & DISCHARGE MODAL (STEP 2) ---                   */}
      {/* ========================================================================= */}
      {isSettlementModalOpen && pendingSettlementInfo && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 z-50 select-none antialiased print:hidden"
          role="dialog"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsSettlementModalOpen(false)}
          />

          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[92vh]">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">
                    Final Discharge Settlement
                  </span>
                  <span className="font-mono font-bold text-xs text-slate-500">
                    {pendingSettlementInfo.bookingId || dossier?.bookingId}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900">
                  Settle Bill &amp; Release Ward Bed ({pendingSettlementInfo.wardName} - {pendingSettlementInfo.bedNumber})
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsSettlementModalOpen(false)}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 [&::-webkit-scrollbar]:hidden">

              {/* Error notice */}
              {settlementError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-700 font-bold">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{settlementError}</span>
                </div>
              )}

              {/* 24-Hour Stay & Itemized Billing Table */}
              {pendingSettlementInfo.billingBreakdown && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs">
                    <span className="font-black uppercase tracking-wider text-slate-600">
                      Stay Metrics
                    </span>
                    <span className="font-bold text-slate-800">
                      {pendingSettlementInfo.billingBreakdown.actualStayDays} Day(s) &bull; {pendingSettlementInfo.billingBreakdown.exactStayHours} Hours Total
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Bed Charge (₹{pendingSettlementInfo.billingBreakdown.bedPricePerDay}/day &times; {pendingSettlementInfo.billingBreakdown.actualStayDays}d):</span>
                      <span className="font-mono font-bold text-slate-800">₹{pendingSettlementInfo.billingBreakdown.actualBedCharge}</span>
                    </div>

                    <div className="flex justify-between text-slate-600">
                      <span>Doctor Base Consultation Fee:</span>
                      <span className="font-mono font-bold text-slate-800">₹{pendingSettlementInfo.billingBreakdown.doctorFee}</span>
                    </div>

                    {pendingSettlementInfo.billingBreakdown.extraServicesTotal > 0 && (
                      <div className="flex justify-between text-slate-600">
                        <span>Extra Services / Facilities:</span>
                        <span className="font-mono font-bold text-slate-800">₹{pendingSettlementInfo.billingBreakdown.extraServicesTotal}</span>
                      </div>
                    )}

                    {pendingSettlementInfo.billingBreakdown.discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Discount Applied:</span>
                        <span className="font-mono">- ₹{pendingSettlementInfo.billingBreakdown.discount}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200 flex justify-between text-xs font-black text-slate-900">
                      <span>Total Actual Hospital Bill:</span>
                      <span className="font-mono text-sm text-[#3d3f96]">₹{pendingSettlementInfo.billingBreakdown.totalActualBill}</span>
                    </div>

                    <div className="flex justify-between text-slate-500 font-bold text-[11px]">
                      <span>Initial Deposit Already Paid:</span>
                      <span className="font-mono">₹{pendingSettlementInfo.billingBreakdown.depositAlreadyPaid}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Refund vs Balance Alert Card */}
              {(() => {
                const breakdown = pendingSettlementInfo.billingBreakdown;
                const refundDue = breakdown?.refundDueToUser ?? 0;
                const balanceDue = breakdown?.pendingBalanceToCollect ?? 0;

                if (refundDue > 0) {
                  return (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-black text-emerald-800 uppercase block tracking-wider text-[10px]">
                          Refund Due to Patient
                        </span>
                        <p className="text-emerald-700 font-medium">
                          Patient discharged earlier than booked. Refund excess deposit at reception.
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black font-mono text-emerald-800 block">
                          ₹{refundDue}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-emerald-600">Excess Deposit</span>
                      </div>
                    </div>
                  );
                }

                if (balanceDue > 0) {
                  return (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-black text-amber-900 uppercase block tracking-wider text-[10px]">
                          Pending Balance to Collect
                        </span>
                        <p className="text-amber-700 font-medium">
                          Stay duration or services exceeded initial deposit. Collect remaining amount.
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black font-mono text-amber-900 block">
                          ₹{balanceDue}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-amber-700">Remaining Due</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="p-3.5 bg-slate-100 rounded-2xl text-xs font-bold text-slate-700 text-center">
                    All hospital charges are fully settled. (₹0 Balance Due)
                  </div>
                );
              })()}

              {/* Settlement Form Controls */}
              <form onSubmit={handleConfirmSettlementAndDischarge} id="settle-form" className="space-y-4 text-xs text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                      Payment / Settlement Mode
                    </label>
                    <select
                      value={settlementPaymentMethod}
                      onChange={(e) => setSettlementPaymentMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96]"
                    >
                      <option value="Cash">Cash (Counter)</option>
                      <option value="UPI">UPI / QR Transfer</option>
                      <option value="Card">Credit / Debit POS Card</option>
                      <option value="Online">Online Gateway</option>
                      <option value="COD">COD</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                      Amount Collected Now (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settlementCollectedAmount}
                      onChange={(e) => setSettlementCollectedAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96]"
                    />
                  </div>
                </div>

                {settlementPaymentMethod !== "Cash" && (
                  <div>
                    <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                      Transaction Reference / POS Slip #
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., SETTLE-IPD-9901 or UPI Ref ID"
                      value={settlementTxnRef}
                      onChange={(e) => setSettlementTxnRef(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96]"
                    />
                  </div>
                )}

                <div>
                  <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                    Reception Settlement Notes
                  </label>
                  <textarea
                    rows={2}
                    value={settlementNotes}
                    onChange={(e) => setSettlementNotes(e.target.value)}
                    placeholder="Enter notes regarding final billing or refund..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96]"
                  />
                </div>
              </form>

            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsSettlementModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="settle-form"
                disabled={settlementSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white transition-all cursor-pointer shadow-md shadow-emerald-700/20"
              >
                {settlementSubmitting && <Loader2 size={14} className="animate-spin" />}
                <span>
                  Confirm Discharge &amp; Free Bed
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* --- SETTLEMENT SUCCESS CONFIRMATION RECEIPT MODAL ---                     */}
      {/* ========================================================================= */}
      {settlementResultData && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 z-50 select-none antialiased print:hidden"
          role="dialog"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setSettlementResultData(null)}
          />

          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 text-center space-y-5 z-10 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
              <CheckCheck size={32} />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Discharge &amp; Settlement Complete
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">
                Bed Released to Available
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {settlementResultData.message || "IPD case settled & bed released."}
              </p>
            </div>

            {settlementResultData.settlementSummary && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Total Bill:</span>
                  <span className="font-mono font-black text-slate-900">
                    ₹{settlementResultData.settlementSummary.totalActualBill}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Deposit Paid:</span>
                  <span className="font-mono font-bold text-slate-700">
                    ₹{settlementResultData.settlementSummary.previousPaid}
                  </span>
                </div>
                {settlementResultData.settlementSummary.refundDueToUser > 0 ? (
                  <div className="flex justify-between text-emerald-700 font-black">
                    <span>Refunded to Patient:</span>
                    <span className="font-mono">₹{settlementResultData.settlementSummary.refundDueToUser}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-slate-900 font-black">
                    <span>Collected at Discharge:</span>
                    <span className="font-mono">₹{settlementResultData.settlementSummary.collectedNow}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setSettlementResultData(null);
                  setIsStickerModalOpen(true);
                }}
                className="flex-1 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Tag size={14} />
                <span>Print Sticker</span>
              </button>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer size={14} />
                <span>Print Bill</span>
              </button>
              <button
                type="button"
                onClick={() => setSettlementResultData(null)}
                className="flex-1 py-3 rounded-2xl bg-[#3d3f96] hover:bg-[#2b2d75] text-white text-xs font-black uppercase tracking-wider shadow-md shadow-indigo-950/15 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DOCTOR ASSIGNMENT / REASSIGNMENT MODAL --- */}
      {isAssignModalOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 z-50 select-none antialiased print:hidden"
          role="dialog"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsAssignModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-[#3d3f96] bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                    {isReassignMode ? 'Reassign Doctor' : 'Assign Attending Doctor'}
                  </span>
                  <span className="font-mono font-bold text-xs text-slate-500">
                    {dossier?.bookingId}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {isReassignMode ? 'Transfer Appointment to New Doctor' : 'Assign Free Approved Clinic Doctor'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 [&::-webkit-scrollbar]:hidden">

              {/* Alert: Warning if Pre-Selected Doctor is Unavailable */}
              {doctorWarning && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-800">
                  <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-relaxed">
                    {doctorWarning}
                  </p>
                </div>
              )}

              {/* Toast Error / Success */}
              {actionErrorMsg && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-700 font-bold">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{actionErrorMsg}</span>
                </div>
              )}
              {actionSuccessMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs text-emerald-700 font-bold">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{actionSuccessMsg}</span>
                </div>
              )}

              {/* Filter Controls: Search & Speciality Pill */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                  <input
                    type="text"
                    placeholder="Search doctor by name, qualification, or speciality..."
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96] transition-all"
                  />
                </div>

                {uniqueSpecialities.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedSpeciality('ALL')}
                      className={`px-3 py-1 rounded-xl font-black text-[11px] whitespace-nowrap cursor-pointer transition-all ${
                        selectedSpeciality === 'ALL'
                          ? 'bg-[#3d3f96] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      All Specialities
                    </button>
                    {uniqueSpecialities.map((spec) => (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => setSelectedSpeciality(spec)}
                        className={`px-3 py-1 rounded-xl font-black text-[11px] whitespace-nowrap cursor-pointer transition-all ${
                          selectedSpeciality === spec
                            ? 'bg-[#3d3f96] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {spec}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Doctors List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Available Doctors On Duty ({availableDoctors.length}):</span>
                  {loadingDoctors && <Loader2 size={14} className="animate-spin text-[#3d3f96]" />}
                </div>

                {loadingDoctors && availableDoctors.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
                    <Loader2 size={28} className="animate-spin text-[#3d3f96]" />
                    <span className="text-xs font-bold uppercase tracking-wider">Finding active doctors...</span>
                  </div>
                ) : availableDoctors.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200/80 border-dashed text-xs text-slate-400">
                    No free approved doctors currently available matching this criteria.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {availableDoctors.map((doc) => {
                      const isSelected = chosenDoctor?._id === doc._id;
                      const isPreSelected = doc.isDoctorSelectedAlready;
                      const isCurrentlyAssigned =
                        dossier?.doctorId &&
                        (dossier.doctorId?._id === doc._id || dossier.doctorId === doc._id);

                      return (
                        <div
                          key={doc._id}
                          onClick={() => {
                            if (!isCurrentlyAssigned) setChosenDoctor(doc);
                          }}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isCurrentlyAssigned
                              ? 'bg-slate-100/60 border-slate-200 opacity-60 cursor-not-allowed'
                              : isSelected
                              ? 'bg-indigo-50/80 border-[#3d3f96] ring-2 ring-indigo-200 shadow-xs'
                              : 'bg-white hover:bg-slate-50 border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                              <img
                                src={getMediaUrl(doc.profileImage) || DOC_PLACEHOLDER}
                                alt={doc.name}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.src = DOC_PLACEHOLDER; }}
                              />
                            </div>
                            <div className="min-w-0 space-y-0.5 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h5 className="text-xs font-black text-slate-900 truncate">
                                  {doc.name}
                                </h5>
                                {isPreSelected && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded bg-indigo-600 text-white shadow-2xs">
                                    <Sparkles size={9} /> Patient Selected
                                  </span>
                                )}
                                {isCurrentlyAssigned && (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                                    Currently Assigned
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-bold text-[#3d3f96] truncate">
                                {doc.speciality} {doc.qualification ? `(${doc.qualification})` : ''} • {doc.experienceYears || 1}+ Yrs
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[11px] font-black font-mono text-slate-900 block">
                              ₹{doc.fees?.clinic || doc.fees?.online || 900}
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-wider text-emerald-600">
                              {doc.dutyStatus || 'Free'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Assignment Notes / Reassignment Reason */}
              <div className="space-y-1.5 text-xs text-left">
                <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block">
                  {isReassignMode ? 'Reason for Reassignment *' : 'Internal Clinical Notes (Optional)'}
                </label>
                <textarea
                  rows={2}
                  placeholder={
                    isReassignMode
                      ? "e.g., Doctor entered emergency surgery; transfer requested."
                      : "Optional instructions or notes for attending doctor..."
                  }
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-slate-800 outline-none focus:bg-white focus:border-[#3d3f96] transition-all"
                />
              </div>

              {/* Date & Time Slot Confirmation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-left">
                <div>
                  <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={assignDate}
                    onChange={(e) => setAssignDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="font-black text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 11:00 AM"
                    value={assignTime}
                    onChange={(e) => setAssignTime(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:bg-white"
                  />
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!chosenDoctor || assignSubmitting}
                onClick={handleDoctorSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-[#3d3f96] hover:bg-[#2b2d75] disabled:opacity-50 text-white transition-all cursor-pointer shadow-md shadow-indigo-950/15"
              >
                {assignSubmitting && <Loader2 size={14} className="animate-spin" />}
                <span>
                  {isReassignMode ? 'Confirm Reassignment' : 'Confirm Doctor Assignment'}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}