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
  Package,
  Calendar,
  Home,
  Building2,
  Bike,
  Zap,
  MapPin,
  Droplet,
  Edit3,
  Printer,
  Sparkles
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Lab API Service & Components import
import LabVendorAPI from '../../../../../../services/LabVendorAPI';
import Sticker from '../components/Sticker';
import SampleCollectionModal from '../components/SampleCollectionModal';
import ScheduleCollectionModal from '../components/ScheduleCollectionModal';
import GenerateReport from '../components/GenerateReport';

const COMMON_VIAL_TYPES = [
  'EDTA (Lavender Top)',
  'SST (Yellow Top)',
  'Plain (Red Top)',
  'Sodium Fluoride (Grey Top)',
  'Sodium Citrate (Blue Top)',
  'Heparin (Green Top)',
  'Sterile Urine Container',
  'Sterile Swab / Container'
];

export default function DoctorReferralDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params?.id;

  // --- Core States ---
  const [loading, setLoading] = useState(true);
  const [referralData, setReferralData] = useState(null);
  const [tests, setTests] = useState([]);
  const [labNotes, setLabNotes] = useState('');
  const [overallTestNote, setOverallTestNote] = useState('');

  // --- Top-level Sample Info States ---
  const [sampleDetails, setSampleDetails] = useState([]);

  // --- Charges & Surcharges ---
  const [collectionType, setCollectionType] = useState('clinicVisit'); // 'clinicVisit' | 'homeCollection'
  const [sampleAtHomeCharge, setSampleAtHomeCharge] = useState(0);
  const [rapidReportCharge, setRapidReportCharge] = useState(0);
  const [isRapidReport, setIsRapidReport] = useState(false);

  // --- Payment Form State ---
  const [paymentMode, setPaymentMode] = useState('Online'); // 'Online' | 'Offline'
  const [paymentNotemessage, setPaymentNotemessage] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Paid'); // 'Paid' | 'Pending'

  // --- Reports / Files State ---
  const [reportFiles, setReportFiles] = useState([]);

  // --- Action Loaders ---
  const [saving, setSaving] = useState(false);
  const [markingSample, setMarkingSample] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  // --- Modals State ---
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [sampleModalRows, setSampleModalRows] = useState([
    { nameOfTest: '', Vial: '', sampleQuantity: '' }
  ]);
  const [sampleModalNotes, setSampleModalNotes] = useState('');

  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickersToPreview, setStickersToPreview] = useState([]);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [phlebotomistsList, setPhlebotomistsList] = useState([]);
  const [scheduleInitialData, setScheduleInitialData] = useState(null);

  const [isGenerateReportOpen, setIsGenerateReportOpen] = useState(false);

  // --- Helper: Build sample rows from existing sampleDetails or ticked tests ---
  const buildSampleRows = (testsList = [], ref = {}, billing = {}) => {
    const existingDetails =
      (Array.isArray(ref.sampleDetails) && ref.sampleDetails.length > 0 && ref.sampleDetails) ||
      (Array.isArray(billing.sampleDetails) && billing.sampleDetails.length > 0 && billing.sampleDetails) ||
      [];

    if (existingDetails.length > 0) {
      return existingDetails.map((item) => ({
        nameOfTest: item.nameOfTest || '',
        Vial: item.Vial || item.vial || '',
        sampleQuantity: item.sampleQuantity || ''
      }));
    }

    const tickedTests = testsList.filter((t) => t.isTicked);
    if (tickedTests.length > 0) {
      return tickedTests.map((t, idx) => ({
        nameOfTest: t.nameOfTest || t.name || '',
        Vial: t.Vial || (idx === 0 ? ref.Vial || '' : ''),
        sampleQuantity: t.sampleQuantity || (idx === 0 ? ref.sampleQuantity || '' : '')
      }));
    }

    if (ref.nameOfTest || ref.Vial || ref.sampleQuantity) {
      return [
        {
          nameOfTest: ref.nameOfTest || '',
          Vial: ref.Vial || '',
          sampleQuantity: ref.sampleQuantity || ''
        }
      ];
    }

    return [{ nameOfTest: '', Vial: '', sampleQuantity: '' }];
  };

  // --- Fetch Details ---
  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await LabVendorAPI.getClinicLabDoctorReferralDetails(appointmentId);

      if (res.success && res.data) {
        const data = res.data;
        setReferralData(data);
        const ref = data.clinicLabReferral || {};
        const billing = data.labBillingSummary || {};

        const normalizedTests =
          ref.tests?.map((t) => ({
            ...t,
            price: t.price ?? 0,
            isTicked:
              t.isTicked !== undefined
                ? t.isTicked
                : t.isAvailable !== undefined
                  ? t.isAvailable
                  : true,
            testNote: t.testNote || '',
            nameOfTest: t.nameOfTest || t.name || '',
            Vial: t.Vial || t.vial || '',
            sampleQuantity: t.sampleQuantity || ''
          })) || [];

        setTests(normalizedTests);

        const initialSampleRows = buildSampleRows(normalizedTests, ref, billing);
        setSampleDetails(
          Array.isArray(ref.sampleDetails) && ref.sampleDetails.length > 0
            ? ref.sampleDetails
            : Array.isArray(billing.sampleDetails) && billing.sampleDetails.length > 0
              ? billing.sampleDetails
              : []
        );

        setLabNotes(ref.notes || '');
        setOverallTestNote(ref.testNote || billing.testNote || '');
        setPaymentMode(ref.paymentMode || billing.paymentMode || 'Online');
        setPaymentNotemessage(ref.paymentNotemessage || billing.paymentNotemessage || '');
        setPaymentStatus(ref.paymentStatus || billing.paymentStatus || 'Paid');

        const activeCollType = ref.collectionType || billing.collectionType || 'clinicVisit';
        setCollectionType(activeCollType);
        setSampleAtHomeCharge(Number(ref.sampleAtHomeCharge ?? billing.sampleAtHomeCharge ?? 0));
        setRapidReportCharge(Number(ref.rapidReportCharge ?? billing.rapidReportCharge ?? 0));
        setIsRapidReport(Boolean(ref.isRapidReport ?? billing.isRapidReport ?? false));

        const existingAddr =
          ref.collectionAddress ||
          billing.collectionAddress ||
          data.collectionAddress ||
          data.address ||
          {};

        setScheduleInitialData({
          collectionMode: ref.collectionMode || 'Scheduled-Later',
          collectionType: activeCollType,
          scheduledDate: ref.scheduledDate ? ref.scheduledDate.split('T')[0] : '',
          scheduledTime: ref.scheduledTime || '09:00 AM - 10:00 AM',
          sampleAtHomeCharge: Number(
            ref.sampleAtHomeCharge ?? (activeCollType === 'homeCollection' ? 150 : 0)
          ),
          rapidReportCharge: Number(ref.rapidReportCharge ?? 0),
          isRapidReport: Boolean(ref.isRapidReport),
          phlebotomistId: ref.phlebotomistId?._id || ref.phlebotomistId || '',
          notes: ref.notes || '',
          sampleDetails: initialSampleRows,
          address: {
            name: existingAddr.name || data.patients?.[0]?.patientName || data.userId?.name || '',
            phone: existingAddr.phone || data.patients?.[0]?.phone || data.userId?.phone || '',
            houseNo: existingAddr.houseNo || '',
            sector: existingAddr.sector || '',
            landmark: existingAddr.landmark || '',
            city: existingAddr.city || '',
            state: existingAddr.state || '',
            country: existingAddr.country || 'India',
            pincode: existingAddr.pincode || '',
            addressType: existingAddr.addressType || 'Home'
          }
        });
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

  // --- Load Phlebotomists ---
  const loadPhlebotomists = async () => {
    try {
      const res = await LabVendorAPI.getClinicLabPhlebotomists({ status: 'Available' });
      if (res.success) {
        setPhlebotomistsList(res.data || []);
      }
    } catch (err) {
      console.error('Phlebotomist fetch error:', err);
    }
  };

  // --- Modal Openers ---
  const handleOpenScheduleModal = () => {
    loadPhlebotomists();
    const ref = referralData?.clinicLabReferral || {};
    const billing = referralData?.labBillingSummary || {};
    setScheduleInitialData((prev) => ({
      ...prev,
      sampleDetails: buildSampleRows(tests, ref, billing)
    }));
    setIsScheduleOpen(true);
  };

  const handleOpenSampleModal = () => {
    const ref = referralData?.clinicLabReferral || {};
    const billing = referralData?.labBillingSummary || {};
    setSampleModalRows(buildSampleRows(tests, ref, billing));
    setSampleModalNotes(labNotes || ref.notes || '');
    setIsSampleModalOpen(true);
  };

  const handleOpenStickerModal = (samplesList) => {
    if (!samplesList || samplesList.length === 0) {
      toast.error('Please add sample details before printing stickers.');
      return;
    }
    setStickersToPreview(samplesList);
    setIsStickerModalOpen(true);
  };

  // --- Toggle Test Availability ---
  const handleToggleAvailability = async (index, testRow) => {
    const nextState = !testRow.isTicked;

    setTests((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        isTicked: nextState,
        testNote:
          !nextState && !next[index].testNote
            ? `${next[index].name} clinic lab me available nahi hai`
            : next[index].testNote
      };
      return next;
    });

    const entryId = testRow._id || testRow.testId || testRow.packageId;
    if (entryId) {
      try {
        await LabVendorAPI.toggleClinicLabTestAvailability(appointmentId, entryId, {
          isTicked: nextState,
          testNote: !nextState ? `${testRow.name} clinic lab me available nahi hai` : '',
          price: Number(testRow.price) || 0
        });
      } catch (err) {
        console.error('Toggle error:', err);
      }
    }
  };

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

  // --- Billing Calculations ---
  const testsSubtotal = useMemo(() => {
    return tests.reduce((acc, curr) => {
      return curr.isTicked ? acc + (Number(curr.price) || 0) : acc;
    }, 0);
  }, [tests]);

  const grandTotal = useMemo(() => {
    const homeCharge = collectionType === 'homeCollection' ? Number(sampleAtHomeCharge) || 0 : 0;
    const rapidCharge = isRapidReport ? Number(rapidReportCharge) || 0 : 0;
    return testsSubtotal + homeCharge + rapidCharge;
  }, [testsSubtotal, collectionType, sampleAtHomeCharge, isRapidReport, rapidReportCharge]);

  const availableCount = useMemo(() => tests.filter((t) => t.isTicked).length, [tests]);
  const unavailableCount = useMemo(() => tests.filter((t) => !t.isTicked).length, [tests]);

  // Auto-compose unavailable test note
  useEffect(() => {
    const unav = tests.filter((t) => !t.isTicked);
    if (unav.length > 0 && !overallTestNote) {
      setOverallTestNote(`${unav.map((t) => t.name).join(', ')} clinic lab me available nahi hai.`);
    }
  }, [tests, overallTestNote]);

  // --- Save Tests, Prices, Sample Info, Charges & Payment Info ---
  const handleSaveTestsAndPayment = async (targetStatus) => {
    try {
      setSaving(true);
      const ref = referralData?.clinicLabReferral || {};
      const currentStatus = targetStatus || ref.status || 'Sent';

      const testDerivedSamples = tests
        .filter((t) => t.isTicked && (t.Vial || t.sampleQuantity))
        .map((t) => ({
          nameOfTest: t.nameOfTest || t.name || '',
          Vial: t.Vial || '',
          sampleQuantity: t.sampleQuantity || ''
        }));

      const activeSampleDetails =
        testDerivedSamples.length > 0 ? testDerivedSamples : sampleDetails;

      const topNameOfTest =
        activeSampleDetails.map((s) => s.nameOfTest).filter(Boolean).join(', ') ||
        ref.nameOfTest ||
        '';
      const topVial =
        activeSampleDetails.map((s) => s.Vial).filter(Boolean).join(', ') || ref.Vial || '';
      const topQty =
        activeSampleDetails.map((s) => s.sampleQuantity).filter(Boolean).join(', ') ||
        ref.sampleQuantity ||
        '';

      const payload = {
        tests: tests.map((t) => ({
          ...(t._id && { _id: t._id }),
          ...(t.testId && { testId: t.testId }),
          ...(t.packageId && { packageId: t.packageId }),
          itemType: t.itemType || (t.packageId ? 'LabPackage' : 'LabTest'),
          name: t.name,
          nameOfTest: t.nameOfTest || t.name || '',
          Vial: t.Vial || '',
          sampleQuantity: t.sampleQuantity || '',
          price: Number(t.price) || 0,
          instructions: t.instructions || '',
          isTicked: Boolean(t.isTicked),
          testNote: t.testNote || ''
        })),
        ...(topNameOfTest && { nameOfTest: topNameOfTest }),
        ...(topVial && { Vial: topVial }),
        ...(topQty && { sampleQuantity: topQty }),
        ...(activeSampleDetails.length > 0 && { sampleDetails: activeSampleDetails }),
        collectionType,
        sampleAtHomeCharge: collectionType === 'homeCollection' ? Number(sampleAtHomeCharge) || 0 : 0,
        rapidReportCharge: isRapidReport ? Number(rapidReportCharge) || 0 : 0,
        isRapidReport: Boolean(isRapidReport),
        testNote: overallTestNote,
        paymentMode,
        paymentNotemessage,
        paymentStatus,
        notes: labNotes,
        status: currentStatus
      };

      let dataToSend = payload;
      if (reportFiles.length > 0) {
        const formData = new FormData();
        formData.append('tests', JSON.stringify(payload.tests));
        if (topNameOfTest) formData.append('nameOfTest', topNameOfTest);
        if (topVial) formData.append('Vial', topVial);
        if (topQty) formData.append('sampleQuantity', topQty);
        if (activeSampleDetails.length > 0) {
          formData.append('sampleDetails', JSON.stringify(activeSampleDetails));
        }
        formData.append('collectionType', payload.collectionType);
        formData.append('sampleAtHomeCharge', String(payload.sampleAtHomeCharge));
        formData.append('rapidReportCharge', String(payload.rapidReportCharge));
        formData.append('isRapidReport', String(payload.isRapidReport));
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
        toast.success(res.message || 'Lab tests, charges & payment saved!');
        setReportFiles([]);
        await fetchDetails();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error?.response?.data?.message || 'Failed to save details');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // --- Fallback PDF Upload for Clinic Lab Referral Appointments ---
  const handleUploadGeneratedPdfToReferral = async (pdfFile) => {
    try {
      const formData = new FormData();
      formData.append('clinicalReports', pdfFile);
      formData.append(
        'notes',
        labNotes || 'Diabeteswala Smart Report 3.0 PDF generated and attached.'
      );
      const res = await LabVendorAPI.addOrUpdateClinicLabTests(appointmentId, formData);
      if (res.success) {
        toast.success('Smart Report PDF attached to clinic lab referral!');
        await fetchDetails();
      }
      return res;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to attach Smart Report PDF');
      return null;
    }
  };

  // --- API Callback: Schedule Sample Collection ---
  const handleScheduleCollectionSubmit = async (payload) => {
    try {
      setScheduling(true);
      const res = await LabVendorAPI.scheduleClinicLabCollection(appointmentId, payload);
      if (res.success) {
        toast.success(res.message || 'Sample collection updated successfully!');
        setIsScheduleOpen(false);
        fetchDetails();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to schedule sample collection');
    } finally {
      setScheduling(false);
    }
  };

  // --- API Callback: Mark Sample Collected ---
  const handleConfirmSampleCollected = async (payload) => {
    try {
      setMarkingSample(true);
      const res = await LabVendorAPI.markClinicLabSampleCollected(appointmentId, {
        ...payload,
        notes: payload.notes || labNotes || 'Sample collected at Clinic Lab'
      });
      if (res.success) {
        toast.success(res.message || 'Sample marked as collected!');
        setIsSampleModalOpen(false);
        fetchDetails();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to mark sample collected');
    } finally {
      setMarkingSample(false);
    }
  };

  // --- Finalize & Mark Report-Ready ---
  const handleMarkReportReady = async () => {
    try {
      setCompleting(true);
      const saved = await handleSaveTestsAndPayment('Report-Ready');
      if (!saved) return;

      const res = await LabVendorAPI.updateClinicLabStatusAndReports(appointmentId, {
        status: 'Report-Ready',
        notes: labNotes || 'All test reports verified.'
      });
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
  const phlebotomist =
    referral.phlebotomistId || referralData.labBillingSummary?.phlebotomist || null;
  const tracking = referral.homeCollectionTracking || {};
  const collectionAddr =
    referral.collectionAddress ||
    referralData.labBillingSummary?.collectionAddress ||
    referralData.address ||
    null;

  const isReportReady = referral.status === 'Report-Ready';
  const isSampleCollected =
    referral.status === 'Sample-Collected' || !!referral.sampleCollectedAt;

  const displayedSamples =
    Array.isArray(referral.sampleDetails) && referral.sampleDetails.length > 0
      ? referral.sampleDetails
      : referral.nameOfTest || referral.Vial || referral.sampleQuantity
        ? [
            {
              nameOfTest: referral.nameOfTest || 'Sample',
              Vial: referral.Vial || '---',
              sampleQuantity: referral.sampleQuantity || '---'
            }
          ]
        : [];

  const targetOrderId =
    referralData?.labBookingId?._id ||
    referralData?.labBookingId ||
    referralData?.orderId ||
    referralData?.bookingId ||
    referralData?._id ||
    appointmentId;

  return (
    <div className="min-h-screen text-slate-800 antialiased p-4 sm:p-6">
      <Toaster position="top-right" />

      {/* Shared Vial Datalist for inline table */}
      <datalist id="vial-suggestions">
        {COMMON_VIAL_TYPES.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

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
              className={`px-3 py-1 rounded-xl text-xs font-black ${
                isReportReady
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : isSampleCollected
                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                    : referral.status === 'Scheduled'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              Status: {referral.status || 'Sent'}
            </span>

            {referral.collectionType && (
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                {referral.collectionType === 'homeCollection' ? (
                  <Home size={12} />
                ) : (
                  <Building2 size={12} />
                )}
                {referral.collectionType === 'homeCollection' ? 'Home Collection' : 'Clinic Visit'}
              </span>
            )}

            {referral.priority && (
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                {referral.priority}
              </span>
            )}
          </div>
        </div>

        {/* --- OVERVIEW CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Patient Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
              <User size={14} className="text-[#3d3f96]" />
              Patient Information
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {patient.patientName || patient.name || 'N/A'}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {patient.patientAge || patient.age} Years • {patient.gender || 'Not specified'}
              </p>
              <p className="text-xs text-slate-600 font-bold mt-1">
                Phone: {patient.phone || referralData.userId?.phone || 'N/A'}
              </p>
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
              <h3 className="text-base font-black text-slate-900">
                {doctor.name || 'Clinic Doctor'}
              </h3>
              <p className="text-xs text-indigo-600 font-bold mt-0.5">
                {doctor.speciality || 'General Medicine'}{' '}
                {doctor.qualification ? `(${doctor.qualification})` : ''}
              </p>
              <p className="text-xs text-slate-500 mt-1">Cabin: {doctor.cabinNumber || 'OPD'}</p>
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Date & Time:</span>
              <span className="font-bold text-slate-700">
                {referralData.appointmentTime || 'Today'}
              </span>
            </div>
          </div>

          {/* Clinical Summary */}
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
                  {referralData.clinicalSummary?.doctorSuggestions ||
                    'Routine lab test investigation'}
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
                <h4 className="text-xs font-black text-amber-900">
                  Lab Referral Acceptance Pending
                </h4>
                <p className="text-xs text-amber-700">
                  Please confirm if your clinic lab accepts this test requisition.
                </p>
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

        {/* --- SCHEDULE, PHLEBOTOMIST & ADDRESS STATUS CARD --- */}
        {(referral.status === 'Scheduled' || referral.collectionType || referral.scheduledDate) && (
          <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-[#3d3f96] shrink-0">
                  {referral.collectionType === 'homeCollection' ? (
                    <Bike size={20} />
                  ) : (
                    <Calendar size={20} />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 flex items-center gap-2 flex-wrap">
                    <span>Sample Collection:</span>
                    <span className="text-[#3d3f96]">
                      {referral.collectionType === 'homeCollection'
                        ? 'Home Collection'
                        : 'Clinic Visit'}
                    </span>
                    {referral.scheduledDate && (
                      <span className="text-slate-600 font-semibold">
                        ({new Date(referral.scheduledDate).toLocaleDateString()}{' '}
                        {referral.scheduledTime ? `at ${referral.scheduledTime}` : ''})
                      </span>
                    )}
                  </h4>

                  <div className="text-[11px] text-slate-500 font-medium flex flex-wrap items-center gap-2 mt-0.5">
                    {phlebotomist && (
                      <span>
                        Phlebotomist:{' '}
                        <strong className="text-slate-800">{phlebotomist.name}</strong> (
                        {phlebotomist.phone})
                      </span>
                    )}
                    {tracking.otp && (
                      <span className="bg-white px-2 py-0.5 rounded border border-indigo-200 text-[#3d3f96] font-bold">
                        OTP: {tracking.otp}
                      </span>
                    )}
                    {tracking.status && (
                      <span className="text-indigo-700 font-semibold">
                        • Transit: {tracking.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {!isReportReady && !isSampleCollected && (
                <button
                  onClick={handleOpenScheduleModal}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-[#3d3f96] border border-indigo-200 font-bold text-xs rounded-xl shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  Reschedule / Change
                </button>
              )}
            </div>

            {referral.collectionType === 'homeCollection' && collectionAddr && (
              <div className="pt-2 border-t border-indigo-100/60 text-xs text-slate-600 flex items-start gap-2 bg-white/60 p-2.5 rounded-xl border border-indigo-50">
                <MapPin size={15} className="text-[#3d3f96] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">
                    {collectionAddr.name || patient.patientName} (
                    {collectionAddr.phone || patient.phone})
                  </span>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {collectionAddr.fullAddress ||
                      [
                        collectionAddr.houseNo,
                        collectionAddr.sector,
                        collectionAddr.landmark,
                        collectionAddr.city,
                        collectionAddr.state,
                        collectionAddr.pincode
                      ]
                        .filter(Boolean)
                        .join(', ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- COLLECTED SAMPLE & VIAL SUMMARY CARD + PRINT STICKER --- */}
        {(isSampleCollected || displayedSamples.length > 0) && (
          <div className="bg-purple-50/40 border border-purple-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
                  <Droplet size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900">
                    Sample & Vial Details
                    {isSampleCollected && referral.sampleCollectedAt && (
                      <span className="ml-2 text-[11px] font-semibold text-purple-700">
                        • Collected on {new Date(referral.sampleCollectedAt).toLocaleString()}
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Specimen tracking breakdown (Test Name, Vial Type & Sample Quantity)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                {displayedSamples.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenStickerModal(displayedSamples)}
                    className="px-3 py-1.5 bg-[#3d3f96] hover:bg-[#343580] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Printer size={13} />
                    Print Vial Stickers
                  </button>
                )}

                {!isReportReady && referral.acceptanceStatus === 'Accepted' && (
                  <button
                    type="button"
                    onClick={handleOpenSampleModal}
                    className="px-3 py-1.5 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 size={13} />
                    {isSampleCollected ? 'Edit Sample Info' : 'Fill Sample Info'}
                  </button>
                )}
              </div>
            </div>

            {displayedSamples.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {displayedSamples.map((s, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl p-3 border border-purple-100 text-xs space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-black text-slate-800 truncate">
                        {s.nameOfTest || '---'}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenStickerModal([s])}
                        title="Print sticker for this vial"
                        className="p-1 rounded-lg text-[#3d3f96] hover:bg-indigo-50 cursor-pointer shrink-0"
                      >
                        <Printer size={13} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>
                        Vial: <strong className="text-purple-700">{s.Vial || '---'}</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold border border-purple-100">
                        {s.sampleQuantity || '---'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- ADVISED TESTS & AVAILABILITY TABLE --- */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Doctor Advised Tests & Packages
              </h3>
              <p className="text-xs text-slate-500">
                Tick available tests to include in billing. Unticked tests stay in referral with ₹0
                charge and an availability note.
              </p>
            </div>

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
                  <th className="py-3 px-4">Instructions</th>
                  <th className="py-3 px-4 w-56">Vial & Quantity</th>
                  <th className="py-3 px-4 w-28">Price (₹)</th>
                  <th className="py-3 px-4 text-right w-28">Total (₹)</th>
                  <th className="py-3 px-4 w-56">Availability Note</th>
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
                      className={`transition-colors ${
                        isAvailable ? 'hover:bg-slate-50/70' : 'bg-rose-50/20 text-slate-400'
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={isReportReady}
                          onClick={() => handleToggleAvailability(idx, row)}
                          className="cursor-pointer text-[#3d3f96] disabled:cursor-not-allowed"
                        >
                          {isAvailable ? (
                            <CheckSquare size={18} className="text-[#3d3f96]" />
                          ) : (
                            <Square size={18} className="text-slate-300" />
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div
                          className={`flex items-center gap-2 ${
                            !isAvailable ? 'line-through text-slate-400' : ''
                          }`}
                        >
                          <span>{row.name}</span>
                          <span
                            className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border inline-flex items-center gap-1 ${
                              isPackage
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-indigo-50 text-[#3d3f96] border-indigo-200'
                            }`}
                          >
                            {isPackage ? <Package size={9} /> : <FlaskConical size={9} />}
                            {row.itemType || 'LabTest'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {row.instructions || 'Standard specimen collection'}
                      </td>

                      <td className="py-3.5 px-4">
                        {isReportReady || !isAvailable ? (
                          <span className="text-[11px] text-slate-500">
                            {row.Vial || row.sampleQuantity
                              ? `${row.Vial || '---'} (${row.sampleQuantity || '---'})`
                              : '---'}
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              list="vial-suggestions"
                              placeholder="Vial type"
                              value={row.Vial || ''}
                              onChange={(e) => handleTestFieldChange(idx, 'Vial', e.target.value)}
                              className="w-32 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-[#3d3f96]"
                            />
                            <input
                              type="text"
                              placeholder="Qty (2 ml)"
                              value={row.sampleQuantity || ''}
                              onChange={(e) =>
                                handleTestFieldChange(idx, 'sampleQuantity', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-[#3d3f96]"
                            />
                          </div>
                        )}
                      </td>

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

                      <td className="py-3.5 px-4 text-right font-black">
                        <span
                          className={
                            isAvailable ? 'text-slate-900' : 'text-slate-400 line-through'
                          }
                        >
                          ₹{rowTotal.toFixed(2)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isReportReady ? (
                          <span className="text-slate-500 italic text-[11px]">
                            {row.testNote || '---'}
                          </span>
                        ) : (
                          <input
                            type="text"
                            placeholder={!isAvailable ? 'Reason why unavailable...' : 'Remarks...'}
                            value={row.testNote || ''}
                            onChange={(e) =>
                              handleTestFieldChange(idx, 'testNote', e.target.value)
                            }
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

          {/* Breakdown & Grand Total Footer */}
          <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600 font-medium space-y-1">
              <div>
                Tests Subtotal:{' '}
                <strong className="text-slate-900">₹{testsSubtotal.toFixed(2)}</strong> (
                {availableCount} Billed)
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-3">
                {collectionType === 'homeCollection' && (
                  <span>
                    + Home Visit: <strong className="text-slate-700">₹{sampleAtHomeCharge}</strong>
                  </span>
                )}
                {isRapidReport && (
                  <span>
                    + Rapid Report: <strong className="text-slate-700">₹{rapidReportCharge}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Payable:
              </span>
              <span className="text-xl font-black text-[#3d3f96]">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* --- PAYMENT & CHARGES GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
              <CreditCard size={15} className="text-[#3d3f96]" />
              Counter Payment & Surcharges
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Payment Mode
                </label>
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
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Payment Status
                </label>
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
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Payment Reference Note
              </label>
              <input
                type="text"
                disabled={isReportReady}
                value={paymentNotemessage}
                onChange={(e) => setPaymentNotemessage(e.target.value)}
                placeholder="UPI Txn Ref or Counter Receipt #"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96] disabled:bg-slate-50"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isReportReady}
                  checked={isRapidReport}
                  onChange={(e) => setIsRapidReport(e.target.checked)}
                  className="w-4 h-4 text-[#3d3f96] rounded border-slate-300"
                />
                <span className="flex items-center gap-1">
                  <Zap size={14} className="text-amber-500" /> Rapid Report Delivery
                </span>
              </label>

              {isRapidReport && (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-400">₹</span>
                  <input
                    type="number"
                    min="0"
                    disabled={isReportReady}
                    value={rapidReportCharge}
                    onChange={(e) => setRapidReportCharge(Number(e.target.value) || 0)}
                    className="w-20 px-2 py-1 text-xs font-bold border border-slate-200 rounded-lg text-right"
                  />
                </div>
              )}
            </div>
          </div>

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
              placeholder="Overall explanation regarding any tests unavailable in clinic lab..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EB333C] disabled:bg-slate-50"
            />
            <p className="text-[11px] text-slate-400">
              Visible to the referring doctor and patient on their lab requisition summary.
            </p>
          </div>
        </div>

        {/* --- REPORTS ATTACHMENT & LAB REMARKS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-600">
                Diagnostic Reports & Smart Report 3.0
              </label>

              {referral.acceptanceStatus === 'Accepted' && (
                <button
                  type="button"
                  onClick={() => setIsGenerateReportOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Sparkles size={13} />
                  Generate Smart Report PDF
                </button>
              )}
            </div>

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
                <span className="text-[11px] font-bold text-slate-400">
                  Attached Diagnostic Reports:
                </span>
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
            {!isSampleCollected && (
              <button
                type="button"
                onClick={handleOpenScheduleModal}
                className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Calendar size={14} />
                Schedule Collection
              </button>
            )}

            {!isSampleCollected && referral.acceptanceStatus === 'Accepted' && (
              <button
                type="button"
                onClick={handleOpenSampleModal}
                disabled={markingSample}
                className="px-5 py-2.5 rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <FlaskConical size={14} />
                Mark Sample Collected
              </button>
            )}

            {referral.acceptanceStatus === 'Accepted' && (
              <button
                type="button"
                onClick={() => setIsGenerateReportOpen(true)}
                className="px-5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Sparkles size={14} />
                Generate Smart Report (LIMS)
              </button>
            )}

            <button
              onClick={() => handleSaveTestsAndPayment()}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              Save Availability & Payment
            </button>

            {referral.acceptanceStatus === 'Accepted' && (
              <button
                onClick={handleMarkReportReady}
                disabled={completing}
                className="px-6 py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#343580] text-white font-black text-xs flex items-center gap-2 shadow-md shadow-indigo-100 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {completing ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                Mark Report-Ready & Complete
              </button>
            )}
          </div>
        )}
      </div>

      {/* --- REJECT REFERRAL MODAL --- */}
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

      {/* --- EXTRACTED COMPONENTS --- */}
      <SampleCollectionModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        isSampleCollected={isSampleCollected}
        initialRows={sampleModalRows}
        initialNotes={sampleModalNotes}
        submitting={markingSample}
        onConfirm={handleConfirmSampleCollected}
      />

      <ScheduleCollectionModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        initialData={scheduleInitialData}
        phlebotomistsList={phlebotomistsList}
        submitting={scheduling}
        onConfirm={handleScheduleCollectionSubmit}
      />

      <Sticker
        isOpen={isStickerModalOpen}
        onClose={() => setIsStickerModalOpen(false)}
        stickers={stickersToPreview}
        patient={patient}
        bookingId={referralData?.bookingId}
        formattedToken={referralData?.formattedToken}
        sampleCollectedAt={referral?.sampleCollectedAt}
      />

      <GenerateReport
        isOpen={isGenerateReportOpen}
        onClose={() => setIsGenerateReportOpen(false)}
        orderId={targetOrderId}
        patients={referralData?.patients || []}
        referralData={referralData}
        bookedTests={tests}
        onFallbackUploadPdf={handleUploadGeneratedPdfToReferral}
        onReportUploaded={() => {
          fetchDetails();
        }}
      />
    </div>
  );
}