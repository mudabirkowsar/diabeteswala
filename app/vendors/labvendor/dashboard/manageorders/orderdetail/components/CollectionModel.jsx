"use client";

import React, { useState } from "react";
import {
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Building2,
  Loader2,
  Droplet,
  Printer,
  X,
  Plus,
  Trash2,
  ShieldCheck,
  ScanLine,
} from "lucide-react";
import { toast } from "react-hot-toast";
import LabVendorAPI from "../../../../../../services/LabVendorAPI";

const COMMON_VIAL_TYPES = [
  "EDTA (Lavender Top)",
  "SST (Yellow Top)",
  "Plain (Red Top)",
  "Sodium Fluoride (Grey Top)",
  "Sodium Citrate (Blue Top)",
  "Heparin (Green Top)",
  "Sterile Urine Container",
  "Sterile Swab / Container",
];

const STICKER_SIZES = {
  "50x25": { label: "50mm × 25mm (Standard Vial)", widthMm: 50, heightMm: 25 },
  "50x30": { label: "50mm × 30mm (Medium Vial)", widthMm: 50, heightMm: 30 },
  "75x50": { label: "75mm × 50mm (Large Container)", widthMm: 75, heightMm: 50 },
};

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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

const formatDateTime = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return `${d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })} • ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
};

export default function CollectionModel({
  order,
  orderId,
  isVisitLab,
  isSampleAlreadyCollected,
  isCancelledOrRejected,
  onRefresh,
}) {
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

  const canLabMarkSampleCollected =
    isVisitLab && !isSampleAlreadyCollected && order.status !== "Pending" && !isCancelledOrRejected;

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
  const accountUser =
    typeof order.userId === "object" && order.userId !== null ? order.userId : {};

  // ==========================================
  // VISIT LAB: SAMPLE COLLECTION MODAL & API
  // ==========================================
  const openSampleCollectionModal = () => {
    const orderTests = order?.items?.tests || [];
    const orderPackages = order?.items?.packages || [];

    const allImagingOrNoSample =
      orderTests.length > 0 &&
      orderPackages.length === 0 &&
      orderTests.every((t) => {
        const text = `${t.name || ""} ${
          typeof t.testId === "object" ? t.testId?.testName || "" : ""
        } ${typeof t.testId === "object" ? t.testId?.mainCategory || "" : ""} ${
          typeof t.testId === "object" ? t.testId?.sampleType || "" : ""
        }`.toLowerCase();
        return /\b(ct|mri|x-?ray|ultrasound|usg|ecg|ekg|echo|pet|dexa|mammograph|sonograph|radiology|imaging|scan|none|no sample)\b/i.test(
          text
        );
      });

    setSampleCollectionMode(allImagingOrNoSample ? "no-sample" : "with-sample");

    const initialTests = orderTests.map((t) => ({
      nameOfTest:
        t.nameOfTest ||
        t.name ||
        (typeof t.testId === "object" ? t.testId?.testName : "") ||
        "",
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
        if (onRefresh) onRefresh();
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

  return (
    <>
      <datalist id="vial-suggestions">
        {COMMON_VIAL_TYPES.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      {/* 1. VISIT LAB: WALK-IN SAMPLE / PROCEDURE COMPLETION */}
      {isVisitLab && (
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <FlaskConical size={16} className="text-[#3d3f96]" /> Walk-In Lab Sample / Check-in
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Patient will visit the lab directly. Record sample vials or confirm without sample
                for scans (CT Scan, MRI, X-Ray).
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
          ) : isCancelledOrRejected ? (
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

      {/* 2. COLLECTED SAMPLE & VIAL SUMMARY CARD + PRINT VIAL STICKERS */}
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

      {/* ===================================================
          MODAL 1: MARK SAMPLE COLLECTED (VISIT LAB WALK-IN)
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSampleCollectionMode("with-sample")}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                    sampleCollectionMode === "with-sample"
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
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                    sampleCollectionMode === "no-sample"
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
                  className={`px-5 py-2 font-bold rounded-xl text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                    sampleCollectionMode === "no-sample"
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
          MODAL 2: VIAL STICKER PREVIEW & PRINT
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
    </>
  );
}