"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  FileCheck2,
  RotateCcw,
  Loader2,
  FileText,
  X,
  Plus,
  Trash2,
  Search,
  Save,
  UploadCloud,
  Download,
  Sparkles,
  BookmarkPlus,
  Eye,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-hot-toast";
import LabVendorAPI from "../../../../../../services/LabVendorAPI";

const formatDateTime = (dateStr) => {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "N/A";
  return `${d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })} • ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
};

const resolveAssetUrl = (rawPath) => {
  if (!rawPath) return "";
  if (/^(https?:|data:|blob:)/i.test(rawPath)) return rawPath;
  const cleaned = String(rawPath).replace(/^public\//i, "").replace(/^\/+/, "");
  const envUrl =
    typeof process !== "undefined"
      ? process.env?.NEXT_PUBLIC_API_URL ||
        process.env?.NEXT_PUBLIC_BACKEND_URL ||
        process.env?.NEXT_PUBLIC_BASE_URL ||
        ""
      : "";
  let origin = "";
  if (envUrl) {
    try {
      origin = new URL(envUrl).origin;
    } catch {
      origin = envUrl.replace(/\/+$/, "");
    }
  }
  return origin ? `${origin}/${cleaned}` : `/${cleaned}`;
};

const isImageFileUrl = (url) => /\.(png|jpe?g|gif|webp|bmp)(\?.*)?$/i.test(String(url || ""));

// Safe image loader for HTML5 Canvas (never taints canvas on CORS errors)
const loadImageSafe = (rawPath) =>
  new Promise((resolve) => {
    const url = resolveAssetUrl(rawPath);
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      clearTimeout(timer);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });

const drawWrappedText = (ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) => {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let currY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
};

const drawRoundRect = (ctx, x, y, w, h, r = 12, fill = null, stroke = null) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
};

const drawCanvasBarcode = (ctx, text, x, y, width, height) => {
  const str = String(text || "LAB");
  const units = [];
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    for (let bit = 0; bit < 5; bit++) {
      units.push({ draw: bit % 2 === 0, w: ((code >> bit) & 1) === 1 ? 2 : 1 });
    }
  }
  const totalUnits = units.reduce((acc, u) => acc + u.w + 1, 0) || 60;
  const scale = width / totalUnits;
  let cx = x;
  ctx.fillStyle = "#0f172a";
  units.forEach((u) => {
    const barW = u.w * scale;
    if (u.draw) {
      ctx.fillRect(cx, y, Math.max(1, barW), height);
    }
    cx += barW + scale;
  });
};

// Pure-JS PDF 1.4 binary builder from JPEG data URLs (zero external dependencies)
const buildPdfBlobFromJpegPages = (jpegDataUrls, pxWidth, pxHeight) => {
  const encoder = new TextEncoder();
  const chunks = [];
  let byteOffset = 0;
  const offsets = {};

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };
  const pushStr = (str) => pushBytes(encoder.encode(str));

  const pageCount = jpegDataUrls.length;
  const totalObjects = 2 + pageCount * 3;
  const kidsRefs = [];
  for (let i = 0; i < pageCount; i++) {
    kidsRefs.push(`${3 + i * 3} 0 R`);
  }

  pushStr("%PDF-1.4\n");

  offsets[1] = byteOffset;
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  offsets[2] = byteOffset;
  pushStr(
    `2 0 obj\n<< /Type /Pages /Kids [${kidsRefs.join(" ")}] /Count ${pageCount} >>\nendobj\n`
  );

  for (let i = 0; i < pageCount; i++) {
    const pageObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const imgObjId = 5 + i * 3;

    offsets[pageObjId] = byteOffset;
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    const streamCmd = "q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
    offsets[contentObjId] = byteOffset;
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`
    );

    const base64 = jpegDataUrls[i].split(",")[1];
    const binStr = atob(base64);
    const imgBytes = new Uint8Array(binStr.length);
    for (let j = 0; j < binStr.length; j++) {
      imgBytes[j] = binStr.charCodeAt(j);
    }

    offsets[imgObjId] = byteOffset;
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pxWidth} /Height ${pxHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
    );
    pushBytes(imgBytes);
    pushStr("\nendstream\nendobj\n");
  }

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let id = 1; id <= totalObjects; id++) {
    pushStr(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return new Blob(chunks, { type: "application/pdf" });
};

// Compile Smart Report 3.0 PDF + page images from API 7 enriched data
const compileSmartReportPdfFile = async (reportData) => {
  const W = 1240; // A4 @ 150 DPI
  const H = 1754;
  const PAD = 64;

  const [labImg, sigImg] = await Promise.all([
    loadImageSafe(reportData.labProfileImage),
    loadImageSafe(reportData.signatureImage),
  ]);

  const patient = reportData.currentPatient || {};
  const patientName = patient.name?.trim() || "Patient";
  const bookingId = reportData.bookingId || "ORD";
  const testResults = Array.isArray(reportData.testResults) ? reportData.testResults : [];
  const keySummary = Array.isArray(reportData.keyParametersSummary)
    ? reportData.keyParametersSummary
    : [];

  const createCanvasPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    return { canvas, ctx };
  };

  const drawRunningHeader = (ctx, pageTitle) => {
    ctx.fillStyle = "#3d3f96";
    ctx.fillRect(0, 0, W, 18);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px Arial, sans-serif";
    ctx.fillText(reportData.labName || "Diagnostic Laboratory", PAD, 68);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText(pageTitle, PAD, 94);

    if (reportData.nablNumber) {
      drawRoundRect(ctx, W - PAD - 220, 44, 220, 44, 10, "#eef2ff", "#c7d2fe");
      ctx.fillStyle = "#3d3f96";
      ctx.font = "bold 15px Arial, sans-serif";
      ctx.fillText(`NABL: ${reportData.nablNumber}`, W - PAD - 202, 72);
    }

    drawRoundRect(ctx, PAD, 114, W - PAD * 2, 146, 14, "#f8fafc", "#cbd5e1");

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText(`Patient: ${patientName}`, PAD + 20, 146);

    ctx.fillStyle = "#475569";
    ctx.font = "15px Arial, sans-serif";
    ctx.fillText(
      `Age / Gender: ${patient.age || "-"} Yrs / ${patient.gender || "-"}`,
      PAD + 20,
      174
    );
    ctx.fillText(`Referred By: ${reportData.referredBy || "Self"}`, PAD + 20, 200);
    ctx.fillText(
      `Collection (${reportData.collectionType || "-"}): ${String(
        reportData.collectionAddress || "-"
      ).slice(0, 48)}`,
      PAD + 20,
      226
    );

    const rx = W / 2 + 40;
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText(`Order ID: ${bookingId}`, rx, 146);

    ctx.fillStyle = "#475569";
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText(`Collected: ${formatDateTime(reportData.sampleCollectedOn)}`, rx, 172);
    ctx.fillText(`Received: ${formatDateTime(reportData.sampleReceivedOn)}`, rx, 196);
    ctx.fillText(`Reported: ${formatDateTime(reportData.reportGeneratedOn)}`, rx, 220);

    drawCanvasBarcode(ctx, reportData.barcode || bookingId, W - PAD - 190, 134, 170, 32);
    ctx.fillStyle = "#64748b";
    ctx.font = "11px monospace";
    ctx.fillText(reportData.barcode || bookingId, W - PAD - 190, 180);
  };

  const drawRunningFooter = (ctx, pageNum, totalPages) => {
    const fy = H - 125;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD, fy);
    ctx.lineTo(W - PAD, fy);
    ctx.stroke();

    if (sigImg) {
      try {
        ctx.drawImage(sigImg, W - PAD - 170, fy + 10, 150, 52);
      } catch {
        ctx.fillStyle = "#3d3f96";
        ctx.font = "italic bold 20px Georgia, serif";
        ctx.fillText("Authorized Signatory", W - PAD - 195, fy + 46);
      }
    } else {
      ctx.fillStyle = "#3d3f96";
      ctx.font = "italic bold 20px Georgia, serif";
      ctx.fillText("Authorized Signatory", W - PAD - 195, fy + 46);
    }

    ctx.fillStyle = "#334155";
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.fillText("Consultant Pathologist / Lab In-Charge", W - PAD - 240, fy + 82);

    ctx.fillStyle = "#64748b";
    ctx.font = "13px Arial, sans-serif";
    ctx.fillText(
      `${reportData.labName || "Laboratory"} • ${reportData.labAddress || ""}${
        reportData.nablNumber ? ` • NABL ${reportData.nablNumber}` : ""
      }`,
      PAD,
      fy + 42
    );
    ctx.fillText(`Smart Report 3.0 • Page ${pageNum} of ${totalPages}`, PAD, fy + 74);
  };

  const pages = [];

  // PAGE 1: COVER PAGE
  {
    const { canvas, ctx } = createCanvasPage();

    ctx.fillStyle = "#3d3f96";
    ctx.fillRect(0, 0, W, 330);

    if (labImg) {
      try {
        drawRoundRect(ctx, PAD, 64, 110, 110, 20, "#ffffff");
        ctx.save();
        ctx.beginPath();
        ctx.arc(PAD + 55, 119, 52, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(labImg, PAD + 3, 67, 104, 104);
        ctx.restore();
      } catch {
        drawRoundRect(ctx, PAD, 64, 110, 110, 20, "#eef2ff");
        ctx.fillStyle = "#3d3f96";
        ctx.font = "bold 44px Arial, sans-serif";
        ctx.fillText((reportData.labName || "L").charAt(0).toUpperCase(), PAD + 40, 134);
      }
    } else {
      drawRoundRect(ctx, PAD, 64, 110, 110, 20, "#eef2ff");
      ctx.fillStyle = "#3d3f96";
      ctx.font = "bold 44px Arial, sans-serif";
      ctx.fillText((reportData.labName || "L").charAt(0).toUpperCase(), PAD + 40, 134);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial, sans-serif";
    ctx.fillText(reportData.labName || "Diagnostic Laboratory", PAD + 140, 108);

    ctx.fillStyle = "#c7d2fe";
    ctx.font = "20px Arial, sans-serif";
    ctx.fillText(reportData.labAddress || "Accredited Pathology & Diagnostics", PAD + 140, 144);

    if (reportData.nablNumber) {
      drawRoundRect(ctx, PAD + 140, 166, 280, 42, 10, "#1e1b4b");
      ctx.fillStyle = "#e0e7ff";
      ctx.font = "bold 17px Arial, sans-serif";
      ctx.fillText(`NABL ACCREDITED: ${reportData.nablNumber}`, PAD + 158, 193);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px Arial, sans-serif";
    ctx.fillText("SMART HEALTH REPORT 3.0", PAD, 290);

    drawRoundRect(ctx, PAD, 390, W - PAD * 2, 270, 20, "#f8fafc", "#e2e8f0");
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText("PATIENT & BOOKING SUMMARY", PAD + 32, 434);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillText(patientName, PAD + 32, 488);

    ctx.fillStyle = "#334155";
    ctx.font = "22px Arial, sans-serif";
    ctx.fillText(
      `Age: ${patient.age || "-"} Years   •   Gender: ${patient.gender || "-"}   •   Relation: ${
        patient.relation || "Self"
      }`,
      PAD + 32,
      530
    );
    ctx.fillText(
      `Booking ID: #${bookingId}   •   Collection: ${reportData.collectionType || "Visit Lab"}`,
      PAD + 32,
      572
    );
    ctx.fillText(
      `Sample Collected On: ${formatDateTime(reportData.sampleCollectedOn)}`,
      PAD + 32,
      614
    );

    drawCanvasBarcode(ctx, reportData.barcode || bookingId, W - PAD - 240, 430, 205, 55);

    drawRoundRect(ctx, PAD, 700, W - PAD * 2, 340, 20, "#ffffff", "#e2e8f0");
    ctx.fillStyle = "#3d3f96";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("DIAGNOSTIC TESTS / PACKAGES EVALUATED", PAD + 32, 748);

    const testNamesList =
      testResults.length > 0
        ? testResults.map((t) => t.testName)
        : [reportData.nameOfTest || "Diagnostic Investigation"];

    let ty = 800;
    testNamesList.slice(0, 6).forEach((tName, i) => {
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 22px Arial, sans-serif";
      ctx.fillText(`${i + 1}. ${tName}`, PAD + 36, ty);
      ty += 38;
    });

    drawRoundRect(ctx, PAD, 1100, W - PAD * 2, 220, 20, "#eef2ff", "#c7d2fe");
    ctx.fillStyle = "#3d3f96";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText("CLINICAL QUALITY & DIGITAL VERIFICATION", PAD + 32, 1150);
    ctx.fillStyle = "#334155";
    ctx.font = "18px Arial, sans-serif";
    drawWrappedText(
      ctx,
      "This Smart Report summarizes your diagnostic parameters with automated reference-range evaluation, health score insights, and clinical interpretations verified by the laboratory.",
      PAD + 32,
      1192,
      W - PAD * 2 - 64,
      30,
      4
    );

    pages.push({ canvas, ctx, isCover: true });
  }

  // PAGE 2: HEALTH SCORE & KEY PARAMETERS
  {
    const { canvas, ctx } = createCanvasPage();
    drawRunningHeader(ctx, "SMART HEALTH SCORE & KEY PARAMETERS SUMMARY");

    const score = Number(reportData.healthScore ?? 100);
    const scoreColor = score >= 80 ? "#059669" : score >= 50 ? "#d97706" : "#dc2626";
    const scoreBg = score >= 80 ? "#ecfdf5" : score >= 50 ? "#fffbeb" : "#fef2f2";

    drawRoundRect(ctx, PAD, 290, W - PAD * 2, 180, 18, scoreBg, scoreColor);

    ctx.beginPath();
    ctx.arc(PAD + 95, 380, 62, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = scoreColor;
    ctx.stroke();

    ctx.fillStyle = scoreColor;
    ctx.font = "bold 36px Arial, sans-serif";
    ctx.fillText(`${score}`, PAD + (score >= 100 ? 63 : score >= 10 ? 74 : 84), 388);
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.fillText("/ 100", PAD + 78, 412);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px Arial, sans-serif";
    ctx.fillText(`Overall Health Score: ${score} / 100`, PAD + 195, 358);

    const abnormalCount = keySummary.filter((k) => k.isAbnormal).length;
    ctx.fillStyle = "#475569";
    ctx.font = "18px Arial, sans-serif";
    ctx.fillText(
      `Evaluated ${keySummary.length} parameter(s) • ${
        keySummary.length - abnormalCount
      } Normal • ${abnormalCount} Need Attention`,
      PAD + 195,
      398
    );

    let y = 510;
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("KEY PARAMETERS SNAPSHOT", PAD, y);
    y += 20;

    drawRoundRect(ctx, PAD, y, W - PAD * 2, 46, 8, "#3d3f96");
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial, sans-serif";
    ctx.fillText("PARAMETER", PAD + 20, y + 29);
    ctx.fillText("TEST", PAD + 340, y + 29);
    ctx.fillText("RESULT", PAD + 620, y + 29);
    ctx.fillText("REF. RANGE", PAD + 780, y + 29);
    ctx.fillText("STATUS", PAD + 950, y + 29);
    y += 58;

    keySummary.slice(0, 18).forEach((kp, idx) => {
      const rowBg = kp.isAbnormal ? "#fef2f2" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
      drawRoundRect(ctx, PAD, y, W - PAD * 2, 46, 6, rowBg, "#e2e8f0");

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 15px Arial, sans-serif";
      ctx.fillText(String(kp.parameterName || "-").slice(0, 28), PAD + 20, y + 29);

      ctx.fillStyle = "#64748b";
      ctx.font = "14px Arial, sans-serif";
      ctx.fillText(String(kp.testName || "-").slice(0, 24), PAD + 340, y + 29);

      ctx.fillStyle = kp.isAbnormal ? "#dc2626" : "#0f172a";
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.fillText(`${kp.value ?? "-"} ${kp.unit || ""}`.trim(), PAD + 620, y + 29);

      ctx.fillStyle = "#475569";
      ctx.font = "14px Arial, sans-serif";
      ctx.fillText(`${kp.minRef || "-"} - ${kp.maxRef || "-"}`, PAD + 780, y + 29);

      const badgeBg = kp.isAbnormal ? "#fee2e2" : "#dcfce7";
      const badgeFg = kp.isAbnormal ? "#b91c1c" : "#15803d";
      drawRoundRect(ctx, PAD + 945, y + 8, 145, 30, 6, badgeBg);
      ctx.fillStyle = badgeFg;
      ctx.font = "bold 13px Arial, sans-serif";
      ctx.fillText(
        `${kp.status || "NORMAL"}${kp.flag && kp.isAbnormal ? ` (${kp.flag})` : ""}`,
        PAD + 955,
        y + 28
      );

      y += 52;
    });

    pages.push({ canvas, ctx });
  }

  // PAGES 3–5+: DETAILED TEST RESULTS
  {
    let pageObj = createCanvasPage();
    drawRunningHeader(pageObj.ctx, "DETAILED LABORATORY INVESTIGATIONS");
    let y = 290;
    const maxY = H - 170;

    const startNewDetailPage = () => {
      pages.push(pageObj);
      pageObj = createCanvasPage();
      drawRunningHeader(pageObj.ctx, "DETAILED LABORATORY INVESTIGATIONS (CONT.)");
      y = 290;
    };

    testResults.forEach((group) => {
      const paramsList = Array.isArray(group.parameters) ? group.parameters : [];
      if (y + 180 > maxY) startNewDetailPage();

      const ctx = pageObj.ctx;
      const dept = String(
        group.department || `DEPARTMENT OF ${(group.mainCategory || "PATHOLOGY").toUpperCase()}`
      ).toUpperCase();

      ctx.fillStyle = "#3d3f96";
      ctx.font = "bold 20px Arial, sans-serif";
      ctx.fillText(dept, PAD, y);
      y += 28;

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 22px Arial, sans-serif";
      ctx.fillText(group.testName || "Diagnostic Test", PAD, y);

      drawRoundRect(ctx, W - PAD - 290, y - 22, 140, 28, 6, "#eef2ff");
      ctx.fillStyle = "#3d3f96";
      ctx.font = "bold 13px Arial, sans-serif";
      ctx.fillText(String(group.category || "General").slice(0, 14), W - PAD - 278, y - 3);

      drawRoundRect(ctx, W - PAD - 140, y - 22, 140, 28, 6, "#f3e8ff");
      ctx.fillStyle = "#6b21a8";
      ctx.fillText(String(group.sampleType || "Sample").slice(0, 14), W - PAD - 128, y - 3);
      y += 18;

      drawRoundRect(ctx, PAD, y, W - PAD * 2, 40, 6, "#1e293b");
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Arial, sans-serif";
      ctx.fillText("TEST PARAMETER & METHOD", PAD + 16, y + 25);
      ctx.fillText("OBSERVED VALUE", PAD + 520, y + 25);
      ctx.fillText("UNIT", PAD + 730, y + 25);
      ctx.fillText("BIO. REF. INTERVAL", PAD + 880, y + 25);
      y += 48;

      paramsList.forEach((p, idx) => {
        if (y + 62 > maxY) {
          startNewDetailPage();
          const nctx = pageObj.ctx;
          drawRoundRect(nctx, PAD, y, W - PAD * 2, 40, 6, "#1e293b");
          nctx.fillStyle = "#ffffff";
          nctx.font = "bold 14px Arial, sans-serif";
          nctx.fillText(`${group.testName} (Cont.)`, PAD + 16, y + 25);
          nctx.fillText("OBSERVED VALUE", PAD + 520, y + 25);
          nctx.fillText("UNIT", PAD + 730, y + 25);
          nctx.fillText("BIO. REF. INTERVAL", PAD + 880, y + 25);
          y += 48;
        }

        const rctx = pageObj.ctx;
        const rowBg = p.isAbnormal ? "#fef2f2" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
        drawRoundRect(rctx, PAD, y, W - PAD * 2, 54, 4, rowBg, "#e2e8f0");

        rctx.fillStyle = "#0f172a";
        rctx.font = "bold 15px Arial, sans-serif";
        rctx.fillText(String(p.name || "-").slice(0, 42), PAD + 16, y + 23);

        rctx.fillStyle = "#64748b";
        rctx.font = "12px Arial, sans-serif";
        rctx.fillText(
          `${p.method || "N/A"} • ${p.machine || "Automated Analyzer"}`.slice(0, 52),
          PAD + 16,
          y + 42
        );

        rctx.fillStyle = p.isAbnormal ? "#dc2626" : "#0f172a";
        rctx.font = "bold 17px Arial, sans-serif";
        const flagTxt = p.isAbnormal && p.flag ? ` [${p.flag}]` : "";
        rctx.fillText(`${p.value ?? "-"}${flagTxt}`, PAD + 520, y + 32);

        rctx.fillStyle = "#475569";
        rctx.font = "14px Arial, sans-serif";
        rctx.fillText(p.unit || "-", PAD + 730, y + 32);
        rctx.fillText(`${p.minRef || "-"} - ${p.maxRef || "-"}`, PAD + 880, y + 32);

        y += 58;
      });

      if (group.interpretation) {
        if (y + 110 > maxY) startNewDetailPage();
        const ictx = pageObj.ctx;
        drawRoundRect(ictx, PAD, y + 6, W - PAD * 2, 86, 10, "#f8fafc", "#cbd5e1");
        ictx.fillStyle = "#3d3f96";
        ictx.font = "bold 13px Arial, sans-serif";
        ictx.fillText("CLINICAL INTERPRETATION:", PAD + 16, y + 28);
        ictx.fillStyle = "#334155";
        ictx.font = "13px Arial, sans-serif";
        drawWrappedText(ictx, group.interpretation, PAD + 16, y + 48, W - PAD * 2 - 32, 20, 3);
        y += 104;
      }

      y += 24;
    });

    pages.push(pageObj);
  }

  // FINAL PAGE: SPECIMEN & VERIFICATION SIGN-OFF
  {
    const { canvas, ctx } = createCanvasPage();
    drawRunningHeader(ctx, "SPECIMEN LOG & LABORATORY VERIFICATION");

    let y = 290;
    drawRoundRect(ctx, PAD, y, W - PAD * 2, 240, 14, "#f8fafc", "#cbd5e1");
    ctx.fillStyle = "#3d3f96";
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText("SPECIMEN & VIAL TRACEABILITY", PAD + 24, y + 38);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText(
      `Primary Sample Type: ${reportData.sampleType || "Blood / Specimen"}`,
      PAD + 24,
      y + 76
    );

    const sDetails =
      Array.isArray(reportData.sampleDetails) && reportData.sampleDetails.length > 0
        ? reportData.sampleDetails
        : [
            {
              nameOfTest: reportData.nameOfTest || "Diagnostic Test",
              Vial: reportData.Vial || "-",
              sampleQuantity: reportData.sampleQuantity || "-",
            },
          ];

    let sy = y + 114;
    sDetails.slice(0, 4).forEach((sd, i) => {
      ctx.fillStyle = "#334155";
      ctx.font = "15px Arial, sans-serif";
      ctx.fillText(
        `${i + 1}. ${sd.nameOfTest || "-"}  |  Vial: ${sd.Vial || "-"}  |  Qty: ${
          sd.sampleQuantity || "-"
        }`,
        PAD + 24,
        sy
      );
      sy += 28;
    });

    y += 280;
    drawRoundRect(ctx, PAD, y, W - PAD * 2, 220, 14, "#ffffff", "#e2e8f0");
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText("IMPORTANT CLINICAL NOTES", PAD + 24, y + 38);

    ctx.fillStyle = "#475569";
    ctx.font = "15px Arial, sans-serif";
    drawWrappedText(
      ctx,
      "1. Laboratory test results must be correlated clinically by your referring physician along with medical history and physical examination. 2. Reference intervals may vary slightly based on methodology, age, and gender. 3. All flagged results (Low / High) should be reviewed promptly with a qualified doctor.",
      PAD + 24,
      y + 74,
      W - PAD * 2 - 48,
      28,
      5
    );

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("*** END OF SMART REPORT 3.0 ***", W / 2 - 165, y + 290);

    pages.push({ canvas, ctx });
  }

  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    if (!p.isCover) {
      drawRunningFooter(p.ctx, idx + 1, totalPages);
    }
  });

  const jpegPages = pages.map((p) => p.canvas.toDataURL("image/jpeg", 0.92));
  const pdfBlob = buildPdfBlobFromJpegPages(jpegPages, W, H);
  const pdfFile = new File(
    [pdfBlob],
    `Smart-Report-${bookingId}-${patientName.replace(/\s+/g, "_")}.pdf`,
    { type: "application/pdf" }
  );

  return { pdfFile, pageImages: jpegPages };
};

export default function GenerateReport({
  order,
  orderId,
  isSampleAlreadyCollected,
  isReportReady,
  isCancelledOrRejected,
  onRefresh,
}) {
  const [reportLoading, setReportLoading] = useState(false);

  // --- IN-APP PDF VIEWER MODAL ---
  const [pdfViewer, setPdfViewer] = useState(null); // { url, title }

  // --- LIMS REPORT GENERATOR & PDF UPLOAD STATES ---
  const [showLimsModal, setShowLimsModal] = useState(false);
  const [limsTab, setLimsTab] = useState("editor"); // 'editor' | 'pdf'
  const [previewMode, setPreviewMode] = useState("pages"); // 'pages' | 'iframe'
  const [selectedPatientId, setSelectedPatientId] = useState("Self");
  const [detectedGender, setDetectedGender] = useState("Both");
  const [limsLoading, setLimsLoading] = useState(false);
  const [limsSaving, setLimsSaving] = useState(false);
  const [limsTestGroups, setLimsTestGroups] = useState([]);
  const [saveCustomToLabTest, setSaveCustomToLabTest] = useState(false);
  const [savingCatalogIdx, setSavingCatalogIdx] = useState(null);

  // Master test dropdown search (API 2 + API 3)
  const [templateSearch, setTemplateSearch] = useState("");
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [searchingTemplates, setSearchingTemplates] = useState(false);
  const [addingExtraTest, setAddingExtraTest] = useState(false);

  // Generated PDF & Upload states (API 7 + API 8)
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [generatedPdfFile, setGeneratedPdfFile] = useState(null);
  const [generatedPdfPreviewUrl, setGeneratedPdfPreviewUrl] = useState("");
  const [generatedPageImages, setGeneratedPageImages] = useState([]);
  const [enrichedReportData, setEnrichedReportData] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  useEffect(() => {
    return () => {
      if (generatedPdfPreviewUrl) {
        URL.revokeObjectURL(generatedPdfPreviewUrl);
      }
    };
  }, [generatedPdfPreviewUrl]);

  if (!isSampleAlreadyCollected || isCancelledOrRejected) {
    return null;
  }

  const accountUser =
    typeof order.userId === "object" && order.userId !== null ? order.userId : {};

  const patientOptions =
    Array.isArray(order.patients) && order.patients.length > 0
      ? order.patients.map((p, idx) => {
          const pid = p.patientId || p._id || (idx === 0 ? "Self" : `Patient-${idx + 1}`);
          const matchedReport =
            p.medicalReport ||
            (order.patientReports || []).find((pr) => pr.patientId === pid)?.reportFile ||
            "";
          return {
            id: pid,
            name: p.name?.trim() || `Patient ${idx + 1}`,
            gender: p.gender || "Both",
            age: p.age || "",
            hasReport: Boolean(matchedReport),
            reportUrl: matchedReport,
          };
        })
      : [
          {
            id: "Self",
            name: accountUser.name || "Self",
            gender: accountUser.gender || "Both",
            age: "",
            hasReport: Boolean(order.reportFile),
            reportUrl: order.reportFile || "",
          },
        ];

  const selectedPatientOption = patientOptions.find((p) => p.id === selectedPatientId);
  const existingPatientPdfUrl = selectedPatientOption?.reportUrl || order.reportFile || "";
  const latestPublishedPdfUrl =
    order.reportFile || order.patientReports?.[0]?.reportFile || "";

  const openPdfViewer = (rawUrl, title = "Diagnostic Report PDF") => {
    const resolved = resolveAssetUrl(rawUrl);
    if (!resolved) {
      toast.error("No PDF file found to view.");
      return;
    }
    setPdfViewer({ url: resolved, title });
  };

  // ==========================================
  // API 1 & API 6: LOAD TEMPLATES + MERGE DRAFT
  // ==========================================
  const loadLimsTemplatesAndDraft = async (patientIdToLoad) => {
    setLimsLoading(true);
    setGeneratedPdfFile(null);
    setGeneratedPageImages([]);
    if (generatedPdfPreviewUrl) {
      URL.revokeObjectURL(generatedPdfPreviewUrl);
      setGeneratedPdfPreviewUrl("");
    }
    setEnrichedReportData(null);

    try {
      const targetOrder = order._id || orderId;
      const [tmplRes, draftRes] = await Promise.allSettled([
        LabVendorAPI.getReportTemplatesForBooking(targetOrder, patientIdToLoad),
        LabVendorAPI.getDraftTestResults(targetOrder, patientIdToLoad),
      ]);

      let mergedGroups = [];
      let gender = "Both";

      if (tmplRes.status === "fulfilled" && tmplRes.value?.success) {
        gender = tmplRes.value.detectedPatientGender || "Both";
        const dataMap = tmplRes.value.data || {};
        mergedGroups = Object.entries(dataMap).map(([testName, info]) => ({
          testName,
          mainCategory: info.mainCategory || "Pathology",
          category: info.category || "General",
          sampleType: info.sampleType || "Blood",
          interpretation: info.interpretation || "",
          parameters: (info.parameters || []).map((p) => ({
            name: p.name || "",
            value: "",
            unit: p.unit || "",
            minRef: p.minRef || "",
            maxRef: p.maxRef || "",
            type: p.type || "numeric",
            method: p.method || "N/A",
            machine: p.machine || "Automated Analyzer",
            isCustom: Boolean(p.isCustom),
          })),
        }));
      }

      if (
        draftRes.status === "fulfilled" &&
        draftRes.value?.success &&
        Array.isArray(draftRes.value.data)
      ) {
        const draftList = draftRes.value.data;
        if (draftList.length > 0) {
          const draftMap = new Map(draftList.map((d) => [d.testName, d]));

          mergedGroups = mergedGroups.map((grp) => {
            const dGroup = draftMap.get(grp.testName);
            if (!dGroup) return grp;
            draftMap.delete(grp.testName);

            const dParamMap = new Map((dGroup.parameters || []).map((p) => [p.name, p]));
            const updatedParams = grp.parameters.map((tp) => {
              const saved = dParamMap.get(tp.name);
              if (!saved) return tp;
              dParamMap.delete(tp.name);
              return {
                ...tp,
                value: saved.value ?? "",
                unit: saved.unit || tp.unit,
                minRef: saved.minRef || tp.minRef,
                maxRef: saved.maxRef || tp.maxRef,
                method: saved.method || tp.method,
                machine: saved.machine || tp.machine,
              };
            });

            dParamMap.forEach((extraParam) => {
              updatedParams.push({
                name: extraParam.name || "",
                value: extraParam.value ?? "",
                unit: extraParam.unit || "",
                minRef: extraParam.minRef || "",
                maxRef: extraParam.maxRef || "",
                type: extraParam.type || "numeric",
                method: extraParam.method || "N/A",
                machine: extraParam.machine || "Automated Analyzer",
                isCustom: Boolean(extraParam.isCustom ?? true),
              });
            });

            return {
              ...grp,
              interpretation: dGroup.interpretation ?? grp.interpretation,
              parameters: updatedParams,
            };
          });

          draftMap.forEach((extraGroup) => {
            mergedGroups.push({
              testName: extraGroup.testName,
              mainCategory: extraGroup.mainCategory || "Pathology",
              category: extraGroup.category || "General",
              sampleType: extraGroup.sampleType || "Blood",
              interpretation: extraGroup.interpretation || "",
              parameters: (extraGroup.parameters || []).map((p) => ({
                name: p.name || "",
                value: p.value ?? "",
                unit: p.unit || "",
                minRef: p.minRef || "",
                maxRef: p.maxRef || "",
                type: p.type || "numeric",
                method: p.method || "N/A",
                machine: p.machine || "Automated Analyzer",
                isCustom: Boolean(p.isCustom),
              })),
            });
          });
        }
      }

      setDetectedGender(gender);
      setLimsTestGroups(mergedGroups);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load report templates.");
    } finally {
      setLimsLoading(false);
    }
  };

  const openLimsReportModal = () => {
    const defaultPid = patientOptions[0]?.id || "Self";
    setSelectedPatientId(defaultPid);
    setLimsTab("editor");
    setShowLimsModal(true);
    setTemplateSearch("");
    setDropdownOptions([]);
    loadLimsTemplatesAndDraft(defaultPid);
  };

  const handlePatientSwitch = (pid) => {
    setSelectedPatientId(pid);
    loadLimsTemplatesAndDraft(pid);
  };

  // ==========================================
  // API 2 & API 3: SEARCH & ADD EXTRA TEMPLATE
  // ==========================================
  const handleSearchDropdown = async (e) => {
    if (e) e.preventDefault();
    setSearchingTemplates(true);
    try {
      const res = await LabVendorAPI.searchReportTemplatesDropdown(templateSearch.trim());
      if (res && res.success) {
        setDropdownOptions(res.data || []);
        if ((res.data || []).length === 0) {
          toast("No matching templates found.");
        }
      } else {
        toast.error("Failed to search templates.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Search failed.");
    } finally {
      setSearchingTemplates(false);
    }
  };

  const handleAddExtraTemplateTest = async (testName) => {
    if (limsTestGroups.some((g) => g.testName === testName)) {
      toast("This test is already in the report form.");
      return;
    }
    setAddingExtraTest(true);
    try {
      const res = await LabVendorAPI.getReportTemplatesByTestNames(
        testName,
        detectedGender || "Both"
      );
      if (res && res.success && res.data) {
        const added = Object.entries(res.data).map(([name, info]) => ({
          testName: name,
          mainCategory: info.mainCategory || "Pathology",
          category: info.category || "General",
          sampleType: info.sampleType || "Blood",
          interpretation: info.interpretation || "",
          parameters: (info.parameters || []).map((p) => ({
            name: p.name || "",
            value: "",
            unit: p.unit || "",
            minRef: p.minRef || "",
            maxRef: p.maxRef || "",
            type: p.type || "numeric",
            method: p.method || "N/A",
            machine: p.machine || "Automated Analyzer",
            isCustom: Boolean(p.isCustom),
          })),
        }));

        if (added.length > 0) {
          setLimsTestGroups((prev) => [...prev, ...added]);
          toast.success(`Added '${testName}' to report form.`);
          setDropdownOptions([]);
          setTemplateSearch("");
        } else {
          toast.error("No parameter template found for this test.");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load test template.");
    } finally {
      setAddingExtraTest(false);
    }
  };

  // ==========================================
  // PARAMETER & CUSTOM ROW HELPERS + API 4
  // ==========================================
  const updateLimsParam = (groupIdx, paramIdx, field, val) => {
    setLimsTestGroups((prev) =>
      prev.map((g, gi) =>
        gi === groupIdx
          ? {
              ...g,
              parameters: g.parameters.map((p, pi) =>
                pi === paramIdx ? { ...p, [field]: val } : p
              ),
            }
          : g
      )
    );
  };

  const addCustomParamRow = (groupIdx) => {
    setLimsTestGroups((prev) =>
      prev.map((g, gi) =>
        gi === groupIdx
          ? {
              ...g,
              parameters: [
                ...g.parameters,
                {
                  name: "",
                  value: "",
                  unit: "",
                  minRef: "",
                  maxRef: "",
                  type: "numeric",
                  method: "MANUAL",
                  machine: "Automated Analyzer",
                  isCustom: true,
                },
              ],
            }
          : g
      )
    );
  };

  const removeParamRow = (groupIdx, paramIdx) => {
    setLimsTestGroups((prev) =>
      prev.map((g, gi) =>
        gi === groupIdx
          ? {
              ...g,
              parameters: g.parameters.filter((_, pi) => pi !== paramIdx),
            }
          : g
      )
    );
  };

  const addBlankTestGroup = () => {
    setLimsTestGroups((prev) => [
      ...prev,
      {
        testName: "Custom Investigation",
        mainCategory: "Pathology",
        category: "General",
        sampleType: "Blood",
        interpretation: "",
        parameters: [
          {
            name: "",
            value: "",
            unit: "",
            minRef: "",
            maxRef: "",
            type: "numeric",
            method: "MANUAL",
            machine: "Automated Analyzer",
            isCustom: true,
          },
        ],
      },
    ]);
  };

  const handleSaveCustomToCatalog = async (groupIdx) => {
    const group = limsTestGroups[groupIdx];
    const customParams = (group?.parameters || []).filter(
      (p) => p.isCustom && p.name.trim()
    );
    if (customParams.length === 0) {
      toast.error("Add at least one named custom parameter to save to catalog.");
      return;
    }

    setSavingCatalogIdx(groupIdx);
    try {
      const matchedItem = (order.items?.tests || []).find(
        (t) =>
          (t.name || t.nameOfTest || (typeof t.testId === "object" ? t.testId?.testName : "")) ===
          group.testName
      );
      const labTestId =
        typeof matchedItem?.testId === "object" ? matchedItem.testId?._id : matchedItem?.testId;

      const payload = {
        ...(labTestId ? { labTestId } : { testName: group.testName }),
        parameters: customParams.map((p) => ({
          name: p.name.trim(),
          unit: p.unit.trim(),
          minRef: p.minRef.trim(),
          maxRef: p.maxRef.trim(),
          type: p.type || "numeric",
          method: p.method || "N/A",
          machine: p.machine || "Automated Analyzer",
          interpretation: group.interpretation || "",
        })),
      };

      const res = await LabVendorAPI.addCustomParameterToLabTest(payload);
      if (res && res.success) {
        toast.success(res.message || `Custom parameters saved to '${group.testName}'!`);
      } else {
        toast.error(res?.message || "Failed to save custom parameter.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save custom parameter to catalog.");
    } finally {
      setSavingCatalogIdx(null);
    }
  };

  // ==========================================
  // API 5: SAVE DRAFT RESULTS
  // ==========================================
  const handleSaveDraft = async (silent = false, skipRefresh = false) => {
    if (limsTestGroups.length === 0) {
      if (!silent) toast.error("Add at least one test group before saving.");
      return false;
    }

    const cleanedTestValues = limsTestGroups.map((g) => ({
      testName: g.testName.trim() || "Diagnostic Test",
      mainCategory: g.mainCategory || "Pathology",
      category: g.category || "General",
      sampleType: g.sampleType || "Blood",
      interpretation: g.interpretation || "",
      parameters: (g.parameters || [])
        .filter((p) => p.name.trim())
        .map((p) => ({
          name: p.name.trim(),
          value: String(p.value ?? "").trim(),
          unit: p.unit || "",
          minRef: p.minRef || "",
          maxRef: p.maxRef || "",
          type: p.type || "numeric",
          method: p.method || "N/A",
          machine: p.machine || "Automated Analyzer",
          isCustom: Boolean(p.isCustom),
        })),
    }));

    setLimsSaving(true);
    try {
      const res = await LabVendorAPI.saveDraftTestResults(order._id || orderId, {
        patientId: selectedPatientId,
        saveCustomToLabTest,
        testValues: cleanedTestValues,
      });

      if (res && res.success) {
        if (!silent) toast.success(res.message || "Draft saved! Status updated to Testing.");
        if (!skipRefresh && onRefresh) onRefresh();
        return true;
      } else {
        toast.error(res?.message || "Failed to save draft.");
        return false;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error saving draft results.");
      return false;
    } finally {
      setLimsSaving(false);
    }
  };

  // ==========================================
  // CORE HELPER: SAVE DRAFT + FETCH ENRICHED DATA + COMPILE PDF
  // ==========================================
  const buildCompiledPdfFromCurrentForm = async () => {
    if (limsTestGroups.length > 0) {
      const savedOk = await handleSaveDraft(true, true);
      if (!savedOk) return null;
    }

    const res = await LabVendorAPI.getReportDataForPdf(order._id || orderId, selectedPatientId);
    if (!res || !res.success || !res.data) {
      toast.error(res?.message || "Could not fetch report data for PDF generation.");
      return null;
    }

    setEnrichedReportData(res.data);
    const { pdfFile, pageImages } = await compileSmartReportPdfFile(res.data);

    if (generatedPdfPreviewUrl) {
      URL.revokeObjectURL(generatedPdfPreviewUrl);
    }
    const previewUrl = URL.createObjectURL(pdfFile);
    setGeneratedPdfFile(pdfFile);
    setGeneratedPdfPreviewUrl(previewUrl);
    setGeneratedPageImages(pageImages);
    return pdfFile;
  };

  // PREVIEW PDF (Tab 1 -> Tab 2)
  const handlePreviewSmartPdf = async () => {
    setGeneratingPdf(true);
    try {
      const pdfFile = await buildCompiledPdfFromCurrentForm();
      if (!pdfFile) return;
      setPreviewMode("pages");
      setLimsTab("pdf");
      toast.success("Smart Report PDF generated! Preview below or click Upload PDF.");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to generate PDF preview.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  // DIRECT UPLOAD FROM TAB 1 (Compiles latest data into PDF and uploads immediately)
  const handleGenerateAndUploadPdfDirectly = async () => {
    setUploadingPdf(true);
    try {
      const pdfFile = await buildCompiledPdfFromCurrentForm();
      if (!pdfFile) return;

      const res = await LabVendorAPI.uploadClientGeneratedPdf(
        order._id || orderId,
        pdfFile,
        selectedPatientId
      );
      if (res && res.success) {
        toast.success(res.message || "Generated PDF uploaded & published!");
        setShowLimsModal(false);
        if (onRefresh) onRefresh();
      } else {
        toast.error(res?.message || "Upload failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error uploading generated PDF.");
    } finally {
      setUploadingPdf(false);
    }
  };

  // UPLOAD FROM TAB 2 (Uploads the already-previewed generatedPdfFile)
  const handleUploadPreviewedPdf = async () => {
    if (!generatedPdfFile) {
      toast.error("Please generate/preview the PDF first.");
      return;
    }
    setUploadingPdf(true);
    try {
      const res = await LabVendorAPI.uploadClientGeneratedPdf(
        order._id || orderId,
        generatedPdfFile,
        selectedPatientId
      );
      if (res && res.success) {
        toast.success(res.message || "Smart Report PDF uploaded & published!");
        setShowLimsModal(false);
        if (onRefresh) onRefresh();
      } else {
        toast.error(res?.message || "Upload failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error uploading PDF report.");
    } finally {
      setUploadingPdf(false);
    }
  };

  // ==========================================
  // REVERT REPORT READY TO TESTING
  // ==========================================
  const handleRevertReportReady = async () => {
    setReportLoading(true);
    try {
      const res = await LabVendorAPI.markLabReportReady(order._id || orderId, {
        reportIsReady: false,
        status: "Testing",
      });
      if (res && res.success) {
        toast.success(res.message || "Order reverted back to Testing.");
        if (onRefresh) onRefresh();
      } else {
        toast.error(res?.message || "Failed to revert report status.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to revert status.");
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <>
      {/* MAIN LIMS & REPORT GENERATION CARD */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <FileCheck2 size={16} className="text-[#3d3f96]" /> Lab Testing & Smart Report PDF
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isReportReady
                ? "Report is published. You can view the PDF or regenerate it anytime."
                : "Enter test parameters, preview the generated PDF, and upload it directly."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {latestPublishedPdfUrl && (
              <button
                type="button"
                onClick={() =>
                  openPdfViewer(latestPublishedPdfUrl, `Report PDF — #${order.bookingId}`)
                }
                className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Eye size={14} />
                View PDF
              </button>
            )}

            <button
              type="button"
              onClick={openLimsReportModal}
              className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Sparkles size={14} />
              Generate PDF
            </button>

            {isReportReady && order.status !== "Completed" && (
              <button
                type="button"
                disabled={reportLoading}
                onClick={handleRevertReportReady}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {reportLoading ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <RotateCcw size={12} />
                )}
                Revert
              </button>
            )}
          </div>
        </div>

        {/* Published Patient Reports List */}
        {Array.isArray(order.patientReports) && order.patientReports.length > 0 && (
          <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/70 rounded-2xl space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
              Published Patient Reports ({order.patientReports.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {order.patientReports.map((pr, idx) => (
                <div
                  key={pr._id || idx}
                  className="inline-flex items-center bg-white border border-emerald-200 rounded-xl overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      openPdfViewer(
                        pr.reportFile,
                        `${pr.patientName || pr.patientId || `Patient #${idx + 1}`} — Report PDF`
                      )
                    }
                    className="px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye size={13} />
                    View {pr.patientName || pr.patientId || `Patient #${idx + 1}`} PDF
                  </button>
                  <a
                    href={resolveAssetUrl(pr.reportFile)}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in new tab"
                    className="px-2 py-1.5 border-l border-emerald-100 text-emerald-700 hover:bg-emerald-50"
                  >
                    <ExternalLink size={12} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {isReportReady && (
          <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
              <div>
                <span className="text-xs font-black block">Report Ready ({order.status})</span>
                <span className="text-[11px] text-emerald-700 font-medium block">
                  {order.reportReadyAt
                    ? `Marked ready on ${formatDateTime(order.reportReadyAt)}`
                    : "Ready for patient"}
                </span>
              </div>
            </div>

            {order.reportFile && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    openPdfViewer(order.reportFile, `Latest Report — #${order.bookingId}`)
                  }
                  className="px-3.5 py-1.5 bg-white border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold hover:bg-emerald-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye size={13} /> View PDF
                </button>
                <a
                  href={resolveAssetUrl(order.reportFile)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-white border border-emerald-200 text-emerald-700 rounded-xl hover:bg-emerald-50"
                  title="Open PDF in new tab"
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===================================================
          MODAL 1: IN-APP PDF / REPORT VIEWER MODAL
      =================================================== */}
      {pdfViewer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
            onClick={() => setPdfViewer(null)}
          />

          <div className="bg-white rounded-[2rem] max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl border border-slate-200 relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText size={18} className="text-[#3d3f96] shrink-0" />
                <h3 className="text-sm font-black text-slate-900 truncate">{pdfViewer.title}</h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pdfViewer.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <ExternalLink size={13} /> Open Tab
                </a>
                <a
                  href={pdfViewer.url}
                  download
                  className="px-3 py-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Download size={13} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPdfViewer(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto flex items-center justify-center p-2">
              {isImageFileUrl(pdfViewer.url) ? (
                <img
                  src={pdfViewer.url}
                  alt={pdfViewer.title}
                  className="max-w-full max-h-full object-contain rounded-xl shadow"
                />
              ) : (
                <iframe
                  src={pdfViewer.url}
                  title={pdfViewer.title}
                  className="w-full h-full rounded-xl bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL 2: LIMS REPORT BUILDER, PREVIEW & UPLOAD PDF
      =================================================== */}
      {showLimsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowLimsModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-[#3d3f96] flex items-center justify-center shrink-0">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    LIMS Report Generator & Upload — #{order.bookingId}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Detected Gender: <strong>{detectedGender}</strong> • Fill parameter readings,
                    then preview or upload the generated PDF
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedPatientId}
                  onChange={(e) => handlePatientSwitch(e.target.value)}
                  className="text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-[#3d3f96]"
                >
                  {patientOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) {p.hasReport ? "✓ Uploaded" : ""}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowLimsModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Sub-Tabs (ONLY 2 TABS: Parameter Editor & Preview/Upload) */}
            <div className="px-5 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setLimsTab("editor")}
                className={`px-4 py-2 text-xs font-extrabold rounded-t-xl border-b-2 transition-all cursor-pointer shrink-0 ${
                  limsTab === "editor"
                    ? "border-[#3d3f96] text-[#3d3f96] bg-indigo-50/40"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                1. Parameter Values & Custom Rows
              </button>
              <button
                type="button"
                onClick={() => setLimsTab("pdf")}
                className={`px-4 py-2 text-xs font-extrabold rounded-t-xl border-b-2 transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  limsTab === "pdf"
                    ? "border-[#3d3f96] text-[#3d3f96] bg-indigo-50/40"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                2. Preview & Upload PDF
                {(generatedPdfFile || existingPatientPdfUrl) && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                )}
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {/* TAB 1: PARAMETER EDITOR */}
              {limsTab === "editor" && (
                <>
                  {limsLoading ? (
                    <div className="py-16 flex flex-col items-center justify-center text-slate-400">
                      <Loader2 size={28} className="animate-spin text-[#3d3f96] mb-2" />
                      <span className="text-xs font-bold">
                        Loading templates & saved draft for {selectedPatientId}...
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* Add Extra Master Test Bar */}
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                            Add Extra Test from Master Templates
                          </span>
                          <button
                            type="button"
                            onClick={addBlankTestGroup}
                            className="text-[11px] font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                          >
                            <Plus size={13} /> Add Blank Custom Test Group
                          </button>
                        </div>

                        <form onSubmit={handleSearchDropdown} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Search master tests (e.g. Lipid, LFT, Thyroid, CBC)..."
                            value={templateSearch}
                            onChange={(e) => setTemplateSearch(e.target.value)}
                            className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-[#3d3f96]"
                          />
                          <button
                            type="submit"
                            disabled={searchingTemplates}
                            className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {searchingTemplates ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Search size={13} />
                            )}
                            Search
                          </button>
                        </form>

                        {dropdownOptions.length > 0 && (
                          <div className="max-h-36 overflow-y-auto bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                            {dropdownOptions.map((opt) => (
                              <div
                                key={opt._id || opt.testName}
                                className="px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50"
                              >
                                <div>
                                  <span className="font-bold text-slate-800">
                                    {opt.displayName || opt.testName}
                                  </span>
                                  <span className="ml-2 text-[10px] text-slate-400 font-semibold">
                                    ({opt.gender || "Both"})
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  disabled={addingExtraTest}
                                  onClick={() => handleAddExtraTemplateTest(opt.testName)}
                                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] font-bold rounded-lg text-[11px] cursor-pointer"
                                >
                                  + Add
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Test Groups & Parameters */}
                      {limsTestGroups.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                          <p className="text-xs font-bold text-slate-600">
                            No master parameter templates found automatically for this booking.
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Search a master template above or add a blank custom test group to
                            begin entering parameters.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {limsTestGroups.map((group, gIdx) => (
                            <div
                              key={gIdx}
                              className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
                            >
                              <div className="p-3.5 bg-indigo-50/50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 flex-1">
                                  <input
                                    type="text"
                                    value={group.testName}
                                    onChange={(e) =>
                                      setLimsTestGroups((prev) =>
                                        prev.map((g, idx) =>
                                          idx === gIdx ? { ...g, testName: e.target.value } : g
                                        )
                                      )
                                    }
                                    className="text-xs font-black text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 outline-none focus:border-[#3d3f96]"
                                  />
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                                    {group.mainCategory} • {group.sampleType}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {group.parameters.some((p) => p.isCustom) && (
                                    <button
                                      type="button"
                                      disabled={savingCatalogIdx === gIdx}
                                      onClick={() => handleSaveCustomToCatalog(gIdx)}
                                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                      title="Permanently save custom rows under this LabTest (API 4)"
                                    >
                                      {savingCatalogIdx === gIdx ? (
                                        <Loader2 size={12} className="animate-spin" />
                                      ) : (
                                        <BookmarkPlus size={12} />
                                      )}
                                      Save Custom to Catalog
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => addCustomParamRow(gIdx)}
                                    className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-[#3d3f96] border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Plus size={12} /> Add Custom Row
                                  </button>
                                </div>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                  <thead>
                                    <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-500 border-b border-slate-200">
                                      <th className="py-2 px-3">Parameter Name</th>
                                      <th className="py-2 px-3 w-28">Observed Value</th>
                                      <th className="py-2 px-3 w-24">Unit</th>
                                      <th className="py-2 px-3 w-20">Min Ref</th>
                                      <th className="py-2 px-3 w-20">Max Ref</th>
                                      <th className="py-2 px-3 w-32">Method / Machine</th>
                                      <th className="py-2 px-2 w-10 text-center">Del</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-xs">
                                    {group.parameters.map((param, pIdx) => {
                                      const numVal = Number(param.value);
                                      const minN = Number(param.minRef);
                                      const maxN = Number(param.maxRef);
                                      const isOutOfRange =
                                        param.type !== "text" &&
                                        param.value !== "" &&
                                        !Number.isNaN(numVal) &&
                                        ((!Number.isNaN(minN) &&
                                          param.minRef !== "" &&
                                          numVal < minN) ||
                                          (!Number.isNaN(maxN) &&
                                            param.maxRef !== "" &&
                                            numVal > maxN));

                                      return (
                                        <tr
                                          key={pIdx}
                                          className={isOutOfRange ? "bg-rose-50/40" : ""}
                                        >
                                          <td className="p-2">
                                            <div className="flex items-center gap-1.5">
                                              <input
                                                type="text"
                                                placeholder="Parameter name"
                                                value={param.name}
                                                onChange={(e) =>
                                                  updateLimsParam(
                                                    gIdx,
                                                    pIdx,
                                                    "name",
                                                    e.target.value
                                                  )
                                                }
                                                className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96]"
                                              />
                                              {param.isCustom && (
                                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">
                                                  Custom
                                                </span>
                                              )}
                                            </div>
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="Value"
                                              value={param.value}
                                              onChange={(e) =>
                                                updateLimsParam(
                                                  gIdx,
                                                  pIdx,
                                                  "value",
                                                  e.target.value
                                                )
                                              }
                                              className={`w-full px-2 py-1.5 rounded-lg border text-xs font-black outline-none ${
                                                isOutOfRange
                                                  ? "border-rose-400 bg-rose-50 text-rose-700"
                                                  : "border-slate-200 bg-white text-slate-900 focus:border-[#3d3f96]"
                                              }`}
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="g/dL"
                                              value={param.unit}
                                              onChange={(e) =>
                                                updateLimsParam(gIdx, pIdx, "unit", e.target.value)
                                              }
                                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="Min"
                                              value={param.minRef}
                                              onChange={(e) =>
                                                updateLimsParam(
                                                  gIdx,
                                                  pIdx,
                                                  "minRef",
                                                  e.target.value
                                                )
                                              }
                                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="Max"
                                              value={param.maxRef}
                                              onChange={(e) =>
                                                updateLimsParam(
                                                  gIdx,
                                                  pIdx,
                                                  "maxRef",
                                                  e.target.value
                                                )
                                              }
                                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                          </td>
                                          <td className="p-2">
                                            <input
                                              type="text"
                                              placeholder="Method"
                                              value={param.method}
                                              onChange={(e) =>
                                                updateLimsParam(
                                                  gIdx,
                                                  pIdx,
                                                  "method",
                                                  e.target.value
                                                )
                                              }
                                              className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-600 outline-none focus:border-[#3d3f96]"
                                            />
                                          </td>
                                          <td className="p-2 text-center">
                                            <button
                                              type="button"
                                              onClick={() => removeParamRow(gIdx, pIdx)}
                                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                                            >
                                              <Trash2 size={13} />
                                            </button>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>

                              <div className="p-3 bg-slate-50/70 border-t border-slate-100">
                                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                                  Clinical Interpretation
                                </label>
                                <textarea
                                  rows={2}
                                  placeholder="Optional clinical interpretation text for this test..."
                                  value={group.interpretation}
                                  onChange={(e) =>
                                    setLimsTestGroups((prev) =>
                                      prev.map((g, idx) =>
                                        idx === gIdx ? { ...g, interpretation: e.target.value } : g
                                      )
                                    )
                                  }
                                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] text-slate-700 outline-none focus:border-[#3d3f96] resize-none"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={saveCustomToLabTest}
                          onChange={(e) => setSaveCustomToLabTest(e.target.checked)}
                          className="w-4 h-4 text-[#3d3f96] rounded border-slate-300"
                        />
                        <span>
                          Also permanently save any <code className="text-amber-700">Custom</code>{" "}
                          rows into my LabTest catalog for future bookings
                        </span>
                      </label>
                    </>
                  )}
                </>
              )}

              {/* TAB 2: PREVIEW & UPLOAD PDF */}
              {limsTab === "pdf" && (
                <div className="space-y-4">
                  {generatedPdfPreviewUrl && enrichedReportData ? (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">
                            Health Score
                          </span>
                          <span className="text-lg font-black text-[#3d3f96]">
                            {enrichedReportData.healthScore ?? "--"} / 100
                          </span>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">
                            Parameters
                          </span>
                          <span className="text-lg font-black text-slate-900">
                            {enrichedReportData.keyParametersSummary?.length ?? 0}
                          </span>
                        </div>
                        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                          <span className="text-[10px] font-bold text-rose-600 uppercase block">
                            Need Attention
                          </span>
                          <span className="text-lg font-black text-rose-700">
                            {(enrichedReportData.keyParametersSummary || []).filter(
                              (k) => k.isAbnormal
                            ).length}
                          </span>
                        </div>
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                          <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                            PDF Size & Pages
                          </span>
                          <span className="text-lg font-black text-emerald-800">
                            {((generatedPdfFile?.size || 0) / 1024).toFixed(0)} KB •{" "}
                            {generatedPageImages.length}P
                          </span>
                        </div>
                      </div>

                      {/* Preview Mode Switcher */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
                          <button
                            type="button"
                            onClick={() => setPreviewMode("pages")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              previewMode === "pages"
                                ? "bg-white text-[#3d3f96] shadow-xs"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            Page-by-Page View ({generatedPageImages.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode("iframe")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              previewMode === "iframe"
                                ? "bg-white text-[#3d3f96] shadow-xs"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            PDF Reader View
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={generatingPdf}
                          onClick={handlePreviewSmartPdf}
                          className="text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          {generatingPdf && <Loader2 size={12} className="animate-spin" />}
                          Refresh Preview
                        </button>
                      </div>

                      {/* Preview Area */}
                      {previewMode === "pages" && generatedPageImages.length > 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 max-h-[440px] overflow-y-auto space-y-4">
                          {generatedPageImages.map((imgUrl, idx) => (
                            <div key={idx} className="space-y-1.5">
                              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block text-center">
                                Page {idx + 1} of {generatedPageImages.length}
                              </span>
                              <img
                                src={imgUrl}
                                alt={`Smart Report Page ${idx + 1}`}
                                className="w-full max-w-2xl mx-auto rounded-xl border border-slate-200 shadow-sm bg-white block"
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 h-[440px]">
                          <iframe
                            src={generatedPdfPreviewUrl}
                            title="Smart Report 3.0 Preview"
                            className="w-full h-full bg-white"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={generatedPdfPreviewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
                          >
                            <ExternalLink size={14} /> Open in New Tab
                          </a>
                          <a
                            href={generatedPdfPreviewUrl}
                            download={generatedPdfFile?.name || "Smart-Report.pdf"}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                          >
                            <Download size={14} /> Download Copy
                          </a>
                        </div>

                        <button
                          type="button"
                          disabled={uploadingPdf}
                          onClick={handleUploadPreviewedPdf}
                          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                        >
                          {uploadingPdf ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <UploadCloud size={15} />
                          )}
                          Upload PDF
                        </button>
                      </div>
                    </>
                  ) : existingPatientPdfUrl ? (
                    <div className="space-y-4">
                      <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs text-emerald-800">
                          <strong className="block">
                            Currently Published Report ({selectedPatientId})
                          </strong>
                          <span className="text-[11px] text-emerald-700">
                            Previewing saved PDF. Click Regenerate Preview to compile from latest
                            parameters.
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={resolveAssetUrl(existingPatientPdfUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-white border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                          >
                            <ExternalLink size={13} /> Open Tab
                          </a>
                          <button
                            type="button"
                            disabled={generatingPdf}
                            onClick={handlePreviewSmartPdf}
                            className="px-4 py-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {generatingPdf ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Sparkles size={13} />
                            )}
                            Regenerate Preview
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 h-[430px] flex items-center justify-center">
                        {isImageFileUrl(existingPatientPdfUrl) ? (
                          <img
                            src={resolveAssetUrl(existingPatientPdfUrl)}
                            alt="Published Report"
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <iframe
                            src={resolveAssetUrl(existingPatientPdfUrl)}
                            title="Published Report PDF"
                            className="w-full h-full bg-white"
                          />
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="py-16 text-center space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                      <Sparkles size={32} className="text-[#3d3f96] mx-auto" />
                      <h4 className="text-sm font-black text-slate-800">
                        No Smart Report PDF Compiled Yet
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Fill parameter values in Tab 1, then click <strong>Preview PDF</strong> to
                        review the generated report before uploading.
                      </p>
                      <button
                        type="button"
                        disabled={generatingPdf}
                        onClick={handlePreviewSmartPdf}
                        className="px-5 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {generatingPdf ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Eye size={14} />
                        )}
                        Preview PDF Now
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer (Tab 1: Save Draft, Preview PDF & Upload PDF) */}
            {limsTab === "editor" && !limsLoading && (
              <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">
                  Saving draft updates booking status to <strong>Testing</strong>.
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={limsSaving || generatingPdf || uploadingPdf}
                    onClick={() => handleSaveDraft(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {limsSaving ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Save size={13} />
                    )}
                    Save Draft
                  </button>

                  <button
                    type="button"
                    disabled={generatingPdf || limsSaving || uploadingPdf}
                    onClick={handlePreviewSmartPdf}
                    className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-200 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {generatingPdf ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Eye size={14} />
                    )}
                    Preview PDF
                  </button>

                  <button
                    type="button"
                    disabled={uploadingPdf || generatingPdf || limsSaving}
                    onClick={handleGenerateAndUploadPdfDirectly}
                    className="px-5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {uploadingPdf ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <UploadCloud size={14} />
                    )}
                    Upload PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}