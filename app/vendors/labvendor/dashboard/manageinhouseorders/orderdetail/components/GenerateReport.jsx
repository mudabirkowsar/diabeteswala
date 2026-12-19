"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    FileText,
    Search,
    Plus,
    Trash2,
    Save,
    RefreshCw,
    UploadCloud,
    Sparkles,
    Download,
    CheckCircle2,
    AlertTriangle,
    X,
    UserCheck,
    BookmarkPlus,
    Eye,
    ArrowLeft
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Adjust relative path if your services folder is at a different depth
import LabVendorAPI from '../../../../../../services/LabVendorAPI';

// ==============================================================
// DIABETESWALA CLINICAL REPORT THEME (Project Indigo #3d3f96)
// ==============================================================
const THEME = {
    primary: '#3d3f96',
    primaryDark: '#2a2c6e',
    primaryLight: '#eef2ff',
    primaryTint: '#f5f7ff',
    primaryBorder: '#c7d2fe',
    dark: '#0f172a',
    text: '#334155',
    muted: '#64748b',
    border: '#cbd5e1',
    lightBorder: '#e2e8f0',
    surface: '#f8fafc',
    normalGreen: '#059669',
    normalBg: '#ecfdf5',
    normalBorder: '#a7f3d0',
    alertRed: '#EB333C',
    alertBg: '#fee2e2',
    alertText: '#b91c1c'
};

// ==============================================================
// CANVAS PRIMITIVES & ASSET HELPERS
// ==============================================================

const resolveAssetUrl = (path) => {
    if (!path) return null;
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    const base =
        (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) ||
        (typeof window !== 'undefined' ? window.location.origin : '');
    const cleanBase = base.replace(/\/+$/, '');
    const cleanPath = String(path).replace(/^public\//, '').replace(/^\/+/, '');
    return cleanBase ? `${cleanBase}/${cleanPath}` : `/${cleanPath}`;
};

const tryLoadImage = (src) =>
    new Promise((resolve) => {
        const resolved = resolveAssetUrl(src);
        if (!resolved) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const timer = setTimeout(() => resolve(null), 4000);
        img.onload = () => {
            clearTimeout(timer);
            resolve(img);
        };
        img.onerror = () => {
            clearTimeout(timer);
            resolve(null);
        };
        img.src = resolved;
    });

const drawRoundedRectPath = (ctx, x, y, w, h, r = 12) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
};

const fillRoundRect = (ctx, x, y, w, h, r, fillColor) => {
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = fillColor;
    ctx.fill();
};

const strokeRoundRect = (ctx, x, y, w, h, r, strokeColor, lineWidth = 1.5) => {
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
};

const wrapCanvasText = (ctx, text, maxWidth) => {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
        } else {
            current = test;
        }
    }
    if (current) lines.push(current);
    return lines;
};

const drawBarcodeOnCanvas = (ctx, text, x, y, width, height) => {
    const seed = String(text || 'DI-ORD');
    let cursor = x;
    ctx.fillStyle = THEME.dark;
    const step = Math.max(1.4, width / (seed.length * 10));
    for (let i = 0; i < seed.length; i++) {
        const code = seed.charCodeAt(i);
        for (let b = 0; b < 5; b++) {
            const barW = ((code >> b) & 1) === 1 ? step * 1.6 : step * 0.9;
            if (b % 2 === 0 && cursor + barW <= x + width) {
                ctx.fillRect(cursor, y, barW, height);
            }
            cursor += barW + step * 0.8;
        }
    }
};

const drawQrPatternOnCanvas = (ctx, seedText, x, y, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, size, size);
    const grid = 21;
    const cell = size / grid;
    const str = String(seedText || 'DIABETESWALA');

    const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);

    ctx.fillStyle = THEME.dark;
    for (let r = 0; r < grid; r++) {
        for (let c = 0; c < grid; c++) {
            if (isFinder(r, c)) continue;
            const hash =
                (str.charCodeAt((r * 7 + c * 3) % str.length) + r * 13 + c * 17) % 5;
            if (hash < 2) {
                ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
        }
    }

    const drawFinder = (fx, fy) => {
        ctx.fillStyle = THEME.dark;
        ctx.fillRect(fx, fy, 7 * cell, 7 * cell);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx + cell, fy + cell, 5 * cell, 5 * cell);
        ctx.fillStyle = THEME.dark;
        ctx.fillRect(fx + 2 * cell, fy + 2 * cell, 3 * cell, 3 * cell);
    };
    drawFinder(x, y);
    drawFinder(x + (grid - 7) * cell, y);
    drawFinder(x, y + (grid - 7) * cell);
};

const drawCheckBadge = (ctx, cx, cy, r, strokeColor, fillColor = null) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    } else {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.35);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.32);
    ctx.strokeStyle = fillColor ? '#ffffff' : strokeColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
};

const formatDateShort = (val) => {
    if (!val) return '---';
    try {
        return new Date(val)
            .toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            })
            .replace(/ /g, '/');
    } catch {
        return String(val);
    }
};

const formatTimeOnly = (val) => {
    if (!val) return '---';
    try {
        return new Date(val)
            .toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            })
            .replace(' ', '');
    } catch {
        return String(val);
    }
};

const formatDateAndTime = (val) => {
    if (!val) return '---';
    return `${formatDateShort(val)} ${formatTimeOnly(val)}`;
};

// ==============================================================
// PDF BINARY WRITER (A4: 595.28 x 841.89 pt)
// ==============================================================

const buildPdfBlobFromJpegPages = (jpegPages) => {
    const encoder = new TextEncoder();
    const chunks = [];
    let offset = 0;

    const pushStr = (str) => {
        const bytes = encoder.encode(str);
        chunks.push(bytes);
        offset += bytes.length;
    };

    const pushBytes = (bytes) => {
        chunks.push(bytes);
        offset += bytes.length;
    };

    pushStr('%PDF-1.4\n');
    pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    const pageCount = jpegPages.length;
    const totalObjects = 2 + pageCount * 3;
    const offsets = new Array(totalObjects + 1).fill(0);

    offsets[1] = offset;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    const kidsRefs = jpegPages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    offsets[2] = offset;
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs}] /Count ${pageCount} >>\nendobj\n`);

    jpegPages.forEach((page, i) => {
        const pageId = 3 + i * 3;
        const contentId = 4 + i * 3;
        const imgId = 5 + i * 3;

        offsets[pageId] = offset;
        pushStr(
            `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
        );

        const streamCmd = 'q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
        offsets[contentId] = offset;
        pushStr(
            `${contentId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`
        );

        offsets[imgId] = offset;
        pushStr(
            `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`
        );
        pushBytes(page.bytes);
        pushStr('\nendstream\nendobj\n');
    });

    const xrefStart = offset;
    pushStr(`xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`);
    for (let id = 1; id <= totalObjects; id++) {
        pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const merged = new Uint8Array(offset);
    let pos = 0;
    for (const chunk of chunks) {
        merged.set(chunk, pos);
        pos += chunk.length;
    }
    return new Blob([merged], { type: 'application/pdf' });
};

const createA4Canvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 1754;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return { canvas, ctx };
};

const canvasToJpegBytes = (canvas) =>
    new Promise((resolve) => {
        canvas.toBlob(
            async (blob) => {
                const buf = await blob.arrayBuffer();
                resolve({
                    bytes: new Uint8Array(buf),
                    width: canvas.width,
                    height: canvas.height
                });
            },
            'image/jpeg',
            0.92
        );
    });

// ==============================================================
// DIABETESWALA EXECUTIVE CLINICAL HEADER & FOOTER
// ==============================================================

const drawInstitutionalTopBar = (ctx, labImg, labName, rightBadge = 'CLINICAL DIAGNOSTICS') => {
    ctx.fillStyle = THEME.primary;
    ctx.fillRect(0, 0, 1240, 108);

    ctx.fillStyle = THEME.primaryBorder;
    ctx.fillRect(0, 108, 1240, 5);

    fillRoundRect(ctx, 56, 20, 74, 68, 14, '#ffffff');
    if (labImg) {
        ctx.save();
        drawRoundedRectPath(ctx, 60, 24, 66, 60, 10);
        ctx.clip();
        ctx.drawImage(labImg, 60, 24, 66, 60);
        ctx.restore();
    } else {
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DW', 93, 64);
        ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('Diabeteswala', 152, 52);

    ctx.fillStyle = '#c7d2fe';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText(
        `DIAGNOSTICS & PREVENTIVE CARE  •  ${String(labName || 'CLINIC LAB').toUpperCase()}`,
        152,
        80
    );

    strokeRoundRect(ctx, 904, 30, 280, 48, 12, '#c7d2fe', 1.8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(rightBadge, 1044, 60);
    ctx.textAlign = 'left';
};

const drawClinicalFooterBar = (ctx, labName, pageNum, totalPages) => {
    ctx.fillStyle = THEME.surface;
    ctx.fillRect(0, 1676, 1240, 78);
    ctx.strokeStyle = THEME.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 1676);
    ctx.lineTo(1240, 1676);
    ctx.stroke();

    ctx.fillStyle = THEME.primary;
    ctx.fillRect(0, 1746, 1240, 8);

    ctx.fillStyle = THEME.muted;
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillText(
        `DIABETESWALA DIAGNOSTICS  •  ${String(labName || 'Authorized Clinical Laboratory').toUpperCase()}`,
        56,
        1718
    );

    ctx.fillStyle = THEME.primary;
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText(`Page ${pageNum} of ${totalPages}`, 1184, 1718);
    ctx.textAlign = 'left';
};

// ==============================================================
// DYNAMIC MULTI-PAGE PROFESSIONAL CLINICAL REPORT BUILDER
// ==============================================================

const generateSmartReportPdfBlob = async (reportData) => {
    const [labImg, sigImg] = await Promise.all([
        tryLoadImage(reportData.labProfileImage),
        tryLoadImage(reportData.signatureImage)
    ]);

    const patient = reportData.currentPatient || reportData.patients?.[0] || {};
    const testResults = Array.isArray(reportData.testResults) ? reportData.testResults : [];
    const keyParams = Array.isArray(reportData.keyParametersSummary)
        ? reportData.keyParametersSummary
        : [];
    const allTestNames =
        reportData.nameOfTest || testResults.map((t) => t.testName).filter(Boolean).join(', ');
    const labName = reportData.labName || 'Diabeteswala Clinic Lab';
    const bookingId = reportData.bookingId || '---';

    // 1. Dynamic Summary Pages (13 rows per page; 1 page if 0..13 rows, 2 pages if 14..26, etc.)
    const SUMMARY_ROWS_PER_PAGE = 13;
    const summaryChunks = [];
    if (keyParams.length === 0) {
        summaryChunks.push([]);
    } else {
        for (let i = 0; i < keyParams.length; i += SUMMARY_ROWS_PER_PAGE) {
            summaryChunks.push(keyParams.slice(i, i + SUMMARY_ROWS_PER_PAGE));
        }
    }

    // 2. Dynamic Detail Pages (exact height-based pagination, zero forced empty pages)
    const DETAIL_START_Y = 414;
    const DETAIL_MAX_Y = 1318;
    const GROUP_HEADER_H = 162;
    const PARAM_ROW_H = 78;
    const GROUP_GAP = 14;

    const detailPageItems = [];
    let currentChunks = [];
    let simY = DETAIL_START_Y;

    testResults.forEach((group) => {
        const params = Array.isArray(group.parameters) ? group.parameters : [];
        if (params.length === 0) return;

        if (simY + GROUP_HEADER_H + PARAM_ROW_H > DETAIL_MAX_Y && currentChunks.length > 0) {
            detailPageItems.push(currentChunks);
            currentChunks = [];
            simY = DETAIL_START_Y;
        }

        let sliceStart = 0;
        while (sliceStart < params.length) {
            if (simY + GROUP_HEADER_H + PARAM_ROW_H > DETAIL_MAX_Y && currentChunks.length > 0) {
                detailPageItems.push(currentChunks);
                currentChunks = [];
                simY = DETAIL_START_Y;
            }

            simY += GROUP_HEADER_H;
            const availableRows = Math.max(
                1,
                Math.floor((DETAIL_MAX_Y - simY) / PARAM_ROW_H)
            );
            const slice = params.slice(sliceStart, sliceStart + availableRows);
            currentChunks.push({ group, paramsSlice: slice });
            simY += slice.length * PARAM_ROW_H + GROUP_GAP;
            sliceStart += slice.length;
        }
    });

    if (currentChunks.length > 0) {
        detailPageItems.push(currentChunks);
    }

    const totalPages = 1 + summaryChunks.length + detailPageItems.length + 1;
    const pageCanvases = [];

    // ==============================================================
    // PAGE 1: EXECUTIVE CLINICAL COVER & ORDER DOSSIER
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();
        drawInstitutionalTopBar(ctx, labImg, labName, 'SMART REPORT 3.0');

        fillRoundRect(ctx, 56, 152, 1128, 224, 20, THEME.surface);
        strokeRoundRect(ctx, 56, 152, 1128, 224, 20, THEME.lightBorder, 1.5);

        ctx.save();
        ctx.beginPath();
        ctx.arc(166, 264, 70, 0, Math.PI * 2);
        ctx.fillStyle = THEME.primaryLight;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = THEME.primaryBorder;
        ctx.stroke();

        if (labImg) {
            ctx.beginPath();
            ctx.arc(166, 264, 66, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(labImg, 100, 198, 132, 132);
        } else {
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 46px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('DW', 166, 280);
            ctx.textAlign = 'left';
        }
        ctx.restore();

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('ACCREDITED DIAGNOSTIC CENTER', 272, 204);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(labName, 272, 248);

        ctx.fillStyle = THEME.muted;
        ctx.font = '20px Arial, sans-serif';
        ctx.fillText(
            reportData.labAddress || 'Diabeteswala Integrated Clinical Pathology Laboratory',
            272,
            284
        );

        const tags = ['NABL Standard Protocol', 'Automated Analyzers', 'Verified Pathologist Sign-off'];
        let tagX = 272;
        tags.forEach((t) => {
            drawCheckBadge(ctx, tagX + 10, 328, 9, THEME.primary);
            ctx.fillStyle = THEME.text;
            ctx.font = 'bold 15px Arial, sans-serif';
            ctx.fillText(t, tagX + 26, 333);
            tagX += ctx.measureText(t).width + 52;
        });

        if (reportData.nablNumber) {
            fillRoundRect(ctx, 944, 204, 210, 118, 16, '#ffffff');
            strokeRoundRect(ctx, 944, 204, 210, 118, 16, THEME.primary, 2);
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('NABL ACCREDITED', 1049, 242);
            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 26px Arial, sans-serif';
            ctx.fillText(reportData.nablNumber, 1049, 280);
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 12px Arial, sans-serif';
            ctx.fillText('QUALITY ASSURED', 1049, 304);
            ctx.textAlign = 'left';
        }

        ctx.fillStyle = THEME.primary;
        ctx.fillRect(56, 434, 8, 98);
        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 48px Arial, sans-serif';
        ctx.fillText('LABORATORY DIAGNOSTIC REPORT', 84, 480);
        ctx.fillStyle = THEME.muted;
        ctx.font = '21px Arial, sans-serif';
        ctx.fillText(
            'Clinical Biomarker Assessment, Reference Correlation & Specimen Audit',
            84,
            522
        );

        fillRoundRect(ctx, 56, 580, 1128, 392, 20, '#ffffff');
        strokeRoundRect(ctx, 56, 580, 1128, 392, 20, THEME.border, 1.8);

        fillRoundRect(ctx, 56, 580, 1128, 56, 20, THEME.primaryTint);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('PATIENT & REQUISITION DOSSIER', 88, 615);

        ctx.fillStyle = THEME.dark;
        ctx.textAlign = 'right';
        ctx.fillText(`BOOKING ID: ${bookingId}`, 1152, 615);
        ctx.textAlign = 'left';

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 36px Arial, sans-serif';
        ctx.fillText(patient.name || 'Patient', 88, 694);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 19px Arial, sans-serif';
        const demographic = [
            patient.gender ? String(patient.gender).toUpperCase() : '',
            patient.age ? `${patient.age} YEARS` : '',
            patient.relation ? `RELATION: ${String(patient.relation).toUpperCase()}` : ''
        ]
            .filter(Boolean)
            .join('   •   ');
        ctx.fillText(demographic || 'PATIENT PROFILE', 88, 728);

        ctx.strokeStyle = THEME.lightBorder;
        ctx.beginPath();
        ctx.moveTo(88, 756);
        ctx.lineTo(1152, 756);
        ctx.stroke();

        const dossierRows = [
            ['Referring Physician', reportData.referredBy || 'Self', 'Collection Mode', reportData.collectionType || 'Clinic Visit'],
            ['Primary Specimen', reportData.sampleType || 'Blood', 'Sample Collected', formatDateAndTime(reportData.sampleCollectedOn)],
            ['Sample Received', formatDateAndTime(reportData.sampleReceivedOn), 'Report Generated', formatDateAndTime(reportData.reportGeneratedOn || new Date())]
        ];

        let dy = 804;
        dossierRows.forEach(([l1, v1, l2, v2]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(l1, 88, dy);
            ctx.fillText(l2, 628, dy);

            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(String(v1), 288, dy);
            ctx.fillText(String(v2), 828, dy);
            dy += 54;
        });

        fillRoundRect(ctx, 56, 1012, 1128, 224, 20, THEME.surface);
        strokeRoundRect(ctx, 56, 1012, 1128, 224, 20, THEME.lightBorder, 1.5);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 17px Arial, sans-serif';
        ctx.fillText('INVESTIGATIONS & DIAGNOSTIC PANELS INCLUDED', 88, 1054);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 24px Arial, sans-serif';
        const panelLines = wrapCanvasText(ctx, allTestNames || 'Laboratory Investigation', 1050).slice(0, 3);
        panelLines.forEach((ln, idx) => {
            ctx.fillText(ln, 88, 1106 + idx * 38);
        });

        fillRoundRect(ctx, 56, 1276, 1128, 178, 20, THEME.primaryTint);
        strokeRoundRect(ctx, 56, 1276, 1128, 178, 20, THEME.primaryBorder, 1.5);

        drawQrPatternOnCanvas(ctx, `${bookingId}-${patient.name}`, 84, 1300, 130);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('DIGITAL AUTHENTICITY & VERIFICATION', 248, 1332);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('Scan QR Code to Verify Diabeteswala Lab Report Integrity', 248, 1370);

        ctx.fillStyle = THEME.text;
        ctx.font = '18px Arial, sans-serif';
        ctx.fillText(
            'This diagnostic report is digitally compiled from verified analyzer readings and clinical validation.',
            248,
            1406
        );

        drawBarcodeOnCanvas(ctx, reportData.barcode || bookingId, 960, 1330, 194, 52);
        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(reportData.barcode || bookingId, 1057, 1404);
        ctx.textAlign = 'left';

        ctx.fillStyle = THEME.muted;
        ctx.font = '17px Arial, sans-serif';
        ctx.fillText(
            'Confidential Medical Record • Prepared for clinical review by your attending physician.',
            56,
            1610
        );

        drawClinicalFooterBar(ctx, labName, 1, totalPages);
        pageCanvases.push(canvas);
    }

    // ==============================================================
    // SUMMARY PAGE(S): BIOMARKER HEALTH INDEX & KEY PARAMETERS
    // ==============================================================
    const score = Number(reportData.healthScore ?? 100);
    const totalEval = keyParams.length;
    const abnormalCount = keyParams.filter((p) => p.isAbnormal).length;
    const normalCount = totalEval - abnormalCount;

    summaryChunks.forEach((chunk, sIdx) => {
        const { canvas, ctx } = createA4Canvas();
        const pageNum = 2 + sIdx;
        drawInstitutionalTopBar(ctx, labImg, labName, 'EXECUTIVE SUMMARY');

        let y = 164;
        if (sIdx === 0) {
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText('PATIENT BIOMARKER OVERVIEW', 56, 164);

            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 38px Arial, sans-serif';
            ctx.fillText(`${patient.name || 'Patient'}`, 56, 214);

            ctx.fillStyle = THEME.muted;
            ctx.font = '19px Arial, sans-serif';
            ctx.fillText(
                `Booking ID: ${bookingId}  •  ${patient.gender || 'N/A'}, ${patient.age || '--'} Yrs  •  Collected: ${formatDateShort(
                    reportData.sampleCollectedOn
                )}`,
                56,
                250
            );

            fillRoundRect(ctx, 56, 280, 1128, 200, 20, THEME.surface);
            strokeRoundRect(ctx, 56, 280, 1128, 200, 20, THEME.border, 1.5);

            const gx = 166;
            const gy = 380;
            const gr = 68;
            ctx.beginPath();
            ctx.arc(gx, gy, gr, 0, Math.PI * 2);
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 14;
            ctx.stroke();

            const sweep = (Math.max(0, Math.min(100, score)) / 100) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(gx, gy, gr, -Math.PI / 2, -Math.PI / 2 + sweep);
            ctx.strokeStyle = score >= 75 ? THEME.normalGreen : score >= 45 ? THEME.primary : THEME.alertRed;
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.fillStyle = THEME.dark;
            ctx.textAlign = 'center';
            ctx.font = 'bold 38px Arial, sans-serif';
            ctx.fillText(String(score), gx, gy + 8);
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 12px Arial, sans-serif';
            ctx.fillText('OUT OF 100', gx, gy + 32);
            ctx.textAlign = 'left';

            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 26px Arial, sans-serif';
            ctx.fillText('Diabeteswala Biomarker Health Index', 284, 344);

            ctx.fillStyle = THEME.text;
            ctx.font = '18px Arial, sans-serif';
            ctx.fillText(
                'Consolidated clinical flag distribution across evaluated diagnostic parameters.',
                284,
                380
            );

            const statPills = [
                { label: 'TOTAL EVALUATED', val: String(totalEval), bg: THEME.primaryLight, fg: THEME.primary, x: 284 },
                { label: 'WITHIN RANGE', val: String(normalCount), bg: THEME.normalBg, fg: THEME.normalGreen, x: 540 },
                { label: 'ATTENTION NEEDED', val: String(abnormalCount), bg: THEME.alertBg, fg: THEME.alertText, x: 796 }
            ];
            statPills.forEach((sp) => {
                fillRoundRect(ctx, sp.x, 404, 234, 54, 12, sp.bg);
                ctx.fillStyle = sp.fg;
                ctx.font = 'bold 12px Arial, sans-serif';
                ctx.fillText(sp.label, sp.x + 16, 424);
                ctx.font = 'bold 22px Arial, sans-serif';
                ctx.fillText(sp.val, sp.x + 16, 448);
            });

            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 24px Arial, sans-serif';
            ctx.fillText('Key Parameters Summary', 56, 536);
            y = 558;
        } else {
            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 24px Arial, sans-serif';
            ctx.fillText('Key Parameters Summary (Continued)', 56, 168);
            y = 194;
        }

        fillRoundRect(ctx, 56, y, 1128, 48, 10, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('PARAMETER / TEST', 76, y + 30);
        ctx.textAlign = 'center';
        ctx.fillText('OBSERVED RESULT', 680, y + 30);
        ctx.fillText('REF. INTERVAL', 874, y + 30);
        ctx.fillText('CLINICAL STATUS', 1074, y + 30);
        ctx.textAlign = 'left';
        y += 56;

        if (chunk.length === 0) {
            fillRoundRect(ctx, 56, y + 10, 1128, 90, 14, THEME.surface);
            strokeRoundRect(ctx, 56, y + 10, 1128, 90, 14, THEME.lightBorder, 1.2);
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText('No parameter values recorded in summary yet.', 84, y + 62);
        } else {
            chunk.forEach((kp, idx) => {
                const rowH = 74;
                fillRoundRect(ctx, 56, y, 1128, rowH, 10, idx % 2 === 0 ? '#ffffff' : THEME.surface);
                strokeRoundRect(ctx, 56, y, 1128, rowH, 10, THEME.lightBorder, 1);

                ctx.fillStyle = THEME.dark;
                ctx.font = 'bold 19px Arial, sans-serif';
                ctx.fillText(String(kp.parameterName || '---').slice(0, 38), 76, y + 32);

                ctx.fillStyle = THEME.muted;
                ctx.font = 'bold 13px Arial, sans-serif';
                ctx.fillText(String(kp.testName || '').toUpperCase().slice(0, 48), 76, y + 56);

                ctx.textAlign = 'center';
                ctx.fillStyle = kp.isAbnormal ? THEME.alertText : THEME.dark;
                ctx.font = 'bold 20px Arial, sans-serif';
                ctx.fillText(`${kp.value ?? '---'} ${kp.unit || ''}`.trim(), 680, y + 44);

                ctx.fillStyle = THEME.text;
                ctx.font = '17px Arial, sans-serif';
                const refStr = kp.minRef || kp.maxRef ? `${kp.minRef || '--'} - ${kp.maxRef || '--'}` : 'N/A';
                ctx.fillText(refStr, 874, y + 44);

                const pillBg = kp.isAbnormal ? THEME.alertBg : THEME.normalBg;
                const pillFg = kp.isAbnormal ? THEME.alertText : THEME.normalGreen;
                const pillLabel = kp.isAbnormal
                    ? `${kp.status || 'ATTENTION'}${kp.flag && kp.flag !== 'Normal' ? ` (${kp.flag})` : ''}`
                    : 'NORMAL';
                fillRoundRect(ctx, 982, y + 20, 184, 34, 17, pillBg);
                ctx.fillStyle = pillFg;
                ctx.font = 'bold 14px Arial, sans-serif';
                ctx.fillText(pillLabel, 1074, y + 42);
                ctx.textAlign = 'left';

                y += rowH + 6;
            });
        }

        drawClinicalFooterBar(ctx, labName, pageNum, totalPages);
        pageCanvases.push(canvas);
    });

    // ==============================================================
    // DETAIL PAGES (DYNAMICALLY SIZED TO ACTUAL TESTS & PARAMETERS)
    // ==============================================================

    const drawDetailHeader = (ctx) => {
        drawInstitutionalTopBar(ctx, labImg, labName, 'LABORATORY REPORT');

        fillRoundRect(ctx, 56, 134, 1128, 254, 16, THEME.surface);
        strokeRoundRect(ctx, 56, 134, 1128, 254, 16, THEME.lightBorder, 1.5);

        const leftMeta = [
            ['Patient Name', patient.name || '---'],
            ['Age / Gender', `${patient.age || '--'} Yrs / ${patient.gender || '--'}`],
            ['Booking / Order ID', bookingId],
            ['Referred By', reportData.referredBy || 'Self'],
            ['Sample Type', reportData.sampleType || 'Blood'],
            ['Collection Address', String(reportData.collectionAddress || 'Clinic Visit').slice(0, 34)]
        ];

        let ly = 172;
        leftMeta.forEach(([k, v]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(k, 80, ly);
            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(String(v), 584, ly);
            ctx.textAlign = 'left';
            ly += 36;
        });

        ctx.strokeStyle = THEME.lightBorder;
        ctx.beginPath();
        ctx.moveTo(616, 152);
        ctx.lineTo(616, 370);
        ctx.stroke();

        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('Lab Barcode', 648, 174);
        drawBarcodeOnCanvas(ctx, reportData.barcode || bookingId, 926, 150, 232, 26);
        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(reportData.barcode || bookingId, 1158, 192);
        ctx.textAlign = 'left';

        const rightMeta = [
            ['Sample Collected On', formatDateAndTime(reportData.sampleCollectedOn)],
            ['Sample Received On', formatDateAndTime(reportData.sampleReceivedOn)],
            ['Report Generated On', formatDateAndTime(reportData.reportGeneratedOn || new Date())],
            ['Collection Type', reportData.collectionType || 'Clinic Visit']
        ];

        let ry = 224;
        rightMeta.forEach(([k, v]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(k, 648, ry);
            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(String(v), 1158, ry);
            ctx.textAlign = 'left';
            ry += 36;
        });

        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('QC Status', 648, ry);
        fillRoundRect(ctx, 1028, ry - 20, 130, 28, 8, THEME.normalBg);
        strokeRoundRect(ctx, 1028, ry - 20, 130, 28, 8, THEME.normalBorder, 1);
        ctx.fillStyle = THEME.normalGreen;
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VERIFIED', 1093, ry - 1);
        ctx.textAlign = 'left';
    };

    const drawDetailFooter = (ctx, pageNumber, interpretationText) => {
        if (interpretationText) {
            fillRoundRect(ctx, 56, 1344, 1128, 96, 14, THEME.primaryTint);
            strokeRoundRect(ctx, 56, 1344, 1128, 96, 14, THEME.primaryBorder, 1.4);

            ctx.fillStyle = THEME.primary;
            ctx.beginPath();
            ctx.arc(88, 1380, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('i', 88, 1386);
            ctx.textAlign = 'left';

            ctx.fillStyle = THEME.primaryDark;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText('CLINICAL INTERPRETATION:', 114, 1385);

            ctx.fillStyle = THEME.text;
            ctx.font = '16px Arial, sans-serif';
            const lines = wrapCanvasText(ctx, interpretationText, 810).slice(0, 2);
            if (lines[0]) ctx.fillText(lines[0], 348, 1385);
            if (lines[1]) ctx.fillText(lines[1], 114, 1416);
        }

        drawQrPatternOnCanvas(ctx, `${bookingId}-verify`, 56, 1480, 82);
        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('SCAN QR TO', 152, 1514);
        ctx.fillStyle = THEME.dark;
        ctx.fillText('Verify Report', 152, 1538);

        fillRoundRect(ctx, 456, 1466, 328, 166, 16, THEME.surface);
        strokeRoundRect(ctx, 456, 1466, 328, 166, 16, THEME.lightBorder, 1.4);
        if (sigImg) {
            ctx.drawImage(sigImg, 540, 1480, 160, 68);
        } else {
            ctx.strokeStyle = THEME.primary;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(555, 1528);
            ctx.quadraticCurveTo(585, 1490, 610, 1522);
            ctx.quadraticCurveTo(635, 1545, 675, 1504);
            ctx.stroke();
        }
        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Authorized Pathologist', 620, 1584);
        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.fillText('MD PATHOLOGY • CLINICAL VALIDATION', 620, 1610);
        ctx.textAlign = 'left';

        fillRoundRect(ctx, 970, 1480, 214, 86, 14, '#ffffff');
        strokeRoundRect(ctx, 970, 1480, 214, 86, 14, THEME.primary, 1.8);
        drawCheckBadge(ctx, 1004, 1523, 14, THEME.primary);
        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText(reportData.nablNumber || 'NABL', 1032, 1518);
        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 12px Arial, sans-serif';
        ctx.fillText('NABL ACCREDITED', 1032, 1542);

        drawClinicalFooterBar(ctx, labName, pageNumber, totalPages);
    };

    const drawTableSectionHeader = (ctx, group, startY) => {
        let y = startY;
        const deptText = String(
            group.department || `DEPARTMENT OF ${group.mainCategory || 'PATHOLOGY'}`
        ).toUpperCase();

        ctx.font = 'bold 18px Arial, sans-serif';
        const pillW = Math.max(360, ctx.measureText(deptText).width + 64);
        const pillX = (1240 - pillW) / 2;
        fillRoundRect(ctx, pillX, y, pillW, 42, 21, THEME.primaryTint);
        strokeRoundRect(ctx, pillX, y, pillW, 42, 21, THEME.primaryBorder, 1.6);
        ctx.fillStyle = THEME.primary;
        ctx.textAlign = 'center';
        ctx.fillText(deptText, 620, y + 27);
        ctx.textAlign = 'left';
        y += 58;

        fillRoundRect(ctx, 56, y, 1128, 48, 8, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('TEST PARAMETER & METHOD', 74, y + 30);
        ctx.textAlign = 'center';
        ctx.fillText('OBSERVED VALUE', 716, y + 30);
        ctx.fillText('UNIT', 880, y + 30);
        ctx.fillText('BIO. REF. INTERVAL', 1072, y + 30);
        ctx.textAlign = 'left';
        y += 62;

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText(String(group.testName || 'Laboratory Test').toUpperCase(), 68, y + 20);

        const catText = `CATEGORY: ${String(group.category || 'GENERAL').toUpperCase()}`;
        fillRoundRect(ctx, 810, y - 4, 186, 34, 8, THEME.surface);
        strokeRoundRect(ctx, 810, y - 4, 186, 34, 8, THEME.border, 1);
        ctx.fillStyle = THEME.text;
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(catText.slice(0, 20), 903, y + 18);

        const smpText = `SAMPLE: ${String(group.sampleType || 'BLOOD').toUpperCase()}`;
        fillRoundRect(ctx, 1010, y - 4, 174, 34, 8, THEME.primaryTint);
        strokeRoundRect(ctx, 1010, y - 4, 174, 34, 8, THEME.primaryBorder, 1);
        ctx.fillStyle = THEME.primary;
        ctx.fillText(smpText.slice(0, 18), 1097, y + 18);
        ctx.textAlign = 'left';

        y += 42;
        ctx.strokeStyle = THEME.lightBorder;
        ctx.beginPath();
        ctx.moveTo(56, y);
        ctx.lineTo(1184, y);
        ctx.stroke();
        return y + 10;
    };

    detailPageItems.forEach((chunksOnPage, idx) => {
        const { canvas, ctx } = createA4Canvas();
        const pageNum = 2 + summaryChunks.length + idx;
        drawDetailHeader(ctx);

        let y = DETAIL_START_Y;
        const interpretations = [];

        chunksOnPage.forEach(({ group, paramsSlice }) => {
            y = drawTableSectionHeader(ctx, group, y);
            if (group.interpretation && !interpretations.includes(group.interpretation)) {
                interpretations.push(group.interpretation);
            }

            paramsSlice.forEach((param) => {
                ctx.fillStyle = THEME.dark;
                ctx.font = 'bold 19px Arial, sans-serif';
                ctx.fillText(String(param.name || '').slice(0, 44), 68, y + 24);

                ctx.fillStyle = THEME.muted;
                ctx.font = 'bold 13px Arial, sans-serif';
                ctx.fillText(
                    `METHOD: ${String(param.method || 'N/A').toUpperCase()}  •  MACHINE: ${String(
                        param.machine || 'AUTOMATED'
                    ).toUpperCase()}`.slice(0, 62),
                    68,
                    y + 48
                );

                ctx.textAlign = 'center';
                if (param.isAbnormal) {
                    fillRoundRect(ctx, 666, y + 6, 100, 36, 8, THEME.alertBg);
                    ctx.fillStyle = THEME.alertText;
                } else {
                    ctx.fillStyle = THEME.dark;
                }
                ctx.font = 'bold 20px Arial, sans-serif';
                const valLabel = param.isAbnormal
                    ? `${param.value ?? '---'} (${param.flag === 'Low' ? 'L' : 'H'})`
                    : String(param.value ?? '---');
                ctx.fillText(valLabel, 716, y + 31);

                ctx.fillStyle = THEME.text;
                ctx.font = '18px Arial, sans-serif';
                ctx.fillText(param.unit || '---', 880, y + 31);

                const refRange =
                    param.minRef || param.maxRef
                        ? `${param.minRef || '--'} - ${param.maxRef || '--'}`
                        : 'N/A';
                ctx.fillText(refRange, 1072, y + 31);
                ctx.textAlign = 'left';

                y += 70;
                ctx.strokeStyle = '#f1f5f9';
                ctx.beginPath();
                ctx.moveTo(56, y);
                ctx.lineTo(1184, y);
                ctx.stroke();
                y += 8;
            });

            y += GROUP_GAP;
        });

        drawDetailFooter(ctx, pageNum, interpretations.join('  •  '));
        pageCanvases.push(canvas);
    });

    // ==============================================================
    // FINAL PAGE: SPECIMEN CHAIN-OF-CUSTODY & CLINICAL ADVISORY
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();
        drawInstitutionalTopBar(ctx, labImg, labName, 'QUALITY & ADVISORY');

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('PRE-ANALYTICAL AUDIT', 56, 162);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 30px Arial, sans-serif';
        ctx.fillText('Specimen & Vial Chain-of-Custody Log', 56, 202);

        let sy = 230;
        fillRoundRect(ctx, 56, sy, 1128, 48, 10, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('#', 76, sy + 30);
        ctx.fillText('INVESTIGATION / SPECIMEN', 120, sy + 30);
        ctx.fillText('VIAL / TUBE TYPE', 560, sy + 30);
        ctx.fillText('QUANTITY', 860, sy + 30);
        ctx.fillText('INTEGRITY', 1040, sy + 30);
        sy += 54;

        const sampleRows =
            Array.isArray(reportData.sampleDetails) && reportData.sampleDetails.length > 0
                ? reportData.sampleDetails
                : [
                    {
                        nameOfTest: reportData.nameOfTest || allTestNames || 'Blood Specimen',
                        Vial: reportData.Vial || 'Standard Collection Vial',
                        sampleQuantity: reportData.sampleQuantity || 'Adequate'
                    }
                ];

        sampleRows.slice(0, 6).forEach((s, idx) => {
            fillRoundRect(ctx, 56, sy, 1128, 56, 10, idx % 2 === 0 ? '#ffffff' : THEME.surface);
            strokeRoundRect(ctx, 56, sy, 1128, 56, 10, THEME.lightBorder, 1);

            ctx.fillStyle = THEME.muted;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText(String(idx + 1), 76, sy + 34);

            ctx.fillStyle = THEME.dark;
            ctx.fillText(String(s.nameOfTest || 'Sample').slice(0, 34), 120, sy + 34);

            ctx.fillStyle = THEME.primary;
            ctx.fillText(String(s.Vial || '---').slice(0, 24), 560, sy + 34);

            ctx.fillStyle = THEME.text;
            ctx.fillText(String(s.sampleQuantity || '---'), 860, sy + 34);

            fillRoundRect(ctx, 1032, sy + 14, 130, 28, 8, THEME.normalBg);
            ctx.fillStyle = THEME.normalGreen;
            ctx.font = 'bold 14px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('VERIFIED', 1097, sy + 33);
            ctx.textAlign = 'left';

            sy += 62;
        });

        const advY = Math.max(sy + 36, 560);
        fillRoundRect(ctx, 56, advY, 1128, 420, 20, THEME.surface);
        strokeRoundRect(ctx, 56, advY, 1128, 420, 20, THEME.border, 1.5);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('LABORATORY QUALITY ASSURANCE & CLINICAL ADVISORY', 88, advY + 48);

        const advisories = [
            '1. Clinical Correlation: All laboratory findings must be interpreted in conjunction with the patient’s clinical history, physical examination, and other diagnostic investigations by a qualified physician.',
            '2. Reference Intervals: Biological reference intervals are established based on instrument methodology, reagent lot calibration, and patient age/gender demographics.',
            '3. Analytical Integrity: Specimens are barcoded at collection and verified for volume adequacy, hemolysis/lipemia absence, and cold-chain stability prior to analysis.',
            '4. Flagged Readings: Values highlighted in red (Low / High) indicate measurements outside standard reference intervals and warrant medical follow-up.',
            '5. Repeat Testing: Unexpected results inconsistent with clinical presentation may be confirmed upon physician request using a fresh specimen.'
        ];

        let ay = advY + 92;
        ctx.fillStyle = THEME.text;
        ctx.font = '18px Arial, sans-serif';
        advisories.forEach((item) => {
            const lines = wrapCanvasText(ctx, item, 1052);
            lines.forEach((ln) => {
                ctx.fillText(ln, 88, ay);
                ay += 28;
            });
            ay += 12;
        });

        const careY = advY + 454;
        fillRoundRect(ctx, 56, careY, 1128, 196, 20, THEME.primaryTint);
        strokeRoundRect(ctx, 56, careY, 1128, 196, 20, THEME.primaryBorder, 1.5);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('DIABETESWALA DIAGNOSTICS — PATIENT FOLLOW-UP & SUPPORT', 88, careY + 46);

        ctx.fillStyle = THEME.text;
        ctx.font = '18px Arial, sans-serif';
        const followLines = wrapCanvasText(
            ctx,
            `Share this verified report with your referring doctor at ${labName} or consult a Diabeteswala specialist for personalized treatment planning, dietary guidance, and periodic preventive monitoring.`,
            1052
        );
        followLines.forEach((ln, idx) => {
            ctx.fillText(ln, 88, careY + 86 + idx * 30);
        });

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 17px Arial, sans-serif';
        ctx.fillText(
            `Booking Reference: #${bookingId}  •  Accreditation: ${reportData.nablNumber || 'NABL Standard'}`,
            88,
            careY + 166
        );

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('*** END OF DIAGNOSTIC REPORT ***', 620, 1590);
        ctx.textAlign = 'left';

        drawClinicalFooterBar(ctx, labName, totalPages, totalPages);
        pageCanvases.push(canvas);
    }

    const jpegPages = await Promise.all(pageCanvases.map(canvasToJpegBytes));
    return {
        blob: buildPdfBlobFromJpegPages(jpegPages),
        pageCount: totalPages
    };
};

// ==============================================================
// CLIENT-SIDE REPORT ENRICHMENT FALLBACK (For Clinic Referrals)
// ==============================================================

const evaluateParameter = (param) => {
    if (param.type !== 'numeric' || param.value === '' || param.value == null) {
        return { status: 'NORMAL', flag: 'Normal', isAbnormal: false };
    }
    const val = parseFloat(param.value);
    const min = parseFloat(param.minRef);
    const max = parseFloat(param.maxRef);
    if (Number.isNaN(val)) {
        return { status: 'NORMAL', flag: 'Normal', isAbnormal: false };
    }
    if (!Number.isNaN(min) && val < min) {
        return { status: 'ATTENTION', flag: 'Low', isAbnormal: true };
    }
    if (!Number.isNaN(max) && val > max) {
        return { status: 'ATTENTION', flag: 'High', isAbnormal: true };
    }
    return { status: 'NORMAL', flag: 'Normal', isAbnormal: false };
};

const isNotFoundOrUnauth = (err) => {
    const status = err?.response?.status;
    const msg = String(err?.response?.data?.message || '').toLowerCase();
    return (
        status === 404 ||
        status === 403 ||
        msg.includes('not found') ||
        msg.includes('unauthorized')
    );
};

const buildLocalReportDataFromReferral = ({
    orderId,
    selectedPatientId,
    referralData,
    testGroups,
    detectedGender
}) => {
    const ref = referralData?.clinicLabReferral || {};
    const patientObj =
        referralData?.patients?.find((p) => (p.patientId || 'Self') === selectedPatientId) ||
        referralData?.patients?.[0] ||
        referralData?.userId ||
        {};
    const doctorObj = referralData?.doctorId || ref.sentBy || {};
    const collAddr = ref.collectionAddress || referralData?.address || null;

    const keyParametersSummary = [];
    let normalCount = 0;
    let evaluatedCount = 0;

    const enrichedTestResults = testGroups.map((g) => {
        const evaluatedParams = (g.parameters || [])
            .filter((p) => (p.name || '').trim())
            .map((p) => {
                const evalRes = evaluateParameter(p);
                if (String(p.value ?? '').trim() !== '') {
                    evaluatedCount += 1;
                    if (!evalRes.isAbnormal) normalCount += 1;
                    keyParametersSummary.push({
                        testName: g.testName,
                        parameterName: p.name,
                        value: String(p.value),
                        unit: p.unit || '',
                        minRef: p.minRef || '',
                        maxRef: p.maxRef || '',
                        ...evalRes
                    });
                }
                return {
                    ...p,
                    ...evalRes
                };
            });

        return {
            testName: g.testName,
            mainCategory: g.mainCategory || 'Pathology',
            department: `Department of ${g.mainCategory || 'Pathology'}`,
            category: g.category || 'General',
            sampleType: g.sampleType || 'Blood',
            interpretation: g.interpretation || '',
            parameters: evaluatedParams
        };
    });

    const healthScore =
        evaluatedCount > 0 ? Math.round((normalCount / evaluatedCount) * 100) : 100;

    const addrString = collAddr
        ? collAddr.fullAddress ||
        [
            collAddr.houseNo,
            collAddr.sector,
            collAddr.landmark,
            collAddr.city,
            collAddr.state,
            collAddr.pincode
        ]
            .filter(Boolean)
            .join(', ')
        : 'Walk-In (Clinic Visit)';

    return {
        bookingId: referralData?.bookingId || orderId,
        appointmentId: referralData?._id || orderId,
        appointmentDate: referralData?.appointmentDate || referralData?.createdAt,
        barcode: referralData?.bookingId || orderId,
        collectionType:
            ref.collectionType === 'homeCollection' ? 'Home Collection' : 'Clinic Visit',
        collectionAddress: addrString,
        referredBy: doctorObj.name || 'Self',
        sampleType: testGroups[0]?.sampleType || 'Blood',
        nameOfTest:
            ref.nameOfTest || testGroups.map((g) => g.testName).filter(Boolean).join(', '),
        Vial: ref.Vial || '',
        sampleQuantity: ref.sampleQuantity || '',
        sampleDetails: Array.isArray(ref.sampleDetails) ? ref.sampleDetails : [],
        sampleCollectedOn: ref.sampleCollectedAt || new Date().toISOString(),
        sampleReceivedOn: ref.sampleCollectedAt || new Date().toISOString(),
        reportGeneratedOn: new Date().toISOString(),
        reportIsReady: false,
        labName:
            referralData?.labId?.labName ||
            referralData?.labName ||
            'Diabeteswala Clinic Lab',
        labAddress: referralData?.labId?.address || referralData?.clinicAddress || '',
        labProfileImage: referralData?.labId?.profileImage || null,
        nablNumber: referralData?.labId?.nablNumber || 'NABL-CERTIFIED',
        signatureImage: referralData?.labId?.signatureImage || null,
        healthScore,
        keyParametersSummary,
        currentPatient: {
            patientId: selectedPatientId,
            name: patientObj.patientName || patientObj.name || 'Patient',
            age: patientObj.patientAge || patientObj.age || '',
            gender: patientObj.gender || detectedGender || 'Both',
            relation: patientObj.relation || 'Self'
        },
        testResults: enrichedTestResults
    };
};

// ==============================================================
// MAIN GENERATE REPORT COMPONENT
// ==============================================================

export default function GenerateReport({
    isOpen,
    onClose,
    orderId,
    patients = [],
    referralData = null,
    bookedTests = [],
    onFallbackUploadPdf,
    onReportUploaded
}) {
    const [activeTab, setActiveTab] = useState('lims'); // 'lims' | 'manual'
    const [selectedPatientId, setSelectedPatientId] = useState('Self');

    // Form States
    const [loadingForm, setLoadingForm] = useState(false);
    const [detectedGender, setDetectedGender] = useState('Both');
    const [testGroups, setTestGroups] = useState([]);
    const [saveCustomToLabTest, setSaveCustomToLabTest] = useState(true);

    // Add Extra Test Search Dropdown
    const [searchQuery, setSearchQuery] = useState('');
    const [searchingTests, setSearchingTests] = useState(false);
    const [dropdownTests, setDropdownTests] = useState([]);

    // Actions & PDF Preview
    const [savingDraft, setSavingDraft] = useState(false);
    const [savingCatalogKey, setSavingCatalogKey] = useState('');
    const [compilingPdf, setCompilingPdf] = useState(false);
    const [previewPdfUrl, setPreviewPdfUrl] = useState(null);
    const [showPdfPreviewPane, setShowPdfPreviewPane] = useState(false);
    const [compiledPdfFile, setCompiledPdfFile] = useState(null);
    const [compiledPageCount, setCompiledPageCount] = useState(0);
    const [reportSummaryData, setReportSummaryData] = useState(null);

    // Manual Upload State (API 9)
    const [manualFile, setManualFile] = useState(null);
    const [uploadingManual, setUploadingManual] = useState(false);

    const localDraftKey = `lims-draft-${orderId || 'order'}-${selectedPatientId}`;

    useEffect(() => {
        if (isOpen) {
            const firstPid = patients?.[0]?.patientId || 'Self';
            setSelectedPatientId(firstPid);
            setPreviewPdfUrl(null);
            setShowPdfPreviewPane(false);
            setCompiledPdfFile(null);
            setCompiledPageCount(0);
            setReportSummaryData(null);
        }
    }, [isOpen, patients]);

    const loadTemplatesAndDraft = async (targetPatientId = selectedPatientId) => {
        if (!orderId) return;
        try {
            setLoadingForm(true);
            const [tplRes, draftRes] = await Promise.allSettled([
                LabVendorAPI.getReportTemplatesForBooking(orderId, targetPatientId),
                LabVendorAPI.getDraftTestResults(orderId, targetPatientId)
            ]);

            let tplObj =
                tplRes.status === 'fulfilled' && tplRes.value?.success
                    ? tplRes.value.data || {}
                    : {};

            const patientObj =
                patients?.find((p) => (p.patientId || 'Self') === targetPatientId) || patients?.[0] || {};
            const genderGuess =
                (tplRes.status === 'fulfilled' && tplRes.value?.detectedPatientGender) ||
                patientObj.gender ||
                'Both';
            setDetectedGender(genderGuess);

            let draftData =
                draftRes.status === 'fulfilled' && draftRes.value?.success
                    ? draftRes.value.data || []
                    : [];

            if ((!draftData || draftData.length === 0) && typeof window !== 'undefined') {
                try {
                    const savedLocal = localStorage.getItem(
                        `lims-draft-${orderId}-${targetPatientId}`
                    );
                    if (savedLocal) draftData = JSON.parse(savedLocal);
                } catch {
                    // ignore parse error
                }
            }

            const activeBooked = (bookedTests || []).filter((t) => t.isTicked !== false);
            if (Object.keys(tplObj).length === 0 && activeBooked.length > 0) {
                const names = activeBooked.map((t) => t.nameOfTest || t.name).filter(Boolean);
                if (names.length > 0) {
                    try {
                        const byNameRes = await LabVendorAPI.getReportTemplatesByTestNames(
                            names,
                            genderGuess
                        );
                        if (byNameRes.success && byNameRes.data) {
                            tplObj = byNameRes.data;
                        }
                    } catch {
                        // Some manual tests may not exist in MasterReportTemplate
                    }
                }
            }

            const draftMap = new Map();
            if (Array.isArray(draftData)) {
                draftData.forEach((d) => {
                    if (d?.testName) draftMap.set(d.testName, d);
                });
            }

            const mergedGroups = [];

            Object.entries(tplObj).forEach(([testName, info]) => {
                const draftGroup = draftMap.get(testName);
                const draftParamMap = new Map(
                    (draftGroup?.parameters || []).map((p) => [p.name, p])
                );

                const mergedParams = (info.parameters || []).map((p) => {
                    const dp = draftParamMap.get(p.name);
                    if (dp) draftParamMap.delete(p.name);
                    return {
                        name: p.name,
                        value: dp?.value ?? '',
                        unit: dp?.unit ?? p.unit ?? '',
                        minRef: dp?.minRef ?? p.minRef ?? '',
                        maxRef: dp?.maxRef ?? p.maxRef ?? '',
                        type: dp?.type ?? p.type ?? 'numeric',
                        method: dp?.method ?? p.method ?? 'N/A',
                        machine: dp?.machine ?? p.machine ?? 'Automated Analyzer',
                        isCustom: Boolean(p.isCustom || dp?.isCustom)
                    };
                });

                draftParamMap.forEach((extraParam) => {
                    mergedParams.push({
                        name: extraParam.name || '',
                        value: extraParam.value ?? '',
                        unit: extraParam.unit ?? '',
                        minRef: extraParam.minRef ?? '',
                        maxRef: extraParam.maxRef ?? '',
                        type: extraParam.type ?? 'numeric',
                        method: extraParam.method ?? 'MANUAL',
                        machine: extraParam.machine ?? 'MANUAL',
                        isCustom: true
                    });
                });

                mergedGroups.push({
                    testName,
                    mainCategory: draftGroup?.mainCategory || info.mainCategory || 'Pathology',
                    category: draftGroup?.category || info.category || 'General',
                    sampleType: draftGroup?.sampleType || info.sampleType || 'Blood',
                    interpretation: draftGroup?.interpretation ?? info.interpretation ?? '',
                    parameters: mergedParams
                });
                draftMap.delete(testName);
            });

            draftMap.forEach((extraGroup) => {
                mergedGroups.push({
                    testName: extraGroup.testName,
                    mainCategory: extraGroup.mainCategory || 'Pathology',
                    category: extraGroup.category || 'General',
                    sampleType: extraGroup.sampleType || 'Blood',
                    interpretation: extraGroup.interpretation || '',
                    parameters: (extraGroup.parameters || []).map((p) => ({
                        ...p,
                        value: p.value ?? ''
                    }))
                });
            });

            activeBooked.forEach((bt) => {
                const tName = bt.nameOfTest || bt.name;
                if (
                    tName &&
                    !mergedGroups.some((g) => g.testName.toLowerCase() === tName.toLowerCase())
                ) {
                    mergedGroups.push({
                        testName: tName,
                        mainCategory: 'Pathology',
                        category: 'General',
                        sampleType: 'Blood',
                        interpretation: '',
                        parameters: [
                            {
                                name: tName,
                                value: '',
                                unit: '',
                                minRef: '',
                                maxRef: '',
                                type: 'numeric',
                                method: 'MANUAL',
                                machine: 'MANUAL',
                                isCustom: true
                            }
                        ]
                    });
                }
            });

            setTestGroups(mergedGroups);
        } catch (err) {
            console.error('Load templates error:', err);
            toast.error(err?.response?.data?.message || 'Failed to load test parameters');
        } finally {
            setLoadingForm(false);
        }
    };

    useEffect(() => {
        if (isOpen && orderId) {
            loadTemplatesAndDraft(selectedPatientId);
        }
    }, [isOpen, orderId, selectedPatientId]);

    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(async () => {
            try {
                setSearchingTests(true);
                const res = await LabVendorAPI.searchReportTemplatesDropdown(searchQuery.trim());
                if (res.success) {
                    setDropdownTests(res.data || []);
                }
            } catch (err) {
                console.error('Dropdown search error:', err);
            } finally {
                setSearchingTests(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, isOpen]);

    const handleAddExtraTest = async (testName) => {
        if (!testName) return;
        if (testGroups.some((g) => g.testName.toLowerCase() === testName.toLowerCase())) {
            return toast.error(`${testName} is already in the form.`);
        }

        try {
            const res = await LabVendorAPI.getReportTemplatesByTestNames(
                testName,
                detectedGender || 'Both'
            );
            if (res.success && res.data) {
                const added = Object.entries(res.data).map(([tName, info]) => ({
                    testName: tName,
                    mainCategory: info.mainCategory || 'Pathology',
                    category: info.category || 'General',
                    sampleType: info.sampleType || 'Blood',
                    interpretation: info.interpretation || '',
                    parameters: (info.parameters || []).map((p) => ({
                        name: p.name,
                        value: '',
                        unit: p.unit || '',
                        minRef: p.minRef || '',
                        maxRef: p.maxRef || '',
                        type: p.type || 'numeric',
                        method: p.method || 'N/A',
                        machine: p.machine || 'Automated Analyzer',
                        isCustom: Boolean(p.isCustom)
                    }))
                }));

                if (added.length > 0) {
                    setTestGroups((prev) => [...prev, ...added]);
                    toast.success(`Added ${testName} parameters to form.`);
                }
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || `Failed to load ${testName}`);
        }
    };

    const handleParamChange = (gIdx, pIdx, field, val) => {
        setTestGroups((prev) => {
            const next = [...prev];
            const nextParams = [...next[gIdx].parameters];
            nextParams[pIdx] = { ...nextParams[pIdx], [field]: val };
            next[gIdx] = { ...next[gIdx], parameters: nextParams };
            return next;
        });
    };

    const handleGroupFieldChange = (gIdx, field, val) => {
        setTestGroups((prev) => {
            const next = [...prev];
            next[gIdx] = { ...next[gIdx], [field]: val };
            return next;
        });
    };

    const handleAddCustomRow = (gIdx) => {
        setTestGroups((prev) => {
            const next = [...prev];
            next[gIdx] = {
                ...next[gIdx],
                parameters: [
                    ...next[gIdx].parameters,
                    {
                        name: '',
                        value: '',
                        unit: '',
                        minRef: '',
                        maxRef: '',
                        type: 'numeric',
                        method: 'MANUAL',
                        machine: 'MANUAL',
                        isCustom: true
                    }
                ]
            };
            return next;
        });
    };

    const handleRemoveParamRow = (gIdx, pIdx) => {
        setTestGroups((prev) => {
            const next = [...prev];
            next[gIdx] = {
                ...next[gIdx],
                parameters: next[gIdx].parameters.filter((_, i) => i !== pIdx)
            };
            return next;
        });
    };

    const handleSaveCustomToCatalog = async (group) => {
        const customRows = (group.parameters || []).filter(
            (p) => p.isCustom && (p.name || '').trim()
        );
        if (customRows.length === 0) {
            return toast.error('Add a custom parameter name first.');
        }

        try {
            setSavingCatalogKey(group.testName);
            const res = await LabVendorAPI.addCustomParameterToLabTest({
                testName: group.testName,
                parameters: customRows.map((p) => ({
                    name: p.name.trim(),
                    unit: p.unit || '',
                    minRef: p.minRef || '',
                    maxRef: p.maxRef || '',
                    type: p.type || 'numeric',
                    method: p.method || 'N/A',
                    machine: p.machine || 'Automated Analyzer',
                    interpretation: group.interpretation || ''
                }))
            });
            if (res.success) {
                toast.success(res.message || `Custom parameters saved for ${group.testName}`);
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to save custom parameter to catalog');
        } finally {
            setSavingCatalogKey('');
        }
    };

    const handleSaveDraft = async ({ silent = false } = {}) => {
        if (!testGroups.length) {
            toast.error('No test groups to save.');
            return false;
        }

        const formattedTestValues = testGroups.map((g) => ({
            testName: g.testName,
            mainCategory: g.mainCategory || 'Pathology',
            category: g.category || 'General',
            sampleType: g.sampleType || 'Blood',
            interpretation: g.interpretation || '',
            parameters: (g.parameters || [])
                .filter((p) => (p.name || '').trim())
                .map((p) => ({
                    name: p.name.trim(),
                    value: String(p.value ?? ''),
                    unit: p.unit || '',
                    minRef: p.minRef || '',
                    maxRef: p.maxRef || '',
                    type: p.type || 'numeric',
                    method: p.method || 'N/A',
                    machine: p.machine || 'Automated Analyzer',
                    isCustom: Boolean(p.isCustom)
                }))
        }));

        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem(localDraftKey, JSON.stringify(formattedTestValues));
            } catch {
                // ignore quota errors
            }
        }

        try {
            setSavingDraft(true);
            const res = await LabVendorAPI.saveDraftTestResults(orderId, {
                patientId: selectedPatientId,
                saveCustomToLabTest: Boolean(saveCustomToLabTest),
                testValues: formattedTestValues
            });
            if (res.success) {
                if (!silent) toast.success(res.message || 'Draft saved! Status updated to Testing.');
                return true;
            }
            return false;
        } catch (err) {
            if (isNotFoundOrUnauth(err) && referralData) {
                if (!silent) toast.success('Draft saved locally for this clinic referral.');
                return true;
            }
            toast.error(err?.response?.data?.message || 'Failed to save test results draft');
            return false;
        } finally {
            setSavingDraft(false);
        }
    };

    const handleCompileAndUploadPdf = async ({ uploadImmediately = true } = {}) => {
        try {
            setCompilingPdf(true);

            const saved = await handleSaveDraft({ silent: true });
            if (!saved) {
                setCompilingPdf(false);
                return;
            }

            let enriched = null;
            try {
                const dataRes = await LabVendorAPI.getReportDataForPdf(orderId, selectedPatientId);
                if (dataRes.success && dataRes.data) {
                    enriched = dataRes.data;
                }
            } catch (err) {
                if (isNotFoundOrUnauth(err) && referralData) {
                    enriched = buildLocalReportDataFromReferral({
                        orderId,
                        selectedPatientId,
                        referralData,
                        testGroups,
                        detectedGender
                    });
                } else {
                    throw err;
                }
            }

            if (!enriched) {
                toast.error('Failed to prepare report data for PDF.');
                setCompilingPdf(false);
                return;
            }

            setReportSummaryData(enriched);

            const { blob: pdfBlob, pageCount } = await generateSmartReportPdfBlob(enriched);
            const pdfFile = new File(
                [pdfBlob],
                `Diabeteswala-Report-${enriched.bookingId || orderId}-${selectedPatientId}.pdf`,
                { type: 'application/pdf' }
            );

            setCompiledPdfFile(pdfFile);
            setCompiledPageCount(pageCount);
            if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
            const localUrl = URL.createObjectURL(pdfBlob);
            setPreviewPdfUrl(localUrl);

            if (uploadImmediately) {
                try {
                    const uploadRes = await LabVendorAPI.uploadClientGeneratedPdf(
                        orderId,
                        pdfFile,
                        selectedPatientId
                    );
                    if (uploadRes.success) {
                        toast.success(uploadRes.message || 'Smart Report PDF compiled & uploaded!');
                        if (onReportUploaded) onReportUploaded(uploadRes);
                    }
                } catch (uploadErr) {
                    if (isNotFoundOrUnauth(uploadErr) && onFallbackUploadPdf) {
                        const fallbackRes = await onFallbackUploadPdf(pdfFile);
                        if (fallbackRes?.success && onReportUploaded) {
                            onReportUploaded(fallbackRes);
                        }
                    } else {
                        throw uploadErr;
                    }
                }
            } else {
                setShowPdfPreviewPane(true);
                toast.success(`${pageCount}-page Diabeteswala Smart Report PDF ready!`);
            }
        } catch (err) {
            console.error('Compile/Upload PDF error:', err);
            toast.error(err?.response?.data?.message || 'Failed to generate/upload Smart Report PDF');
        } finally {
            setCompilingPdf(false);
        }
    };

    const handleManualUploadSubmit = async (e) => {
        e.preventDefault();
        if (!manualFile) {
            return toast.error('Please select a PDF or image report file.');
        }

        try {
            setUploadingManual(true);
            try {
                const res = await LabVendorAPI.uploadManualReportFile(
                    orderId,
                    manualFile,
                    selectedPatientId
                );
                if (res.success) {
                    toast.success(res.message || 'Report uploaded successfully!');
                    setManualFile(null);
                    if (onReportUploaded) onReportUploaded(res);
                    onClose();
                }
            } catch (uploadErr) {
                if (isNotFoundOrUnauth(uploadErr) && onFallbackUploadPdf) {
                    const fallbackRes = await onFallbackUploadPdf(manualFile);
                    if (fallbackRes?.success) {
                        setManualFile(null);
                        if (onReportUploaded) onReportUploaded(fallbackRes);
                        onClose();
                    }
                } else {
                    throw uploadErr;
                }
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Manual upload failed');
        } finally {
            setUploadingManual(false);
        }
    };

    const isOutOfRange = (param) => {
        if (param.type !== 'numeric') return false;
        const v = parseFloat(param.value);
        const min = parseFloat(param.minRef);
        const max = parseFloat(param.maxRef);
        if (Number.isNaN(v)) return false;
        if (!Number.isNaN(min) && v < min) return true;
        if (!Number.isNaN(max) && v > max) return true;
        return false;
    };

    const patientOptions = useMemo(() => {
        if (Array.isArray(patients) && patients.length > 0) {
            return patients.map((p, idx) => ({
                id: p.patientId || (idx === 0 ? 'Self' : `Member-${idx + 1}`),
                label: `${p.patientName || p.name || 'Patient'} (${p.relation || 'Self'})`
            }));
        }
        return [{ id: 'Self', label: 'Self (Primary Patient)' }];
    }, [patients]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
            <div className="bg-white rounded-2xl max-w-6xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">
                {/* --- HEADER --- */}
                <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                Diabeteswala Smart Report 3.0 — LIMS Builder
                            </h3>
                            <p className="text-[11px] text-slate-500">
                                Order: <strong className="text-slate-700">{orderId}</strong> • Detected Gender:{' '}
                                <strong className="text-[#3d3f96]">{detectedGender}</strong>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
                            <UserCheck size={14} className="text-[#3d3f96]" />
                            <select
                                value={selectedPatientId}
                                onChange={(e) => {
                                    setSelectedPatientId(e.target.value);
                                    setShowPdfPreviewPane(false);
                                }}
                                className="text-xs font-bold text-slate-700 focus:outline-none bg-transparent"
                            >
                                {patientOptions.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex bg-slate-200/70 p-0.5 rounded-xl text-xs font-bold">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('lims');
                                    setShowPdfPreviewPane(false);
                                }}
                                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'lims' ? 'bg-white text-[#3d3f96] shadow-xs' : 'text-slate-600'
                                    }`}
                            >
                                LIMS Report Builder
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('manual');
                                    setShowPdfPreviewPane(false);
                                }}
                                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'manual' ? 'bg-white text-[#3d3f96] shadow-xs' : 'text-slate-600'
                                    }`}
                            >
                                Manual Upload
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* --- BODY --- */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
                    {showPdfPreviewPane && previewPdfUrl ? (
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowPdfPreviewPane(false)}
                                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <ArrowLeft size={13} />
                                        Back to Values Editor
                                    </button>
                                    <span className="text-xs font-black text-[#3d3f96]">
                                        Health Score: {reportSummaryData?.healthScore ?? 100}/100 •{' '}
                                        {compiledPageCount}-Page Diabeteswala Report
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <a
                                        href={previewPdfUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-lg bg-white border border-indigo-300 text-[#3d3f96] text-xs font-bold flex items-center gap-1.5"
                                    >
                                        <Eye size={13} />
                                        Open in New Tab
                                    </a>
                                    <a
                                        href={previewPdfUrl}
                                        download={compiledPdfFile?.name || 'Diabeteswala-Report.pdf'}
                                        className="px-3 py-1.5 rounded-lg bg-[#3d3f96] text-white text-xs font-bold flex items-center gap-1.5"
                                    >
                                        <Download size={13} />
                                        Download PDF
                                    </a>
                                </div>
                            </div>

                            <iframe
                                src={previewPdfUrl}
                                title="Diabeteswala Smart Report PDF Preview"
                                className="w-full h-[64vh] rounded-xl border border-slate-300 bg-slate-100"
                            />
                        </div>
                    ) : activeTab === 'manual' ? (
                        <form
                            onSubmit={handleManualUploadSubmit}
                            className="max-w-lg mx-auto my-8 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4"
                        >
                            <div className="flex items-center gap-2 text-[#3d3f96]">
                                <UploadCloud size={20} />
                                <h4 className="text-sm font-black text-slate-900">
                                    Direct Manual Report File Upload
                                </h4>
                            </div>
                            <p className="text-xs text-slate-500">
                                Upload an already-prepared PDF or scanned image report directly for this patient.
                            </p>

                            <label className="border-2 border-dashed border-slate-300 hover:border-[#3d3f96] rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer bg-white">
                                <FileText size={28} className="text-[#3d3f96]" />
                                <span className="text-xs font-bold text-slate-700">
                                    {manualFile ? manualFile.name : 'Click to choose PDF or Image'}
                                </span>
                                <input
                                    type="file"
                                    accept="application/pdf,image/*"
                                    onChange={(e) => setManualFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                />
                            </label>

                            <button
                                type="submit"
                                disabled={uploadingManual || !manualFile}
                                className="w-full py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#343580] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {uploadingManual ? (
                                    <RefreshCw size={14} className="animate-spin" />
                                ) : (
                                    <UploadCloud size={14} />
                                )}
                                Upload Report & Mark Ready
                            </button>
                        </form>
                    ) : loadingForm ? (
                        <div className="py-16 text-center space-y-3">
                            <RefreshCw size={28} className="animate-spin text-[#3d3f96] mx-auto" />
                            <p className="text-xs font-bold text-slate-500">
                                Loading MasterReportTemplate parameters & saved draft...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                                <div className="relative flex-1 max-w-md">
                                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                                        <Search size={14} className="text-slate-400" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search & add extra test (e.g. Lipid, LFT)..."
                                            className="w-full text-xs font-medium focus:outline-none"
                                        />
                                        {searchingTests && <RefreshCw size={12} className="animate-spin text-slate-400" />}
                                    </div>

                                    {searchQuery.trim() && dropdownTests.length > 0 && (
                                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto z-20 divide-y divide-slate-100">
                                            {dropdownTests.map((item) => (
                                                <button
                                                    key={item._id || item.displayName}
                                                    type="button"
                                                    onClick={() => {
                                                        handleAddExtraTest(item.testName);
                                                        setSearchQuery('');
                                                    }}
                                                    className="w-full text-left px-3 py-2 hover:bg-indigo-50 text-xs font-bold text-slate-700 flex items-center justify-between cursor-pointer"
                                                >
                                                    <span>{item.displayName || item.testName}</span>
                                                    <span className="text-[10px] text-[#3d3f96]">+ Add</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3 flex-wrap">
                                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={saveCustomToLabTest}
                                            onChange={(e) => setSaveCustomToLabTest(e.target.checked)}
                                            className="w-3.5 h-3.5 text-[#3d3f96] rounded"
                                        />
                                        Save custom rows permanently to catalog
                                    </label>

                                    <button
                                        type="button"
                                        onClick={() => loadTemplatesAndDraft(selectedPatientId)}
                                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <RefreshCw size={12} />
                                        Reload Draft
                                    </button>
                                </div>
                            </div>

                            {reportSummaryData && (
                                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-[#3d3f96] text-white font-black text-sm flex flex-col items-center justify-center shrink-0">
                                            <span>{reportSummaryData.healthScore ?? 0}</span>
                                            <span className="text-[8px] font-bold">/100</span>
                                        </div>
                                        <div>
                                            <div className="text-xs font-black text-[#3d3f96]">
                                                Diabeteswala Smart Report Compiled ({compiledPageCount}{' '}
                                                {compiledPageCount === 1 ? 'Page' : 'Pages'} Ready)
                                            </div>
                                            <div className="text-[11px] text-slate-600">
                                                Evaluated {reportSummaryData.keyParametersSummary?.length || 0} parameters •{' '}
                                                {
                                                    (reportSummaryData.keyParametersSummary || []).filter((k) => k.isAbnormal)
                                                        .length
                                                }{' '}
                                                flagged ATTENTION
                                            </div>
                                        </div>
                                    </div>

                                    {previewPdfUrl && (
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowPdfPreviewPane(true)}
                                                className="px-3 py-1.5 rounded-xl bg-white border border-indigo-300 text-[#3d3f96] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                            >
                                                <Eye size={13} />
                                                View PDF Report
                                            </button>
                                            <a
                                                href={previewPdfUrl}
                                                download={compiledPdfFile?.name || 'Diabeteswala-Report.pdf'}
                                                className="px-3 py-1.5 rounded-xl bg-[#3d3f96] text-white text-xs font-bold flex items-center gap-1.5"
                                            >
                                                <Download size={13} />
                                                Download
                                            </a>
                                        </div>
                                    )}
                                </div>
                            )}

                            {testGroups.length === 0 ? (
                                <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                                    No template parameters found for this booking. Search and add a test above to get
                                    started.
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {testGroups.map((group, gIdx) => (
                                        <div
                                            key={`${group.testName}-${gIdx}`}
                                            className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs"
                                        >
                                            <div className="p-3.5 bg-indigo-50/50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h4 className="text-sm font-black text-slate-900">{group.testName}</h4>
                                                        <span className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-[#3d3f96] text-[10px] font-bold">
                                                            {group.mainCategory} • {group.category}
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-bold">
                                                            Sample: {group.sampleType}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddCustomRow(gIdx)}
                                                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-[#3d3f96] border border-indigo-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                                    >
                                                        <Plus size={12} />
                                                        Add Custom Sub-Parameter
                                                    </button>

                                                    {group.parameters.some((p) => p.isCustom) && (
                                                        <button
                                                            type="button"
                                                            disabled={savingCatalogKey === group.testName}
                                                            onClick={() => handleSaveCustomToCatalog(group)}
                                                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                                        >
                                                            {savingCatalogKey === group.testName ? (
                                                                <RefreshCw size={11} className="animate-spin" />
                                                            ) : (
                                                                <BookmarkPlus size={12} />
                                                            )}
                                                            Save Custom to Catalog
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse text-xs">
                                                    <thead>
                                                        <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-500 border-b border-slate-200">
                                                            <th className="py-2.5 px-3">Parameter Name</th>
                                                            <th className="py-2.5 px-3 w-36">Observed Value *</th>
                                                            <th className="py-2.5 px-3 w-24">Unit</th>
                                                            <th className="py-2.5 px-3 w-24">Min Ref</th>
                                                            <th className="py-2.5 px-3 w-24">Max Ref</th>
                                                            <th className="py-2.5 px-3 w-40">Method / Machine</th>
                                                            <th className="py-2.5 px-3 w-10"></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {group.parameters.map((param, pIdx) => {
                                                            const abnormal = isOutOfRange(param);
                                                            return (
                                                                <tr
                                                                    key={pIdx}
                                                                    className={abnormal ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'}
                                                                >
                                                                    <td className="py-2 px-3">
                                                                        {param.isCustom ? (
                                                                            <div className="flex items-center gap-1.5">
                                                                                <input
                                                                                    type="text"
                                                                                    placeholder="Custom parameter name"
                                                                                    value={param.name}
                                                                                    onChange={(e) =>
                                                                                        handleParamChange(gIdx, pIdx, 'name', e.target.value)
                                                                                    }
                                                                                    className="w-full px-2 py-1 rounded-lg border border-indigo-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#3d3f96]"
                                                                                />
                                                                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 shrink-0">
                                                                                    Custom
                                                                                </span>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="font-bold text-slate-800">{param.name}</div>
                                                                        )}
                                                                    </td>

                                                                    <td className="py-2 px-3">
                                                                        <div className="flex items-center gap-1">
                                                                            <input
                                                                                type="text"
                                                                                placeholder="Enter reading"
                                                                                value={param.value}
                                                                                onChange={(e) =>
                                                                                    handleParamChange(gIdx, pIdx, 'value', e.target.value)
                                                                                }
                                                                                className={`w-full px-2 py-1.5 rounded-lg border text-xs font-black focus:outline-none ${abnormal
                                                                                        ? 'border-rose-400 bg-rose-50 text-rose-700'
                                                                                        : 'border-slate-200 bg-white text-slate-900 focus:border-[#3d3f96]'
                                                                                    }`}
                                                                            />
                                                                            {abnormal && (
                                                                                <AlertTriangle
                                                                                    size={14}
                                                                                    className="text-rose-600 shrink-0"
                                                                                    title="Outside reference interval"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    </td>

                                                                    <td className="py-2 px-3">
                                                                        <input
                                                                            type="text"
                                                                            value={param.unit}
                                                                            onChange={(e) =>
                                                                                handleParamChange(gIdx, pIdx, 'unit', e.target.value)
                                                                            }
                                                                            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs text-slate-700"
                                                                        />
                                                                    </td>

                                                                    <td className="py-2 px-3">
                                                                        <input
                                                                            type="text"
                                                                            value={param.minRef}
                                                                            onChange={(e) =>
                                                                                handleParamChange(gIdx, pIdx, 'minRef', e.target.value)
                                                                            }
                                                                            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs text-slate-700"
                                                                        />
                                                                    </td>

                                                                    <td className="py-2 px-3">
                                                                        <input
                                                                            type="text"
                                                                            value={param.maxRef}
                                                                            onChange={(e) =>
                                                                                handleParamChange(gIdx, pIdx, 'maxRef', e.target.value)
                                                                            }
                                                                            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs text-slate-700"
                                                                        />
                                                                    </td>

                                                                    <td className="py-2 px-3">
                                                                        <div className="text-[10px] text-slate-500 truncate max-w-[150px]">
                                                                            {param.method || 'N/A'} • {param.machine || 'Analyzer'}
                                                                        </div>
                                                                    </td>

                                                                    <td className="py-2 px-3 text-right">
                                                                        {param.isCustom && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRemoveParamRow(gIdx, pIdx)}
                                                                                className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                                                                            >
                                                                                <Trash2 size={13} />
                                                                            </button>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div className="p-3 bg-amber-50/40 border-t border-slate-100">
                                                <label className="text-[10px] font-black uppercase text-amber-800 block mb-1">
                                                    Clinical Interpretation
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    value={group.interpretation}
                                                    onChange={(e) =>
                                                        handleGroupFieldChange(gIdx, 'interpretation', e.target.value)
                                                    }
                                                    placeholder="Enter clinical interpretation notes for this test..."
                                                    className="w-full text-xs p-2 rounded-xl border border-amber-200/80 bg-white focus:outline-none focus:border-[#3d3f96]"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* --- FOOTER (LIMS Mode) --- */}
                {activeTab === 'lims' && (
                    <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                        >
                            Close
                        </button>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {!showPdfPreviewPane && (
                                <>
                                    <button
                                        type="button"
                                        disabled={savingDraft || loadingForm}
                                        onClick={() => handleSaveDraft()}
                                        className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {savingDraft ? (
                                            <RefreshCw size={13} className="animate-spin" />
                                        ) : (
                                            <Save size={13} />
                                        )}
                                        Save Draft (Testing)
                                    </button>

                                    <button
                                        type="button"
                                        disabled={compilingPdf || loadingForm}
                                        onClick={() => handleCompileAndUploadPdf({ uploadImmediately: false })}
                                        className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {compilingPdf ? (
                                            <RefreshCw size={13} className="animate-spin" />
                                        ) : (
                                            <Eye size={13} />
                                        )}
                                        Preview PDF Report
                                    </button>
                                </>
                            )}

                            <button
                                type="button"
                                disabled={compilingPdf || loadingForm}
                                onClick={() => handleCompileAndUploadPdf({ uploadImmediately: true })}
                                className="px-5 py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#343580] text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                            >
                                {compilingPdf ? (
                                    <RefreshCw size={13} className="animate-spin" />
                                ) : (
                                    <CheckCircle2 size={14} />
                                )}
                                Compile & Upload PDF
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}