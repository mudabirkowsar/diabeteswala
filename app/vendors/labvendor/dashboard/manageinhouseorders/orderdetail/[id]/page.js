"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Stethoscope,
  User,
  CheckCircle2,
  Save,
  UploadCloud,
  FileText,
  AlertCircle,
  Receipt,
  RefreshCw,
  CreditCard,
  CheckSquare,
  Square,
  FlaskConical,
  Package
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Lab API Service import
import LabVendorAPI from '../../../../../../services/LabVendorAPI';

export default function DoctorReferralDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params?.id;

  // --- State ---
  const [loading, setLoading] = useState(true);
  const [referralData, setReferralData] = useState(null);
  const [tests, setTests] = useState([]);
  const [labNotes, setLabNotes] = useState('');
  const [overallTestNote, setOverallTestNote] = useState('');

  // Payment Form State
  const [paymentMode, setPaymentMode] = useState('Online'); // 'Online' | 'Offline'
  const [paymentNotemessage, setPaymentNotemessage] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Paid'); // 'Paid' | 'Pending'

  // Report / Invoice Upload Files
  const [reportFiles, setReportFiles] = useState([]);

  // Action Loaders
  const [saving, setSaving] = useState(false);
  const [markingSample, setMarkingSample] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Reject Modal State
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // --- Fetch Details ---
  const fetchDetails = async () => {
    try {
      setLoading(true);
      const fetchFn =
        LabVendorAPI.getClinicLabDoctorReferralDetails ||
        LabVendorAPI.getClinicLabDoctorReferralById;
      const res = await fetchFn(appointmentId);

      if (res.success && res.data) {
        const data = res.data;
        setReferralData(data);
        const ref = data.clinicLabReferral || {};
        const billing = data.labBillingSummary || {};

        // Initialize tests with normalized fields
        setTests(
          ref.tests?.map((t) => ({
            ...t,
            price: t.price ?? 0,
            isTicked: t.isTicked !== undefined ? t.isTicked : (t.isAvailable !== undefined ? t.isAvailable : true),
            testNote: t.testNote || ''
          })) || []
        );

        setLabNotes(ref.notes || '');
        setOverallTestNote(ref.testNote || billing.testNote || '');
        setPaymentMode(ref.paymentMode || billing.paymentMode || 'Online');
        setPaymentNotemessage(ref.paymentNotemessage || billing.paymentNotemessage || '');
        setPaymentStatus(ref.paymentStatus || billing.paymentStatus || 'Paid');
      }
    } catch (error) {
      console.error('Fetch detail error:', error);
      toast.error(error?.response?.data?.message || 'Failed to load lab referral details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (appointmentId) {
      fetchDetails();
    }
  }, [appointmentId]);

  // --- Toggle Test Availability (isTicked) ---
  const handleToggleAvailability = async (index, testRow) => {
    const nextState = !testRow.isTicked;

    // Local state update immediately
    setTests((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        isTicked: nextState,
        testNote: !nextState && !next[index].testNote
          ? `${next[index].name} clinic lab me available nahi hai`
          : next[index].testNote
      };
      return next;
    });

    // Sync via single toggle API if test target id exists
    const entryId = testRow._id || testRow.testId || testRow.packageId;
    if (entryId) {
      try {
        await LabVendorAPI.toggleClinicLabTestAvailability(appointmentId, entryId, {
          isTicked: nextState,
          testNote: !nextState ? `${testRow.name} clinic lab me available nahi hai` : '',
          price: Number(testRow.price) || 0
        });
      } catch (err) {
        console.error('Toggle availability error:', err);
      }
    }
  };

  // Update individual test fields (Price, Test Note)
  const handleTestFieldChange = (index, field, value) => {
    setTests((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        [field]: field === 'price' ? Number(value) || 0 : value
      };
      return next;
    });
  };

  // Live Calculation: only sums ticked items
  const totalBillingAmount = useMemo(() => {
    return tests.reduce((acc, curr) => {
      if (curr.isTicked) {
        return acc + (Number(curr.price) || 0);
      }
      return acc;
    }, 0);
  }, [tests]);

  // Available vs Unavailable Counts
  const availableCount = useMemo(() => tests.filter((t) => t.isTicked).length, [tests]);
  const unavailableCount = useMemo(() => tests.filter((t) => !t.isTicked).length, [tests]);

  // Auto-compose overall note when items are unavailable
  useEffect(() => {
    const unav = tests.filter((t) => !t.isTicked);
    if (unav.length > 0 && !overallTestNote) {
      setOverallTestNote(`${unav.map((t) => t.name).join(', ')} clinic lab me available nahi hai.`);
    }
  }, [tests, overallTestNote]);

  // --- Save Tests, Availability & Payment Info ---
  const handleSaveTestsAndPayment = async (targetStatus) => {
    try {
      setSaving(true);
      const currentStatus = targetStatus || referralData?.clinicLabReferral?.status || 'Sent';

      const payload = {
        tests: tests.map((t) => ({
          ...(t._id && { _id: t._id }),
          ...(t.testId && { testId: t.testId }),
          ...(t.packageId && { packageId: t.packageId }),
          itemType: t.itemType || (t.packageId ? 'LabPackage' : 'LabTest'),
          name: t.name,
          price: Number(t.price) || 0,
          instructions: t.instructions || '',
          isTicked: Boolean(t.isTicked),
          testNote: t.testNote || ''
        })),
        testNote: overallTestNote,
        paymentMode: paymentMode,
        paymentNotemessage: paymentNotemessage,
        paymentStatus: paymentStatus,
        notes: labNotes,
        status: currentStatus
      };

      let dataToSend = payload;
      if (reportFiles.length > 0) {
        const formData = new FormData();
        formData.append('tests', JSON.stringify(payload.tests));
        formData.append('testNote', payload.testNote);
        formData.append('paymentMode', payload.paymentMode);
        formData.append('paymentNotemessage', payload.paymentNotemessage);
        formData.append('paymentStatus', payload.paymentStatus);
        formData.append('notes', payload.notes);
        formData.append('status', payload.status);
        reportFiles.forEach((file) => {
          formData.append('clinicalReports', file);
        });
        dataToSend = formData;
      }

      const res = await LabVendorAPI.addOrUpdateClinicLabTests(appointmentId, dataToSend);
      if (res.success) {
        toast.success(res.message || 'Lab tests, availability & payment saved!');
        setReportFiles([]);
        fetchDetails();
        return true;
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error?.response?.data?.message || 'Failed to save lab details');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // --- Mark Sample Collected ---
  const handleMarkSampleCollected = async () => {
    try {
      setMarkingSample(true);
      const res = await LabVendorAPI.markClinicLabSampleCollected(appointmentId, {
        isSampleCollected: true,
        notes: labNotes || 'Sample collected at Clinic Lab'
      });
      if (res.success) {
        toast.success(res.message || 'Sample marked as collected!');
        fetchDetails();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to mark sample collected');
    } finally {
      setMarkingSample(false);
    }
  };

  // --- Complete & Mark Report-Ready ---
  const handleMarkReportReady = async () => {
    try {
      setCompleting(true);
      // Save tests & payment first
      await handleSaveTestsAndPayment('Report-Ready');

      let payload;
      if (reportFiles.length > 0) {
        const formData = new FormData();
        formData.append('status', 'Report-Ready');
        formData.append('notes', labNotes || 'All test reports uploaded.');
        reportFiles.forEach((file) => formData.append('clinicalReports', file));
        payload = formData;
      } else {
        payload = {
          status: 'Report-Ready',
          notes: labNotes || 'All test reports verified.'
        };
      }

      const res = await LabVendorAPI.updateClinicLabStatusAndReports(appointmentId, payload);
      if (res.success) {
        toast.success('Order marked as Report-Ready successfully!');
        router.push('/vendors/labvendor/dashboard/manageinhouseorders');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update report status');
    } finally {
      setCompleting(false);
    }
  };

  // --- Accept / Reject Actions ---
  const handleAcceptReferral = async () => {
    try {
      const res = await LabVendorAPI.respondToClinicLabReferral(appointmentId, {
        action: 'Accept',
        notes: labNotes || 'Accepted at clinic lab'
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
      const res = await LabVendorAPI.respondToClinicLabReferral(appointmentId, {
        action: 'Reject',
        rejectionReason: rejectReason.trim()
      });
      if (res.success) {
        toast.success('Referral rejected');
        router.push('/vendors/labvendor/dashboard/manageinhouseorders');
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
          <p className="text-xs font-bold text-slate-500">Loading lab requisition details...</p>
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
  const doctor = referralData.doctorId || referralData.clinicLabReferral?.sentBy || {};
  const referral = referralData.clinicLabReferral || {};
  const isReportReady = referral.status === 'Report-Ready';
  const isSampleCollected = referral.status === 'Sample-Collected' || !!referral.sampleCollectedAt;

  return (
    <div className="min-h-screen text-slate-800 antialiased p-4 sm:p-6">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto space-y-6">

        {/* --- TOP BAR --- */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer self-start"
          >
            <ArrowLeft size={16} />
            Back to Doctor Test Requests
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3 py-1 rounded-xl text-xs font-black bg-indigo-50 text-[#3d3f96] border border-indigo-100">
              Token: {referralData.formattedToken || '---'}
            </span>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-black ${isReportReady
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : isSampleCollected
                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
            >
              Status: {referral.status || 'Sent'}
            </span>
            {referral.priority && (
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-slate-100 text-slate-700 border border-slate-200">
                {referral.priority}
              </span>
            )}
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
              Referring Doctor
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">{doctor.name || 'Clinic Doctor'}</h3>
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
              Diagnosis & Instructions
            </div>
            <div className="text-xs space-y-1">
              <div>
                <span className="text-slate-400">Diagnosis: </span>
                <span className="font-bold text-slate-800">
                  {referralData.clinicalSummary?.diagnosis || 'Under evaluation'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Advice: </span>
                <span className="text-slate-600">
                  {referralData.clinicalSummary?.doctorSuggestions || 'Routine lab test investigation'}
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
        {referral.acceptanceStatus === 'Pending' && !isReportReady && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={20} className="text-amber-600 shrink-0" />
              <div>
                <h4 className="text-xs font-black text-amber-900">Lab Referral Acceptance Pending</h4>
                <p className="text-xs text-amber-700">Please confirm if your clinic lab accepts this test requisition.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAcceptReferral}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
              >
                Accept Request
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

        {/* --- REFERRED TESTS & PACKAGES: TICK/UNTICK AVAILABILITY TABLE --- */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">Doctor Advised Tests & Packages</h3>
              <p className="text-xs text-slate-500">
                Tick tests available in your lab to include in billing. Unticked tests stay in the referral with ₹0 charge and an availability note.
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
                  <th className="py-3 px-4">Test / Package Details</th>
                  <th className="py-3 px-4">Sample / Precaution Instructions</th>
                  <th className="py-3 px-4 w-32">Test Fee (₹)</th>
                  <th className="py-3 px-4 text-right w-28">Total (₹)</th>
                  <th className="py-3 px-4 w-64">Availability Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {tests.map((row, idx) => {
                  const isAvailable = Boolean(row.isTicked);
                  const rowTotal = isAvailable ? Number(row.price) || 0 : 0;
                  const isPackage = row.itemType === 'LabPackage';

                  return (
                    <tr
                      key={row._id || row.testId || row.packageId || idx}
                      className={`transition-colors ${isAvailable ? 'hover:bg-slate-50/70' : 'bg-rose-50/20 text-slate-400'
                        }`}
                    >
                      {/* Tick/Untick Checkbox */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={isReportReady}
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

                      {/* Test / Package Name & Badge */}
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div className={`flex items-center gap-2 ${!isAvailable ? 'line-through text-slate-400' : ''}`}>
                          <span>{row.name}</span>
                          <span
                            className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border inline-flex items-center gap-1 ${isPackage
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-indigo-50 text-[#3d3f96] border-indigo-200'
                              }`}
                          >
                            {isPackage ? <Package size={9} /> : <FlaskConical size={9} />}
                            {row.itemType || 'LabTest'}
                          </span>
                        </div>
                      </td>

                      {/* Sampling Instructions */}
                      <td className="py-3.5 px-4 text-slate-600">
                        {row.instructions || 'Standard sample collection procedure'}
                      </td>

                      {/* Price Input */}
                      <td className="py-3.5 px-4">
                        {isReportReady || !isAvailable ? (
                          <span className="font-bold text-slate-800">₹{row.price}</span>
                        ) : (
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={row.price}
                            onChange={(e) => handleTestFieldChange(idx, 'price', e.target.value)}
                            className="w-24 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                          />
                        )}
                      </td>

                      {/* Line Total */}
                      <td className="py-3.5 px-4 text-right font-black">
                        <span className={isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'}>
                          ₹{rowTotal.toFixed(2)}
                        </span>
                      </td>

                      {/* Per-Test Note */}
                      <td className="py-3.5 px-4">
                        {isReportReady ? (
                          <span className="text-slate-500 italic text-[11px]">{row.testNote || '---'}</span>
                        ) : (
                          <input
                            type="text"
                            placeholder={!isAvailable ? 'Reason (e.g. reagent out of stock)...' : 'Remarks...'}
                            value={row.testNote || ''}
                            onChange={(e) => handleTestFieldChange(idx, 'testNote', e.target.value)}
                            className={`w-full px-2 py-1 rounded-lg border text-xs focus:outline-none ${!isAvailable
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
              Total Prescribed: <span className="font-bold text-slate-800">{tests.length}</span> (
              <span className="text-emerald-700 font-bold">{availableCount} Ticked / Billed</span>,{' '}
              <span className="text-rose-600 font-bold">{unavailableCount} Unticked</span>)
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Lab Grand Total:</span>
              <span className="text-xl font-black text-[#3d3f96]">₹{totalBillingAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* --- PAYMENT & OVERALL TEST NOTE --- */}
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
                  disabled={isReportReady}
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
                  disabled={isReportReady}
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
                disabled={isReportReady}
                value={paymentNotemessage}
                onChange={(e) => setPaymentNotemessage(e.target.value)}
                placeholder="e.g. Paid ₹500 via Google Pay UPI Ref #4298123456..."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Overall Unavailable Tests Note */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
              <AlertCircle size={15} className="text-[#EB333C]" />
              Unavailable Tests Note (Patient & Doctor Notification)
            </div>

            <textarea
              rows={3}
              disabled={isReportReady}
              value={overallTestNote}
              onChange={(e) => setOverallTestNote(e.target.value)}
              placeholder="Overall explanation regarding any tests not available in the clinic lab..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EB333C] disabled:bg-slate-50"
            />
            <p className="text-[11px] text-slate-400">
              This message will be visible to both the attending doctor and patient on their test requisition summary.
            </p>
          </div>

        </div>

        {/* --- REPORTS ATTACHMENT & GENERAL LAB REMARKS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Notes */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
              General Lab Remarks
            </label>
            <textarea
              rows={3}
              disabled={isReportReady}
              value={labNotes}
              onChange={(e) => setLabNotes(e.target.value)}
              placeholder="Add phlebotomy, specimen handling, or lab remarks..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
            />
          </div>

          {/* Attach Lab Reports */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
              Upload Diagnostic Reports (PDF or Image)
            </label>

            {!isReportReady ? (
              <div>
                <label className="border-2 border-dashed border-slate-200 hover:border-indigo-300 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-slate-50 hover:bg-indigo-50/20">
                  <UploadCloud size={24} className="text-[#3d3f96]" />
                  <span className="text-xs font-bold text-slate-600">
                    Click to attach report files (up to 10 files)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    onChange={(e) => setReportFiles(Array.from(e.target.files || []))}
                    className="hidden"
                  />
                </label>
                {reportFiles.length > 0 && (
                  <div className="mt-2 text-xs font-bold text-emerald-600">
                    {reportFiles.length} file(s) selected to upload.
                  </div>
                )}
              </div>
            ) : null}

            {referralData.clinicalSummary?.uploadedReports?.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400">Attached Diagnostic Reports:</span>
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
                      Report #{index + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* --- FOOTER ACTION BUTTONS --- */}
        {!isReportReady && (
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {/* Mark Sample Collected Button (if not yet marked) */}
            {!isSampleCollected && referral.acceptanceStatus === 'Accepted' && (
              <button
                onClick={handleMarkSampleCollected}
                disabled={markingSample}
                className="px-5 py-2.5 rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {markingSample ? <RefreshCw size={14} className="animate-spin" /> : <FlaskConical size={14} />}
                Mark Sample Collected
              </button>
            )}

            {/* Save Availability & Payment */}
            <button
              onClick={() => handleSaveTestsAndPayment()}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              Save Availability & Payment
            </button>

            {/* Mark Report-Ready Finalizer */}
            {referral.acceptanceStatus === 'Accepted' && (
              <button
                onClick={handleMarkReportReady}
                disabled={completing}
                className="px-6 py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#343580] text-white font-black text-xs flex items-center gap-2 shadow-md shadow-indigo-100 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {completing ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={16} />}
                Mark Report-Ready & Complete
              </button>
            )}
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
              Rejection requires a mandatory reason and will cancel the test requisition.
            </p>

            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejecting this lab request (e.g. Reagents out of stock)..."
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