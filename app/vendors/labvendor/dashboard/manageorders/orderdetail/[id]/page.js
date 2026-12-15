"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Users,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Copy,
  Zap,
  Truck,
  CheckCircle2,
  Loader2,
  AlertCircle,
  FileText,
  X,
  Building2,
  Home,
  FlaskConical,
  CreditCard,
  Activity,
  Plus,
  Trash2,
  Droplet,
  Printer,
  ScanLine,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

// Import your API service
import LabVendorAPI from "../../../../../../services/LabVendorAPI";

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
  "50x25": { label: "50mm × 25mm (Standard Vial)", widthMm: 50, heightMm: 25 },
  "50x30": { label: "50mm × 30mm (Medium Vial)", widthMm: 50, heightMm: 30 },
  "75x50": { label: "75mm × 50mm (Large Container)", widthMm: 75, heightMm: 50 },
};

// Escape HTML safely for sticker print markup
const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Generate deterministic crisp black-and-white barcode SVG from text
const generateBarcodeSvg = (text = "LAB") => {
  const seedStr = String(text || "LAB");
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} 18" preserveAspectRatio="none" style="width:100%;height:14px;display:block;">${bars.join("")}</svg>`;
};

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id;

  // --- ORDER DETAILS STATE ---
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // --- STAGE 2: PHLEBOTOMIST FLEET STATES (Home Collection) ---
  const [phlebotomists, setPhlebotomists] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [isReassigning, setIsReassigning] = useState(false);
  const [loadingPhlebotomists, setLoadingPhlebotomists] = useState(false);

  // Inspector modal for phlebotomist details & active timeline
  const [inspectedPhlebotomist, setInspectedPhlebotomist] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  // --- VISIT LAB SAMPLE COLLECTION STATES ---
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [sampleCollectionMode, setSampleCollectionMode] = useState("with-sample"); // 'with-sample' | 'no-sample'
  const [sampleRows, setSampleRows] = useState([]);
  const [sampleOtp, setSampleOtp] = useState("");
  const [sampleLoading, setSampleLoading] = useState(false);

  // --- VIAL STICKER PREVIEW & PRINT STATES ---
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [stickersToPreview, setStickersToPreview] = useState([]);
  const [stickerSize, setStickerSize] = useState("50x25");
  const [stickerCopies, setStickerCopies] = useState(1);

  // Reject order modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // ==========================================
  // FETCH ORDER DETAILS
  // ==========================================
  const fetchOrderDetails = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await LabVendorAPI.getLabOrderDetails(orderId);
      if (res && res.success) {
        setOrder(res.data);
      } else {
        toast.error(res?.message || "Could not retrieve order details.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to load order details.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  // ==========================================
  // FETCH AVAILABLE PHLEBOTOMISTS
  // ==========================================
  const openAssignModal = async (isReassign = false) => {
    setIsReassigning(isReassign);
    setShowAssignModal(true);
    setLoadingPhlebotomists(true);
    try {
      const res = await LabVendorAPI.getAvailablePhlebotomists();
      if (res && res.success) {
        setPhlebotomists(res.data || []);
      } else {
        toast.error("Could not load phlebotomist fleet.");
      }
    } catch (err) {
      toast.error("Error fetching phlebotomists.");
    } finally {
      setLoadingPhlebotomists(false);
    }
  };

  // ==========================================
  // ASSIGN OR REASSIGN DRIVER
  // ==========================================
  const handleAssignDriver = async (phlebotomistId) => {
    setActionLoading(true);
    try {
      let res;
      if (isReassigning) {
        res = await LabVendorAPI.reassignPhlebotomist(orderId, {
          newPhlebotomistId: phlebotomistId,
        });
      } else {
        res = await LabVendorAPI.assignPhlebotomist(orderId, { phlebotomistId });
      }

      if (res && res.success) {
        toast.success(res.message || "Phlebotomist updated successfully!");
        setShowAssignModal(false);
        fetchOrderDetails();
      } else {
        toast.error(res?.message || "Failed to assign phlebotomist.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Assignment error.");
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // INSPECT PHLEBOTOMIST PROFILE
  // ==========================================
  const inspectDriver = async (phlebotomistId) => {
    setInspectLoading(true);
    try {
      const res = await LabVendorAPI.getPhlebotomistDetails(phlebotomistId);
      if (res && res.success) {
        setInspectedPhlebotomist(res.data);
      } else {
        toast.error("Failed to load driver details.");
      }
    } catch (err) {
      toast.error("Could not load driver profile.");
    } finally {
      setInspectLoading(false);
    }
  };

  // ==========================================
  // VISIT LAB: OPEN SAMPLE COLLECTION MODAL
  // ==========================================
  const openSampleCollectionModal = () => {
    const orderTests = order?.items?.tests || [];
    const orderPackages = order?.items?.packages || [];

    // Auto-detect if all tests are imaging / scan / non-sample tests (e.g. CT Scan, MRI, X-Ray)
    const allImagingOrNoSample =
      orderTests.length > 0 &&
      orderPackages.length === 0 &&
      orderTests.every((t) => {
        const text = `${t.name || ""} ${t.testId?.testName || ""} ${t.testId?.mainCategory || ""
          } ${t.testId?.sampleType || ""}`.toLowerCase();
        return /\b(ct|mri|x-?ray|ultrasound|usg|ecg|ekg|echo|pet|dexa|mammograph|sonograph|radiology|imaging|scan|none|no sample)\b/i.test(
          text
        );
      });

    setSampleCollectionMode(allImagingOrNoSample ? "no-sample" : "with-sample");

    const initialTests = orderTests.map((t) => ({
      nameOfTest: t.nameOfTest || t.name || t.testId?.testName || "",
      Vial: t.Vial || "",
      sampleQuantity: t.sampleQuantity || "",
    }));

    const initialPackages = orderPackages.map((p) => ({
      nameOfTest: p.name || "",
      Vial: "",
      sampleQuantity: "",
    }));

    const combined = [...initialTests, ...initialPackages];
    setSampleRows(
      combined.length > 0
        ? combined
        : [
          {
            nameOfTest: order?.nameOfTest || "",
            Vial: order?.Vial || "",
            sampleQuantity: order?.sampleQuantity || "",
          },
        ]
    );
    setSampleOtp("");
    setShowSampleModal(true);
  };

  const handleSampleRowChange = (index, field, value) => {
    setSampleRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addSampleRow = () => {
    setSampleRows((prev) => [...prev, { nameOfTest: "", Vial: "", sampleQuantity: "" }]);
  };

  const removeSampleRow = (index) => {
    setSampleRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  // ==========================================
  // VISIT LAB: MARK SAMPLE COLLECTED API
  // ==========================================
  const handleMarkSampleCollected = async (e) => {
    e.preventDefault();

    const payload = {
      collectionType: order.collectionType || "Visit Lab",
    };

    if (sampleCollectionMode === "with-sample") {
      const cleanedRows = sampleRows.map((r) => ({
        nameOfTest: (r.nameOfTest || "").trim(),
        Vial: (r.Vial || "").trim(),
        sampleQuantity: (r.sampleQuantity || "").trim(),
      }));

      for (let i = 0; i < cleanedRows.length; i++) {
        const row = cleanedRows[i];
        if (!row.nameOfTest || !row.Vial || !row.sampleQuantity) {
          toast.error(
            `Specimen #${i + 1}: Test Name, Vial Type, and Sample Quantity are all required.`
          );
          return;
        }
      }

      payload.sampleDetails = cleanedRows;
      payload.nameOfTest = cleanedRows.map((r) => r.nameOfTest).join(", ");
      payload.Vial = cleanedRows.map((r) => r.Vial).join(", ");
      payload.sampleQuantity = cleanedRows.map((r) => r.sampleQuantity).join(", ");
    }

    if (sampleOtp.trim()) {
      payload.otp = sampleOtp.trim();
    }

    setSampleLoading(true);
    try {
      const res = await LabVendorAPI.markLabSampleCollected(order._id || orderId, payload);
      if (res && res.success) {
        toast.success(
          res.message ||
          (sampleCollectionMode === "no-sample"
            ? "Order marked complete without physical sample!"
            : "Sample marked as collected!")
        );
        setShowSampleModal(false);
        fetchOrderDetails();
      } else {
        toast.error(res?.message || "Failed to update collection status.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating sample collection.");
    } finally {
      setSampleLoading(false);
    }
  };

  // ==========================================
  // VIAL STICKER PREVIEW & PRINT (IFRAME)
  // ==========================================
  const handleOpenStickerModal = (samplesList) => {
    if (!samplesList || samplesList.length === 0) {
      toast.error("Please add sample details before printing stickers.");
      return;
    }
    setStickersToPreview(samplesList);
    setStickerCopies(1);
    setIsStickerModalOpen(true);
  };

  const handlePrintStickers = () => {
    if (!stickersToPreview.length) return;

    const preset = STICKER_SIZES[stickerSize] || STICKER_SIZES["50x25"];
    const isLarge = stickerSize === "75x50";
    const primaryPatient = order?.patients?.[0] || {};
    const accountUser = order?.userId || {};

    const patientName = primaryPatient.name?.trim() || accountUser.name || "Patient";
    const age = primaryPatient.age || accountUser.age || "";
    const rawGender = primaryPatient.gender || accountUser.gender || "";
    const gender = rawGender ? String(rawGender).charAt(0).toUpperCase() : "";
    const ageGender = [age ? `${age}Y` : "", gender].filter(Boolean).join("/");
    const bookingId = order?.bookingId || "LAB";

    const collectedDateStr = order?.collectedAt
      ? new Date(order.collectedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
      : new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });

    const expandedStickers = [];
    const copies = Math.max(1, Number(stickerCopies) || 1);
    stickersToPreview.forEach((sample, idx) => {
      for (let c = 0; c < copies; c++) {
        expandedStickers.push({
          ...sample,
          _barcodeSeed: `${bookingId}-${idx + 1}`,
        });
      }
    });

    const stickerCardsHtml = expandedStickers
      .map(
        (s) => `
      <div class="sticker">
        <div class="row-top">
          <span class="booking">#${escapeHtml(bookingId)}</span>
          <span class="time">${escapeHtml(collectedDateStr)}</span>
        </div>
        <div class="patient-row">
          <span class="patient-name">${escapeHtml(patientName)}</span>
          ${ageGender ? `<span class="age-gender">${escapeHtml(ageGender)}</span>` : ""}
        </div>
        <div class="test-name">${escapeHtml(s.nameOfTest || "Sample")}</div>
        <div class="vial-row">
          <span class="vial-pill">${escapeHtml(s.Vial || "---")}</span>
          <span class="qty-pill">${escapeHtml(s.sampleQuantity || "---")}</span>
        </div>
        <div class="barcode-wrap">
          ${generateBarcodeSvg(s._barcodeSeed)}
        </div>
      </div>
    `
      )
      .join("");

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
              padding: ${isLarge ? "3mm" : "1.6mm 2mm"};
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
              font-size: ${isLarge ? "8pt" : "6pt"};
              font-weight: 700;
              border-bottom: 0.4pt solid #000;
              padding-bottom: 0.6mm;
            }
            .patient-row {
              display: flex;
              justify-content: space-between;
              align-items: baseline;
              gap: 2mm;
              font-size: ${isLarge ? "9.5pt" : "7pt"};
              font-weight: 800;
            }
            .patient-name {
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .age-gender {
              flex-shrink: 0;
              font-size: ${isLarge ? "8pt" : "6pt"};
            }
            .test-name {
              font-size: ${isLarge ? "9pt" : "6.5pt"};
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
              font-size: ${isLarge ? "8pt" : "6pt"};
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

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      toast.error("Unable to initialize print frame.");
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
        console.error("Print error:", err);
        toast.error("Print dialog failed to open.");
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 60000);
      }
    }, 150);
  };

  // ==========================================
  // ACCEPT / REJECT ORDER
  // ==========================================
  const handleAcceptOrder = async () => {
    setActionLoading(true);
    try {
      const res = await LabVendorAPI.acceptLabOrder(orderId);
      if (res && res.success) {
        toast.success("Order confirmed successfully!");
        fetchOrderDetails();
      } else {
        toast.error(res?.message || "Action failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectOrder = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return toast.error("Please provide a rejection reason.");
    setActionLoading(true);
    try {
      const res = await LabVendorAPI.rejectLabOrder(orderId, rejectReason);
      if (res && res.success) {
        toast.success("Order rejected.");
        setShowRejectModal(false);
        fetchOrderDetails();
      } else {
        toast.error(res?.message || "Action failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return `${d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })} • ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={40} />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Loading Order Details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <AlertCircle size={44} className="text-slate-300 mb-3" />
        <h3 className="text-base font-bold text-slate-700">Order not found</h3>
        <button
          onClick={() => router.push("/vendors/labvendor/dashboard/manageorders")}
          className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back to Orders
        </button>
      </div>
    );
  }

  // Collection Type & Status Checks
  const isHomeCollection = order.collectionType?.toLowerCase().includes("home");
  const isVisitLab = order.collectionType?.toLowerCase().includes("visit");
  const isRapidOrder = order.isRapid || (order.billSummary?.rapidDeliveryCharge ?? 0) > 0;

  const isSampleAlreadyCollected =
    Boolean(order.collectedAt) ||
    ["Sample Collected", "Testing", "Report Uploaded", "Completed"].includes(order.status);

  const canLabMarkSampleCollected =
    isVisitLab &&
    !isSampleAlreadyCollected &&
    !["Pending", "Cancelled", "Rejected"].includes(order.status);

  // Resolve sample summary for display & vial sticker printing
  const displayedSamples =
    Array.isArray(order.sampleDetails) && order.sampleDetails.length > 0
      ? order.sampleDetails
      : order.nameOfTest || order.Vial || order.sampleQuantity
        ? [
          {
            nameOfTest: order.nameOfTest || "Sample",
            Vial: order.Vial || "---",
            sampleQuantity: order.sampleQuantity || "---",
          },
        ]
        : [];

  const primaryPatient = order.patients?.[0] || {};
  const accountUser = order.userId || {};

  // Format complete address safely from response fields
  const addressParts = [
    order.address?.houseNo,
    order.address?.sector,
    order.address?.landmark,
    order.address?.city,
    order.address?.state,
  ].filter(Boolean);

  // Tracking timeline steps
  const timelineSteps = [
    { label: "Order Booked", time: order.createdAt, show: true },
    { label: "Phlebotomist Dispatched", time: order.startedAt, show: isHomeCollection },
    { label: "Phlebotomist Arrived", time: order.arrivedAt, show: isHomeCollection },
    { label: "Sample / Check-in Completed", time: order.collectedAt, show: true },
    { label: "Transit to Lab Started", time: order.sampleTransitStartedAt, show: isHomeCollection },
    {
      label: "Sample Delivered to Lab",
      time: order.sampleDeliveredToLabAt || order.depositedAt,
      show: isHomeCollection,
    },
  ].filter((step) => step.show);

  return (
    <main className="min-h-screen max-w-8xl mx-auto bg-slate-50 font-sans">
      <Toaster position="top-right" />

      {/* Shared Vial Datalist */}
      <datalist id="vial-suggestions">
        {COMMON_VIAL_TYPES.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      {/* --- TOP NAV BAR --- */}
      <div className="mx-auto mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/vendors/labvendor/dashboard/manageorders")}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-2xl text-slate-600 transition-all cursor-pointer shadow-sm"
            title="Back to Orders"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{order.bookingId}</h1>

              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                {order.status}
              </span>

              {order.collectionType && (
                <span
                  className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${isHomeCollection
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-sky-50 text-sky-700 border-sky-200"
                    }`}
                >
                  {isHomeCollection ? <Home size={11} /> : <Building2 size={11} />}
                  {order.collectionType}
                </span>
              )}

              {order.bookingType && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  {order.bookingType}
                </span>
              )}

              {isRapidOrder && (
                <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Zap size={11} className="fill-amber-600" /> Rapid
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">
              Booked on {formatDateTime(order.createdAt)}
            </p>
          </div>
        </div>

        {/* Top Action Buttons if order is still Pending confirmation */}
        {order.status === "Pending" && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowRejectModal(true)}
              className="flex-1 sm:flex-initial px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Reject Inquiry
            </button>
            <button
              onClick={handleAcceptOrder}
              disabled={actionLoading}
              className="flex-1 sm:flex-initial px-5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {actionLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <span>Confirm Order</span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* --- MAIN GRID --- */}
      <div className="mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ===================================================
            LEFT COLUMN: COLLECTION FLOW, VIAL STICKERS, TESTS, PATIENTS & TRACKING
        =================================================== */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1A. HOME COLLECTION: PHLEBOTOMIST FLEET DISPATCH */}
          {isHomeCollection && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4 gap-3">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Truck size={16} className="text-[#3d3f96]" /> Phlebotomist Fleet Dispatch
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Assign a driver for home collection. Sample collection will be marked by the
                    assigned driver.
                  </p>
                </div>

                {!isSampleAlreadyCollected &&
                  (order.phlebotomistId ? (
                    <button
                      onClick={() => openAssignModal(true)}
                      className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-200 rounded-xl text-xs font-extrabold transition-all shrink-0 cursor-pointer"
                    >
                      Reassign Driver
                    </button>
                  ) : (
                    <button
                      onClick={() => openAssignModal(false)}
                      className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-extrabold transition-all shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Truck size={14} /> Assign Driver
                    </button>
                  ))}
              </div>

              {order.phlebotomistId ? (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center">
                      <Truck size={18} />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        Driver Assigned: {order.phlebotomistId?.name || "Active Field Staff"}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Phone: {order.phlebotomistId?.phone || "N/A"}
                      </span>
                    </div>
                  </div>

                  <button
                    disabled={inspectLoading}
                    onClick={() =>
                      inspectDriver(order.phlebotomistId?._id || order.phlebotomistId)
                    }
                    className="text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {inspectLoading && <Loader2 size={12} className="animate-spin" />}
                    View Driver Profile & Route
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle size={16} className="text-amber-600 shrink-0" />
                  <span>
                    No phlebotomist assigned yet. Assign a team member so they can collect the
                    sample and mark collection from their driver app.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 1B. VISIT LAB: WALK-IN SAMPLE / PROCEDURE COMPLETION (NO DRIVER) */}
          {isVisitLab && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <FlaskConical size={16} className="text-[#3d3f96]" /> Walk-In Lab Sample /
                    Check-in
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Patient will visit the lab directly. Record sample vials or confirm without
                    sample for scans (CT Scan, MRI, X-Ray).
                  </p>
                </div>

                {canLabMarkSampleCollected && (
                  <button
                    onClick={openSampleCollectionModal}
                    className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-extrabold transition-all shadow-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <FlaskConical size={14} /> Mark Sample Collected
                  </button>
                )}
              </div>

              {isSampleAlreadyCollected ? (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs text-emerald-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold block">
                        {displayedSamples.length > 0
                          ? "Sample Collected at Lab"
                          : "Visit / Procedure Completed at Lab (No Physical Sample)"}
                      </span>
                      {order.collectedAt && (
                        <span className="text-[11px] text-emerald-700">
                          Completed on {formatDateTime(order.collectedAt)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-lg bg-white text-emerald-700 border border-emerald-200">
                    {order.status}
                  </span>
                </div>
              ) : order.status === "Pending" ? (
                <div className="p-3.5 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle size={16} className="text-amber-600 shrink-0" />
                  <span>Confirm this order first before marking walk-in completion.</span>
                </div>
              ) : ["Cancelled", "Rejected"].includes(order.status) ? (
                <div className="p-3.5 bg-rose-50/70 border border-rose-200/70 rounded-2xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle size={16} className="text-rose-600 shrink-0" />
                  <span>This order is {order.status.toLowerCase()}.</span>
                </div>
              ) : (
                <div className="p-3.5 bg-sky-50/70 border border-sky-200/70 rounded-2xl text-xs text-sky-800 flex items-center gap-2">
                  <Building2 size={16} className="text-sky-600 shrink-0" />
                  <span>
                    Awaiting patient walk-in. Click <strong>Mark Sample Collected</strong> when the
                    patient arrives (supports both sample vials and no-sample scans).
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 1C. COLLECTED SAMPLE & VIAL SUMMARY CARD + PRINT VIAL STICKERS */}
          {displayedSamples.length > 0 && (
            <div className="bg-purple-50/40 border border-purple-200 rounded-3xl p-5 space-y-3 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
                    <Droplet size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900">
                      Sample & Vial Details
                      {order.collectedAt && (
                        <span className="ml-2 text-[11px] font-semibold text-purple-700">
                          • Collected on {formatDateTime(order.collectedAt)}
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Specimen tracking breakdown (Test Name, Vial Type & Sample Quantity)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenStickerModal(displayedSamples)}
                  className="px-3.5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  <Printer size={13} />
                  Print Vial Stickers
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {displayedSamples.map((s, idx) => (
                  <div
                    key={s._id || idx}
                    className="bg-white rounded-2xl p-3 border border-purple-100 text-xs space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-black text-slate-800 truncate">
                        {s.nameOfTest || "Sample"}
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
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                      <span className="truncate">
                        Vial: <strong className="text-purple-700">{s.Vial || "---"}</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold border border-purple-100 shrink-0">
                        {s.sampleQuantity || "---"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. INCLUDED TESTS & SPECIMEN LINE ITEMS */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <FileText size={16} className="text-[#3d3f96]" /> Included Diagnostic Tests & Bundles
            </h2>

            <div className="divide-y divide-slate-100">
              {order.items?.tests?.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        {item.name || item.testId?.testName}
                      </p>
                      {item.testId?.mainCategory && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {item.testId.mainCategory}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-semibold">
                      <span>
                        Sample Type:{" "}
                        <strong className="text-slate-700">
                          {item.testId?.sampleType || "Standard Specimen"}
                        </strong>
                      </span>
                      {item.testId?.reportTime && (
                        <span>
                          Report Time:{" "}
                          <strong className="text-slate-700">{item.testId.reportTime}</strong>
                        </span>
                      )}
                      {item.Vial && (
                        <span>
                          Vial: <strong className="text-slate-700">{item.Vial}</strong>
                        </span>
                      )}
                      {item.sampleQuantity && (
                        <span>
                          Qty: <strong className="text-slate-700">{item.sampleQuantity}</strong>
                        </span>
                      )}
                    </div>

                    {item.precaution && (
                      <p className="text-[10px] text-amber-700 bg-amber-50 px-2 py-1 rounded-lg inline-block mt-1">
                        Precaution: {item.precaution}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-slate-900 block">₹{item.price}</span>
                    {item.testId?.amount > item.price && (
                      <span className="text-[10px] text-slate-400 line-through">
                        ₹{item.testId.amount}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {order.items?.packages?.map((pkg, idx) => (
                <div key={pkg._id || idx} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{pkg.name}</p>
                    <span className="text-[10px] font-bold text-[#3d3f96]">
                      Health Package Bundle
                    </span>
                  </div>
                  <span className="text-xs font-black text-slate-900">₹{pkg.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. PATIENTS INFORMATION */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Users size={16} className="text-[#3d3f96]" /> Patient Profiles (
              {order.patients?.length || 0})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {order.patients?.map((patient, idx) => (
                <div
                  key={patient._id || idx}
                  className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80"
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#3d3f96] font-black text-xs flex items-center justify-center">
                      {patient.name?.trim()?.charAt(0) || "P"}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {patient.name?.trim()}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-semibold">
                        {patient.age ? `${patient.age} Yrs • ` : ""}
                        {patient.gender} {patient.relation ? `(${patient.relation})` : ""}
                      </p>
                    </div>
                  </div>
                  {patient.medicalReport && (
                    <span className="text-[10px] font-bold text-emerald-600 block mt-1">
                      ✓ Lab Report Uploaded
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. SAMPLE TRACKING TIMELINE & REPORTS */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Activity size={16} className="text-[#3d3f96]" /> Order & Sample Timeline
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {timelineSteps.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex items-center gap-3 ${step.time
                      ? "bg-emerald-50/50 border-emerald-200/70"
                      : "bg-slate-50 border-slate-200/60"
                    }`}
                >
                  <CheckCircle2
                    size={16}
                    className={step.time ? "text-emerald-600 shrink-0" : "text-slate-300 shrink-0"}
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">{step.label}</p>
                    <p className="text-[10px] font-semibold text-slate-500">
                      {step.time ? formatDateTime(step.time) : "Pending"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {(order.reportFile || order.labDepositName || order.noShowComments) && (
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                {order.labDepositName && (
                  <p>
                    <strong className="text-slate-800">Deposited By/At:</strong>{" "}
                    {order.labDepositName}
                  </p>
                )}
                {order.noShowComments && (
                  <p className="text-rose-600">
                    <strong>No-Show Notes:</strong> {order.noShowComments}
                  </p>
                )}
                {order.reportFile && (
                  <a
                    href={order.reportFile}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3d3f96] hover:underline"
                  >
                    <FlaskConical size={14} /> View Uploaded Lab Report
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ===================================================
            RIGHT COLUMN: OTP, CUSTOMER, ADDRESS, BILLING & PAYMENT
        =================================================== */}
        <div className="lg:col-span-4 space-y-6">
          {/* ANTI-FRAUD PICKUP / CHECK-IN OTP BOX */}
          {order.tracking?.otp && (
            <div className="bg-indigo-50 border-2 border-dashed border-[#3d3f96]/30 p-5 rounded-3xl text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96] block mb-1">
                {isVisitLab ? "Lab Check-in Verification OTP" : "Specimen Collection Pickup OTP"}
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl font-black text-slate-900 tracking-widest">
                  {order.tracking.otp}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(order.tracking.otp);
                    toast.success("OTP Copied!");
                  }}
                  className="p-1 hover:bg-white rounded-lg text-slate-500 cursor-pointer"
                  title="Copy OTP"
                >
                  <Copy size={16} />
                </button>
              </div>
              <p className="text-[10px] text-slate-500 font-medium mt-1">
                {isVisitLab
                  ? "Optional walk-in verification OTP for patient check-in at your lab."
                  : "Phlebotomist must enter this verification OTP upon sample collection at patient premises."}
              </p>
            </div>
          )}

          {/* BOOKED BY / CUSTOMER ACCOUNT */}
          {order.userId && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Booked By (Account)
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center shrink-0">
                  {order.userId.name?.charAt(0) || <User size={16} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {order.userId.name}
                  </p>
                  {order.userId.gender && (
                    <p className="text-[10px] text-slate-400 font-semibold">
                      {order.userId.gender}
                      {order.userId.age ? ` • ${order.userId.age} Yrs` : ""}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-xs space-y-1.5 text-slate-600 pt-2 border-t border-slate-100">
                {order.userId.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-[#3d3f96]" />
                    <span>{order.userId.phone}</span>
                  </div>
                )}
                {order.userId.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-[#3d3f96]" />
                    <span className="truncate">{order.userId.email}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCHEDULE & LOCATION */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Appointment & Location
              </h3>
              {order.collectionType && (
                <span className="text-[10px] font-bold text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded-md">
                  {order.collectionType}
                </span>
              )}
            </div>

            <div className="text-xs space-y-2 text-slate-700">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-[#3d3f96]" />
                <span>
                  {new Date(order.appointmentDate).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-[#3d3f96]" />
                <span>{order.appointmentTime}</span>
              </div>
              <div className="flex items-start gap-2 pt-2 border-t border-slate-100">
                <MapPin size={14} className="text-[#3d3f96] shrink-0 mt-0.5" />
                <div className="text-slate-600 leading-snug">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                    {isVisitLab ? "Patient Address" : "Pickup Address"}
                  </span>
                  <p>
                    {addressParts.join(", ")}
                    {order.address?.pincode ? ` - ${order.address.pincode}` : ""}
                  </p>
                  <span className="text-slate-500 font-semibold block mt-1">
                    Contact: {order.address?.phone || order.userId?.phone || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* FINANCIAL & PAYMENT SUMMARY */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Billing & Payment Breakdown
            </h3>

            <div className="text-xs space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Items Total</span>
                <span className="font-bold text-slate-800">
                  ₹{order.billSummary?.itemTotal ?? 0}
                </span>
              </div>

              {(order.billSummary?.itemDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Item Discount</span>
                  <span>-₹{order.billSummary.itemDiscount}</span>
                </div>
              )}

              {(order.billSummary?.homeVisitCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Home Visit Fee</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.homeVisitCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.distanceCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Distance Charge</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.distanceCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.rapidDeliveryCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Express Rapid Fee</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.rapidDeliveryCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.couponDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>
                    Coupon Discount{" "}
                    {order.billSummary?.appliedCoupon ? `(${order.billSummary.appliedCoupon})` : ""}
                  </span>
                  <span>-₹{order.billSummary.couponDiscount}</span>
                </div>
              )}

              {(order.billSummary?.cancellationFeeApplied ?? 0) > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Cancellation Fee</span>
                  <span>₹{order.billSummary.cancellationFeeApplied}</span>
                </div>
              )}

              {(order.billSummary?.noShowFeeApplied ?? 0) > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>No-Show Fee</span>
                  <span>₹{order.billSummary.noShowFeeApplied}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-[#3d3f96]">₹{order.billSummary?.totalAmount ?? 0}</span>
              </div>

              <span className="text-[10px] text-slate-400 font-bold block text-right uppercase">
                {order.paymentMethod} •{" "}
                <strong
                  className={order.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}
                >
                  {order.paymentStatus}
                </strong>
              </span>
            </div>

            {order.paymentDetails?.razorpayPaymentId && (
              <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5 text-slate-700 font-bold mb-1">
                  <CreditCard size={13} className="text-[#3d3f96]" />
                  <span>Transaction Details</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment ID:</span>
                  <span className="font-mono text-slate-700">
                    {order.paymentDetails.razorpayPaymentId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Order ID:</span>
                  <span className="font-mono text-slate-700">
                    {order.paymentDetails.razorpayOrderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Method / Bank:</span>
                  <span className="uppercase font-semibold text-slate-700">
                    {order.paymentDetails.method}
                    {order.paymentDetails.bank ? ` (${order.paymentDetails.bank})` : ""}
                  </span>
                </div>
                {order.paymentDetails.paidAt && (
                  <div className="flex justify-between">
                    <span>Paid At:</span>
                    <span className="text-slate-700">
                      {formatDateTime(order.paymentDetails.paidAt)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================
          MODAL: MARK SAMPLE COLLECTED (VISIT LAB WALK-IN)
      =================================================== */}
      {showSampleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowSampleModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-2xl w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2 text-purple-700">
                <FlaskConical size={20} />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Visit Lab Collection / Check-In
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Choose whether this test requires physical specimen vials or not (e.g., CT
                    Scan) for {order.bookingId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSampleModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleMarkSampleCollected} className="space-y-4">
              {/* COLLECTION METHOD TOGGLE: WITH SAMPLE VS NO PHYSICAL SAMPLE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSampleCollectionMode("with-sample")}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${sampleCollectionMode === "with-sample"
                      ? "border-purple-600 bg-purple-50/70 text-purple-900 ring-1 ring-purple-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  <Droplet
                    size={16}
                    className={
                      sampleCollectionMode === "with-sample"
                        ? "text-purple-700 shrink-0 mt-0.5"
                        : "text-slate-400 shrink-0 mt-0.5"
                    }
                  />
                  <div>
                    <span className="text-xs font-black block">Sample / Vial Collected</span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Pathology tests (Blood, Urine, Swab, etc.)
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSampleCollectionMode("no-sample")}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${sampleCollectionMode === "no-sample"
                      ? "border-[#3d3f96] bg-indigo-50/70 text-slate-900 ring-1 ring-[#3d3f96]/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  <ScanLine
                    size={16}
                    className={
                      sampleCollectionMode === "no-sample"
                        ? "text-[#3d3f96] shrink-0 mt-0.5"
                        : "text-slate-400 shrink-0 mt-0.5"
                    }
                  />
                  <div>
                    <span className="text-xs font-black block">No Sample Needed (Scan)</span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      CT Scan, MRI, X-Ray, Ultrasound, ECG, etc.
                    </span>
                  </div>
                </button>
              </div>

              {/* CONDITIONAL BODY BASED ON SELECTED METHOD */}
              {sampleCollectionMode === "with-sample" ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Specimen / Vial Breakdown *
                    </span>
                    <button
                      type="button"
                      onClick={addSampleRow}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> Add Sample / Vial
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                    {sampleRows.map((row, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 items-end"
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
                            onChange={(e) =>
                              handleSampleRowChange(index, "nameOfTest", e.target.value)
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-purple-600"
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
                            onChange={(e) => handleSampleRowChange(index, "Vial", e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-purple-600"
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
                              handleSampleRowChange(index, "sampleQuantity", e.target.value)
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-purple-600"
                          />
                        </div>

                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            disabled={sampleRows.length <= 1}
                            onClick={() => removeSampleRow(index)}
                            className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            title="Remove row"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-4 bg-indigo-50/60 border border-indigo-200/80 rounded-2xl text-xs text-slate-700 flex items-start gap-2.5">
                  <ScanLine size={18} className="text-[#3d3f96] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">
                      Proceed without physical sample / vial entry
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Suitable for imaging and scan appointments like CT Scan, MRI, X-Ray, or
                      Ultrasound where no blood/urine vial is collected.
                    </p>
                  </div>
                </div>
              )}

              {/* Optional Walk-in OTP */}
              <div className="pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                  <ShieldCheck size={12} className="text-[#3d3f96]" /> Verification OTP (Optional
                  for Visit Lab)
                </label>
                <input
                  type="text"
                  placeholder="Enter patient OTP if verifying check-in..."
                  value={sampleOtp}
                  onChange={(e) => setSampleOtp(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSampleModal(false)}
                  className="px-4 py-2 bg-slate-100 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sampleLoading}
                  className={`px-5 py-2 font-bold rounded-xl text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${sampleCollectionMode === "no-sample"
                      ? "bg-[#3d3f96] hover:bg-[#2d2f75]"
                      : "bg-purple-700 hover:bg-purple-800"
                    }`}
                >
                  {sampleLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <span>
                      {sampleCollectionMode === "no-sample"
                        ? "Confirm Check-In (No Sample)"
                        : "Confirm & Mark Sample Collected"}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: VIAL STICKER PREVIEW & PRINT
      =================================================== */}
      {isStickerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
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
                const age = primaryPatient.age || accountUser.age || "";
                const rawGender = primaryPatient.gender || accountUser.gender || "";
                const gender = rawGender ? String(rawGender).charAt(0).toUpperCase() : "";
                const ageGender = [age ? `${age}Y` : "", gender].filter(Boolean).join("/");
                const bookingId = order.bookingId || "LAB";

                return (
                  <div
                    key={idx}
                    className="w-56 bg-white border border-slate-800 rounded-md p-2 text-black shadow-sm flex flex-col justify-between gap-1 font-sans"
                  >
                    <div className="flex items-center justify-between text-[9px] font-bold border-b border-black pb-0.5">
                      <span>#{bookingId}</span>
                      <span className="text-[8px]">
                        {order.collectedAt
                          ? new Date(order.collectedAt).toLocaleDateString()
                          : new Date().toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-1 text-[10px] font-extrabold">
                      <span className="truncate">
                        {primaryPatient.name?.trim() || accountUser.name || "Patient"}
                      </span>
                      {ageGender && <span className="text-[9px] shrink-0">{ageGender}</span>}
                    </div>

                    <div className="text-[10px] font-bold truncate">
                      {s.nameOfTest || "Sample"}
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[9px] font-extrabold">
                      <span className="border border-black px-1 py-0.5 rounded truncate">
                        {s.Vial || "---"}
                      </span>
                      <span className="bg-black text-white px-1.5 py-0.5 rounded shrink-0">
                        {s.sampleQuantity || "---"}
                      </span>
                    </div>

                    <div
                      className="pt-0.5"
                      dangerouslySetInnerHTML={{
                        __html: generateBarcodeSvg(`${bookingId}-${idx + 1}`),
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500">
                Total stickers to print:{" "}
                <strong>{stickersToPreview.length * stickerCopies}</strong>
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
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#3d3f96] text-white hover:bg-[#2d2f75] cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Printer size={14} />
                  Print Sticker(s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: PHLEBOTOMIST DISPATCH SELECTOR
      =================================================== */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowAssignModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {isReassigning ? "Reassign Phlebotomist" : "Assign Phlebotomist"}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Select an online staff member for sample collection
                </p>
              </div>
              <button
                onClick={() => setShowAssignModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {loadingPhlebotomists ? (
                <div className="py-8 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 size={20} className="animate-spin text-[#3d3f96] mb-1" />
                  <span className="text-xs font-semibold">Checking fleet availability...</span>
                </div>
              ) : phlebotomists.length > 0 ? (
                phlebotomists.map((phlebo) => {
                  const isAvailable = phlebo.status === "Available";
                  return (
                    <div
                      key={phlebo._id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-[#3d3f96] font-bold text-xs flex items-center justify-center">
                          {phlebo.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{phlebo.name}</p>
                          <span className="text-[10px] text-slate-500">Ph: {phlebo.phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${isAvailable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                        >
                          {phlebo.status}
                        </span>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleAssignDriver(phlebo._id)}
                          className="px-3 py-1 bg-[#3d3f96] hover:bg-[#2d2f75] text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center py-6 text-xs text-slate-400">
                  No registered phlebotomists found online.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: INSPECT PHLEBOTOMIST PROFILE & ACTIVE TASK
      =================================================== */}
      {inspectedPhlebotomist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setInspectedPhlebotomist(null)}
          />

          <div className="bg-white rounded-[2rem] max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-black text-slate-900">
                Phlebotomist Profile & Status
              </h3>
              <button
                onClick={() => setInspectedPhlebotomist(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center">
                {inspectedPhlebotomist.phlebotomist?.name?.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {inspectedPhlebotomist.phlebotomist?.name}
                </h4>
                <p className="text-xs text-slate-500">
                  Ph: {inspectedPhlebotomist.phlebotomist?.phone}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold mt-0.5">
                  <span>
                    Vehicle: {inspectedPhlebotomist.phlebotomist?.vehicleType || "Bike"} (
                    {inspectedPhlebotomist.phlebotomist?.vehicleNumber || "N/A"})
                  </span>
                  <span>•</span>
                  <span>
                    Status:{" "}
                    <strong className="text-indigo-600">
                      {inspectedPhlebotomist.phlebotomist?.status}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {inspectedPhlebotomist.activeBooking ? (
              <div className="space-y-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                  Active Dispatched Task
                </span>
                <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs text-slate-700 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Booking ID:</span>
                    <span>{inspectedPhlebotomist.activeBooking.bookingId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Patient:</span>
                    <span>{inspectedPhlebotomist.activeBooking.patientDetails?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Destination:</span>
                    <span className="truncate max-w-[200px]">
                      {inspectedPhlebotomist.activeBooking.patientDetails?.address}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-3">
                No other active bookings currently assigned.
              </p>
            )}

            <button
              onClick={() => setInspectedPhlebotomist(null)}
              className="w-full mt-4 py-2.5 bg-slate-100 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: REJECT ORDER INQUIRY
      =================================================== */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowRejectModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-sm w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-black text-slate-900 mb-1">Reject Booking Inquiry</h3>
            <p className="text-xs text-slate-500 mb-4">
              Please specify a mandatory reason for cancelling this booking:
            </p>

            <form onSubmit={handleRejectOrder} className="space-y-4">
              <textarea
                required
                rows={3}
                placeholder="e.g. Inadequate specimen collection capacity at this time..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white resize-none"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="py-2.5 bg-slate-100 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="py-2.5 bg-rose-600 hover:bg-rose-700 font-bold rounded-xl text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {actionLoading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <span>Confirm Reject</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}