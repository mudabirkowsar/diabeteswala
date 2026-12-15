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
  Plus,
  Trash2,
  Droplet,
  Edit3,
  X,
  Printer
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Lab API Service import
import LabVendorAPI from '../../../../../../services/LabVendorAPI';

const COMMON_VIAL_TYPES = [
  "EDTA (Lavender / Purple Top)",
  "SST (Gold / Yellow Top)",
  "Plain (Red Top)",
  "Sodium Fluoride (Grey Top)",
  "Sodium Citrate (Light Blue Top)",
  "ESR (Black Top)",
  "Heparin (Green Top)",
  "ACD (Yellow Top)",
  "Sterile Urine Container",
  "Sterile Stool Container",
  "Sterile Sputum Container",
  "Sterile Swab / VTM Container",
  "Blood Culture Bottle (Aerobic)",
  "Blood Culture Bottle (Anaerobic)",
  "Semen Collection Container",
  "CSF Collection Tube",
  "24-Hour Urine Collection Container",
  "Other",
];

const STICKER_SIZES = {
  '50x25': { label: '50mm × 25mm (Standard Vial)', widthMm: 50, heightMm: 25 },
  '50x30': { label: '50mm × 30mm (Medium Vial)', widthMm: 50, heightMm: 30 },
  '75x50': { label: '75mm × 50mm (Large Container)', widthMm: 75, heightMm: 50 }
};

// Escape HTML safely for sticker print markup
const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Generate deterministic crisp black-and-white barcode SVG from text
const generateBarcodeSvg = (text = 'LAB') => {
  const seedStr = String(text || 'LAB');
  const bars = [];
  let x = 0;
  for (let i = 0; i < seedStr.length; i++) {
    const code = seedStr.charCodeAt(i);
    for (let bit = 0; bit < 5; bit++) {
      const w = ((code >> bit) & 1) === 1 ? 2 : 1;
      if (bit % 2 === 0) {
        bars.push(`<rect x="${x}" y="0" width="${w}" height="18" fill="#000" />`);
      }
      x += w + 1;
    }
  }
  const totalWidth = Math.max(x, 60);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} 18" preserveAspectRatio="none" style="width:100%;height:14px;display:block;">${bars.join('')}</svg>`;
};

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

  // Sample Collection Modal (Required Name, Vial & Quantity before marking collected)
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [sampleModalRows, setSampleModalRows] = useState([
    { nameOfTest: '', Vial: '', sampleQuantity: '' }
  ]);
  const [sampleModalNotes, setSampleModalNotes] = useState('');

  // Sticker Preview & Print Modal
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickersToPreview, setStickersToPreview] = useState([]);
  const [stickerSize, setStickerSize] = useState('50x25');
  const [stickerCopies, setStickerCopies] = useState(1);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [phlebotomistsList, setPhlebotomistsList] = useState([]);
  const [scheduleForm, setScheduleForm] = useState({
    collectionMode: 'Scheduled-Later', // 'Scheduled-Later' | 'Sample-Collected'
    collectionType: 'clinicVisit',     // 'clinicVisit' | 'homeCollection'
    scheduledDate: '',
    scheduledTime: '09:00 AM - 10:00 AM',
    sampleAtHomeCharge: 0,
    rapidReportCharge: 0,
    isRapidReport: false,
    phlebotomistId: '',
    notes: '',
    sampleDetails: [{ nameOfTest: '', Vial: '', sampleQuantity: '' }],
    address: {
      name: '',
      phone: '',
      houseNo: '',
      sector: '',
      landmark: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      addressType: 'Home'
    }
  });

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

        setScheduleForm({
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

  const handleOpenScheduleModal = () => {
    loadPhlebotomists();
    const ref = referralData?.clinicLabReferral || {};
    const billing = referralData?.labBillingSummary || {};
    setScheduleForm((prev) => ({
      ...prev,
      sampleDetails: buildSampleRows(tests, ref, billing)
    }));
    setIsScheduleOpen(true);
  };

  // --- Open Mark Sample Collected Modal ---
  const handleOpenSampleModal = () => {
    const ref = referralData?.clinicLabReferral || {};
    const billing = referralData?.labBillingSummary || {};
    setSampleModalRows(buildSampleRows(tests, ref, billing));
    setSampleModalNotes(labNotes || ref.notes || '');
    setIsSampleModalOpen(true);
  };

  // --- Open Sticker Print Modal ---
  const handleOpenStickerModal = (samplesList) => {
    if (!samplesList || samplesList.length === 0) {
      toast.error('Please add sample details before printing stickers.');
      return;
    }
    setStickersToPreview(samplesList);
    setStickerCopies(1);
    setIsStickerModalOpen(true);
  };

  // --- Print Vial Stickers via Isolated Iframe ---
  const handlePrintStickers = () => {
    if (!stickersToPreview.length) return;

    const preset = STICKER_SIZES[stickerSize] || STICKER_SIZES['50x25'];
    const isLarge = stickerSize === '75x50';
    const patientInfo = referralData?.patients?.[0] || referralData?.userId || {};
    const ref = referralData?.clinicLabReferral || {};

    const patientName = patientInfo.patientName || patientInfo.name || 'Patient';
    const age = patientInfo.patientAge || patientInfo.age || '';
    const gender = patientInfo.gender ? String(patientInfo.gender).charAt(0).toUpperCase() : '';
    const ageGender = [age ? `${age}Y` : '', gender].filter(Boolean).join('/');
    const bookingId = referralData?.bookingId || 'LAB';
    const token = referralData?.formattedToken || '';
    const collectedDateStr = ref.sampleCollectedAt
      ? new Date(ref.sampleCollectedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
      : new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

    const expandedStickers = [];
    const copies = Math.max(1, Number(stickerCopies) || 1);
    stickersToPreview.forEach((sample, idx) => {
      for (let c = 0; c < copies; c++) {
        expandedStickers.push({ ...sample, _barcodeSeed: `${bookingId}-${idx + 1}` });
      }
    });

    const stickerCardsHtml = expandedStickers
      .map(
        (s) => `
      <div class="sticker">
        <div class="row-top">
          <span class="booking">#${escapeHtml(bookingId)}${token ? ` • ${escapeHtml(token)}` : ''}</span>
          <span class="time">${escapeHtml(collectedDateStr)}</span>
        </div>
        <div class="patient-row">
          <span class="patient-name">${escapeHtml(patientName)}</span>
          ${ageGender ? `<span class="age-gender">${escapeHtml(ageGender)}</span>` : ''}
        </div>
        <div class="test-name">${escapeHtml(s.nameOfTest || 'Sample')}</div>
        <div class="vial-row">
          <span class="vial-pill">${escapeHtml(s.Vial || '---')}</span>
          <span class="qty-pill">${escapeHtml(s.sampleQuantity || '---')}</span>
        </div>
        <div class="barcode-wrap">
          ${generateBarcodeSvg(s._barcodeSeed)}
        </div>
      </div>
    `
      )
      .join('');

    const printHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Vial Stickers - #${escapeHtml(bookingId)}</title>
          <style>
            @page {
              size: ${preset.widthMm}mm ${preset.heightMm}mm;
              margin: 0;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            html, body {
              font-family: Arial, Helvetica, sans-serif;
              background: #fff;
              color: #000;
            }
            .sticker {
              width: ${preset.widthMm}mm;
              height: ${preset.heightMm}mm;
              padding: ${isLarge ? '3mm' : '1.6mm 2mm'};
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              overflow: hidden;
              page-break-after: always;
              break-after: page;
            }
            .sticker:last-child {
              page-break-after: auto;
              break-after: auto;
            }
            .row-top {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: ${isLarge ? '8pt' : '6pt'};
              font-weight: 700;
              border-bottom: 0.4pt solid #000;
              padding-bottom: 0.6mm;
            }
            .patient-row {
              display: flex;
              justify-content: space-between;
              align-items: baseline;
              gap: 2mm;
              font-size: ${isLarge ? '9.5pt' : '7pt'};
              font-weight: 800;
            }
            .patient-name {
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .age-gender {
              flex-shrink: 0;
              font-size: ${isLarge ? '8pt' : '6pt'};
            }
            .test-name {
              font-size: ${isLarge ? '9pt' : '6.5pt'};
              font-weight: 700;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .vial-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 1.5mm;
              font-size: ${isLarge ? '8pt' : '6pt'};
              font-weight: 800;
            }
            .vial-pill {
              border: 0.5pt solid #000;
              padding: 0.3mm 1mm;
              border-radius: 0.8mm;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .qty-pill {
              background: #000;
              color: #fff;
              padding: 0.3mm 1.2mm;
              border-radius: 0.8mm;
              flex-shrink: 0;
            }
            .barcode-wrap {
              margin-top: 0.4mm;
            }
          </style>
        </head>
        <body>
          ${stickerCardsHtml}
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      toast.error('Unable to initialize print frame.');
      return;
    }

    doc.open();
    doc.write(printHtml);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (err) {
        console.error('Print error:', err);
        toast.error('Print dialog failed to open.');
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 60000);
      }
    }, 150);
  };

  // --- Sample Rows Handlers (for Mark Sample Modal) ---
  const handleSampleRowChange = (index, field, value) => {
    setSampleModalRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleAddSampleRow = () => {
    setSampleModalRows((prev) => [...prev, { nameOfTest: '', Vial: '', sampleQuantity: '' }]);
  };

  const handleRemoveSampleRow = (index) => {
    setSampleModalRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  // --- Schedule Modal Sample Rows Handlers (for Collected Now) ---
  const handleScheduleSampleRowChange = (index, field, value) => {
    setScheduleForm((prev) => {
      const nextRows = [...prev.sampleDetails];
      nextRows[index] = { ...nextRows[index], [field]: value };
      return { ...prev, sampleDetails: nextRows };
    });
  };

  const handleAddScheduleSampleRow = () => {
    setScheduleForm((prev) => ({
      ...prev,
      sampleDetails: [...prev.sampleDetails, { nameOfTest: '', Vial: '', sampleQuantity: '' }]
    }));
  };

  const handleRemoveScheduleSampleRow = (index) => {
    setScheduleForm((prev) => ({
      ...prev,
      sampleDetails:
        prev.sampleDetails.length > 1
          ? prev.sampleDetails.filter((_, i) => i !== index)
          : prev.sampleDetails
    }));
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

  // --- Validate Sample Rows Helper ---
  const validateSampleRows = (rows) => {
    if (!Array.isArray(rows) || rows.length === 0) {
      toast.error('Please add at least one sample detail.');
      return null;
    }

    const cleaned = rows.map((r) => ({
      nameOfTest: (r.nameOfTest || '').trim(),
      Vial: (r.Vial || '').trim(),
      sampleQuantity: (r.sampleQuantity || '').trim()
    }));

    for (let i = 0; i < cleaned.length; i++) {
      const row = cleaned[i];
      if (!row.nameOfTest || !row.Vial || !row.sampleQuantity) {
        toast.error(
          `Sample #${i + 1}: Test Name, Vial Type, and Sample Quantity are all required before marking collected.`
        );
        return null;
      }
    }

    return cleaned;
  };

  // --- Schedule Sample Collection (Immediate or Later with Address) ---
  const handleScheduleCollectionSubmit = async (e) => {
    e.preventDefault();
    try {
      setScheduling(true);
      const isImmediate = scheduleForm.collectionMode === 'Sample-Collected';
      const isHome = !isImmediate && scheduleForm.collectionType === 'homeCollection';

      if (
        isHome &&
        (!scheduleForm.address.houseNo ||
          !scheduleForm.address.city ||
          !scheduleForm.address.phone)
      ) {
        toast.error('House No, City, and Phone Number are required for Home Sample Collection.');
        setScheduling(false);
        return;
      }

      const payload = {
        collectionMode: scheduleForm.collectionMode,
        notes: scheduleForm.notes,
        rapidReportCharge: scheduleForm.isRapidReport
          ? Number(scheduleForm.rapidReportCharge) || 0
          : 0,
        isRapidReport: Boolean(scheduleForm.isRapidReport)
      };

      if (isImmediate) {
        const validatedSamples = validateSampleRows(scheduleForm.sampleDetails);
        if (!validatedSamples) {
          setScheduling(false);
          return;
        }
        payload.collectionType = 'clinicVisit';
        payload.sampleAtHomeCharge = 0;
        payload.sampleDetails = validatedSamples;
        payload.nameOfTest = validatedSamples.map((s) => s.nameOfTest).join(', ');
        payload.Vial = validatedSamples.map((s) => s.Vial).join(', ');
        payload.sampleQuantity = validatedSamples.map((s) => s.sampleQuantity).join(', ');
      } else {
        payload.collectionType = scheduleForm.collectionType;
        payload.scheduledDate = scheduleForm.scheduledDate;
        payload.scheduledTime = scheduleForm.scheduledTime;

        if (scheduleForm.collectionType === 'homeCollection') {
          payload.sampleAtHomeCharge = Number(scheduleForm.sampleAtHomeCharge) || 0;
          if (scheduleForm.phlebotomistId) {
            payload.phlebotomistId = scheduleForm.phlebotomistId;
          }
          payload.collectionAddress = {
            name: scheduleForm.address.name,
            phone: scheduleForm.address.phone,
            houseNo: scheduleForm.address.houseNo,
            sector: scheduleForm.address.sector,
            landmark: scheduleForm.address.landmark,
            city: scheduleForm.address.city,
            state: scheduleForm.address.state,
            country: scheduleForm.address.country || 'India',
            pincode: scheduleForm.address.pincode,
            addressType: scheduleForm.address.addressType || 'Home'
          };
        } else {
          payload.sampleAtHomeCharge = 0;
        }
      }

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

  // --- Submit Mark Sample Collected (Requires Name, Vial & Sample Quantity) ---
  const handleConfirmSampleCollected = async (e) => {
    e.preventDefault();

    const cleanedSamples = validateSampleRows(sampleModalRows);
    if (!cleanedSamples) return;

    try {
      setMarkingSample(true);
      const payload = {
        isSampleCollected: true,
        status: 'Sample-Collected',
        nameOfTest: cleanedSamples.map((s) => s.nameOfTest).join(', '),
        Vial: cleanedSamples.map((s) => s.Vial).join(', '),
        sampleQuantity: cleanedSamples.map((s) => s.sampleQuantity).join(', '),
        sampleDetails: cleanedSamples,
        notes: sampleModalNotes.trim() || labNotes || 'Sample collected at Clinic Lab'
      };

      const res = await LabVendorAPI.markClinicLabSampleCollected(appointmentId, payload);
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

  // Resolve sample summary for display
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

            {/* Display Patient Home Address when collectionType === 'homeCollection' */}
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
                      className={`transition-colors ${isAvailable ? 'hover:bg-slate-50/70' : 'bg-rose-50/20 text-slate-400'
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
                          className={`flex items-center gap-2 ${!isAvailable ? 'line-through text-slate-400' : ''
                            }`}
                        >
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
          {/* Payment & Surcharges Card */}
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

            {/* Rapid Report Checkbox & Surcharge */}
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

          {/* Unavailable Tests Note */}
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
          {/* Remarks */}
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
            {/* Schedule Sample Button (Hidden once sample is collected) */}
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

            {/* Mark Sample Collected Button (Opens Sample Info Modal) */}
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

            {/* Save Availability & Payment */}
            <button
              onClick={() => handleSaveTestsAndPayment()}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              Save Availability & Payment
            </button>

            {/* Mark Report-Ready */}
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

      {/* Shared Vial Datalist */}
      <datalist id="vial-suggestions">
        {COMMON_VIAL_TYPES.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      {/* --- MODAL 0: MARK SAMPLE COLLECTED (MANDATORY TEST NAME, VIAL & QUANTITY) --- */}
      {isSampleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmSampleCollected}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-700">
                <FlaskConical size={20} />
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {isSampleCollected
                      ? 'Update Collected Sample Details'
                      : 'Complete Sample Collection Details'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Fill in Test Name, Vial / Tube Type, and Sample Quantity before marking
                    collection complete.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSampleModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Multi-sample rows */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Specimen / Vial Breakdown *
                </span>
                <button
                  type="button"
                  onClick={handleAddSampleRow}
                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={13} />
                  Add Sample / Vial
                </button>
              </div>

              {sampleModalRows.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 items-end"
                >
                  <div className="sm:col-span-5">
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Test / Sample Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Complete Blood Count (CBC)"
                      value={row.nameOfTest}
                      onChange={(e) => handleSampleRowChange(idx, 'nameOfTest', e.target.value)}
                      className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Vial / Tube Type *
                    </label>
                    <input
                      type="text"
                      required
                      list="vial-suggestions"
                      placeholder="e.g. EDTA (Lavender Top)"
                      value={row.Vial}
                      onChange={(e) => handleSampleRowChange(idx, 'Vial', e.target.value)}
                      className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Quantity *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 3 ml"
                      value={row.sampleQuantity}
                      onChange={(e) =>
                        handleSampleRowChange(idx, 'sampleQuantity', e.target.value)
                      }
                      className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={sampleModalRows.length <= 1}
                      onClick={() => handleRemoveSampleRow(idx)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Remove sample row"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Collection Notes
              </label>
              <input
                type="text"
                placeholder="e.g. Sample labeled and sent to biochemistry desk"
                value={sampleModalNotes}
                onChange={(e) => setSampleModalNotes(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSampleModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={markingSample}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-700 text-white hover:bg-purple-800 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {markingSample && <RefreshCw size={13} className="animate-spin" />}
                {isSampleCollected ? 'Save Sample Details' : 'Confirm & Mark Sample Collected'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL 1: SCHEDULE COLLECTION --- */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleCollectionSubmit}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#3d3f96]">
                <Calendar size={20} />
                <h3 className="text-base font-black text-slate-900">Schedule Sample Collection</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mode & Type Selection */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setScheduleForm((prev) => ({
                    ...prev,
                    collectionMode: 'Scheduled-Later',
                    collectionType: 'clinicVisit',
                    sampleAtHomeCharge: 0
                  }))
                }
                className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${scheduleForm.collectionMode === 'Scheduled-Later' &&
                  scheduleForm.collectionType === 'clinicVisit'
                  ? 'border-[#3d3f96] bg-indigo-50 text-[#3d3f96]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <Building2 size={16} />
                Clinic Lab Visit
              </button>

              <button
                type="button"
                onClick={() =>
                  setScheduleForm((prev) => ({
                    ...prev,
                    collectionMode: 'Scheduled-Later',
                    collectionType: 'homeCollection',
                    sampleAtHomeCharge: prev.sampleAtHomeCharge || 150
                  }))
                }
                className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${scheduleForm.collectionMode === 'Scheduled-Later' &&
                  scheduleForm.collectionType === 'homeCollection'
                  ? 'border-[#3d3f96] bg-indigo-50 text-[#3d3f96]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <Home size={16} />
                Home Collection
              </button>

              <button
                type="button"
                onClick={() =>
                  setScheduleForm((prev) => ({
                    ...prev,
                    collectionMode: 'Sample-Collected',
                    collectionType: 'clinicVisit',
                    sampleAtHomeCharge: 0
                  }))
                }
                className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${scheduleForm.collectionMode === 'Sample-Collected'
                  ? 'border-purple-600 bg-purple-50 text-purple-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <FlaskConical size={16} />
                Collected Now
              </button>
            </div>

            {/* Date & Time Slot (Only when Scheduled-Later) */}
            {scheduleForm.collectionMode === 'Scheduled-Later' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduleForm.scheduledDate}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, scheduledDate: e.target.value })
                    }
                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09:00 AM - 10:00 AM"
                    value={scheduleForm.scheduledTime}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, scheduledTime: e.target.value })
                    }
                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                  />
                </div>
              </div>
            )}

            {/* SAMPLE / VIAL / QUANTITY DETAILS (Only when Collected Now / Sample-Collected) */}
            {scheduleForm.collectionMode === 'Sample-Collected' && (
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                    <Droplet size={14} className="text-purple-700" />
                    Sample, Vial & Quantity (Required *)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddScheduleSampleRow}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={13} />
                    Add Row
                  </button>
                </div>

                {scheduleForm.sampleDetails.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 items-end"
                  >
                    <div className="sm:col-span-5">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">
                        Test Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Complete Blood Count (CBC)"
                        value={row.nameOfTest}
                        onChange={(e) =>
                          handleScheduleSampleRowChange(idx, 'nameOfTest', e.target.value)
                        }
                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">
                        Vial Type *
                      </label>
                      <input
                        type="text"
                        required
                        list="vial-suggestions"
                        placeholder="e.g. EDTA (Lavender Top)"
                        value={row.Vial}
                        onChange={(e) =>
                          handleScheduleSampleRowChange(idx, 'Vial', e.target.value)
                        }
                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">
                        Qty *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="3 ml"
                        value={row.sampleQuantity}
                        onChange={(e) =>
                          handleScheduleSampleRowChange(idx, 'sampleQuantity', e.target.value)
                        }
                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        disabled={scheduleForm.sampleDetails.length <= 1}
                        onClick={() => handleRemoveScheduleSampleRow(idx)}
                        className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PATIENT ADDRESS SECTION (Required for homeCollection) */}
            {scheduleForm.collectionMode === 'Scheduled-Later' &&
              scheduleForm.collectionType === 'homeCollection' && (
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-600">
                    <MapPin size={14} className="text-[#3d3f96]" />
                    Patient Home Collection Address
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Contact Name
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.address.name}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, name: e.target.value }
                          })
                        }
                        placeholder="Patient or Contact Name"
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.address.phone}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, phone: e.target.value }
                          })
                        }
                        placeholder="10-digit phone"
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        House / Flat No.
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.address.houseNo}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, houseNo: e.target.value }
                          })
                        }
                        placeholder="e.g. Flat 402, Building A"
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Sector / Area / Locality
                      </label>
                      <input
                        type="text"
                        value={scheduleForm.address.sector}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, sector: e.target.value }
                          })
                        }
                        placeholder="e.g. Sector 70"
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Landmark
                      </label>
                      <input
                        type="text"
                        value={scheduleForm.address.landmark}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, landmark: e.target.value }
                          })
                        }
                        placeholder="Near Park"
                        className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.address.city}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, city: e.target.value }
                          })
                        }
                        placeholder="City"
                        className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        value={scheduleForm.address.state}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, state: e.target.value }
                          })
                        }
                        placeholder="State"
                        className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.address.pincode}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            address: { ...scheduleForm.address, pincode: e.target.value }
                          })
                        }
                        placeholder="6 digits"
                        className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>
                  </div>

                  {/* Home Visit Charge & Phlebotomist */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Home Collection Fee (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={scheduleForm.sampleAtHomeCharge}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            sampleAtHomeCharge: Number(e.target.value) || 0
                          })
                        }
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Assign Phlebotomist
                      </label>
                      <select
                        value={scheduleForm.phlebotomistId}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, phlebotomistId: e.target.value })
                        }
                        className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                      >
                        <option value="">-- Assign Later --</option>
                        {phlebotomistsList.map((phleb) => (
                          <option key={phleb._id} value={phleb._id}>
                            {phleb.name} ({phleb.vehicleNumber || 'Bike'})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

            {/* Rapid Report Option */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scheduleForm.isRapidReport}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, isRapidReport: e.target.checked })
                  }
                  className="w-4 h-4 text-[#3d3f96] rounded"
                />
                <span>Apply Rapid Report Surcharge</span>
              </label>

              {scheduleForm.isRapidReport && (
                <input
                  type="number"
                  min="0"
                  placeholder="Fee (₹)"
                  value={scheduleForm.rapidReportCharge}
                  onChange={(e) =>
                    setScheduleForm({
                      ...scheduleForm,
                      rapidReportCharge: Number(e.target.value) || 0
                    })
                  }
                  className="w-24 text-xs font-bold p-1.5 rounded-lg border border-slate-200 text-right"
                />
              )}
            </div>

            {/* Scheduling Remarks */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Scheduling Remarks
              </label>
              <input
                type="text"
                placeholder="Remarks for patient or phlebotomist..."
                value={scheduleForm.notes}
                onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
              />
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsScheduleOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={scheduling}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#3d3f96] text-white hover:bg-[#343580] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {scheduling && <RefreshCw size={13} className="animate-spin" />}
                {scheduleForm.collectionMode === 'Sample-Collected'
                  ? 'Confirm & Mark Collected'
                  : 'Confirm & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL 2: REJECT REFERRAL --- */}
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

      {/* --- MODAL 3: VIAL STICKER PREVIEW & PRINT --- */}
      {isStickerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#3d3f96]">
                <Printer size={20} />
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Vial Label Stickers Preview
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Compact barcode stickers ready to stick on specimen vials.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStickerModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Print Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Sticker Label Size
                </label>
                <select
                  value={stickerSize}
                  onChange={(e) => setStickerSize(e.target.value)}
                  className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#3d3f96]"
                >
                  {Object.entries(STICKER_SIZES).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  Copies per Vial
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={stickerCopies}
                  onChange={(e) =>
                    setStickerCopies(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                  }
                  className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#3d3f96]"
                />
              </div>
            </div>

            {/* Visual Small Sticker Preview Grid */}
            <div className="flex flex-wrap gap-3 justify-center p-4 rounded-xl bg-slate-100/80 border border-dashed border-slate-300">
              {stickersToPreview.map((s, idx) => {
                const age = patient.patientAge || patient.age || '';
                const gender = patient.gender
                  ? String(patient.gender).charAt(0).toUpperCase()
                  : '';
                const ageGender = [age ? `${age}Y` : '', gender].filter(Boolean).join('/');
                const bookingId = referralData?.bookingId || 'LAB';
                const token = referralData?.formattedToken || '';

                return (
                  <div
                    key={idx}
                    className="w-56 bg-white border border-slate-800 rounded-md p-2 text-black shadow-sm flex flex-col justify-between gap-1 font-sans"
                  >
                    <div className="flex items-center justify-between text-[9px] font-bold border-b border-black pb-0.5">
                      <span>
                        #{bookingId}
                        {token ? ` • ${token}` : ''}
                      </span>
                      <span className="text-[8px]">
                        {referral.sampleCollectedAt
                          ? new Date(referral.sampleCollectedAt).toLocaleDateString()
                          : new Date().toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-1 text-[10px] font-extrabold">
                      <span className="truncate">
                        {patient.patientName || patient.name || 'Patient'}
                      </span>
                      {ageGender && <span className="text-[9px] shrink-0">{ageGender}</span>}
                    </div>

                    <div className="text-[10px] font-bold truncate">
                      {s.nameOfTest || 'Sample'}
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[9px] font-extrabold">
                      <span className="border border-black px-1 py-0.5 rounded truncate">
                        {s.Vial || '---'}
                      </span>
                      <span className="bg-black text-white px-1.5 py-0.5 rounded shrink-0">
                        {s.sampleQuantity || '---'}
                      </span>
                    </div>

                    <div
                      className="pt-0.5"
                      dangerouslySetInnerHTML={{
                        __html: generateBarcodeSvg(`${bookingId}-${idx + 1}`)
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500">
                Total stickers to print: <strong>{stickersToPreview.length * stickerCopies}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsStickerModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handlePrintStickers}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#3d3f96] text-white hover:bg-[#343580] cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Printer size={14} />
                  Print Sticker(s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}