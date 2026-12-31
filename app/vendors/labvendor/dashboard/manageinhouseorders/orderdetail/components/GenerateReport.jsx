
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
// DIABETESWALA BRANDING & THEME PALETTE (Project Indigo #3d3f96)
// ==============================================================
const BRAND = {
    name: 'Diabeteswala',
    tagline: 'DIABETES & PREVENTIVE CARE DIAGNOSTICS',
    website: 'diabeteswala.vercel.app',
    websiteUrl: 'https://diabeteswala.vercel.app',
    logoPath: '/logo/diabeteslogo.png',
    supportEmail: 'care@diabeteswala.com'
};

const THEME = {
    primary: '#3d3f96',
    primaryDark: '#292b6d',
    primaryMid: '#5b5fc7',
    primaryLight: '#eef2ff',
    primaryTint: '#f5f7ff',
    primaryBorder: '#c7d2fe',
    dark: '#1e293b',
    black: '#0f172a',
    text: '#334155',
    muted: '#64748b',
    border: '#cbd5e1',
    lightBorder: '#e2e8f0',
    surface: '#f8fafc',
    noteBg: '#fefce8',
    noteBorder: '#fde68a',
    normalGreen: '#16a34a',
    normalBg: '#ecfdf5',
    alertRed: '#EB333C',
    alertBg: '#fee2e2',
    alertText: '#b91c1c'
};

// ==============================================================
// ASSET & IMAGE LOADERS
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

// Load local Next.js /public/* assets directly from frontend origin
const tryLoadLocalPublicImage = (publicPath) =>
    new Promise((resolve) => {
        if (typeof window === 'undefined' || !publicPath) return resolve(null);
        const clean = publicPath.startsWith('/') ? publicPath : `/${publicPath}`;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const timer = setTimeout(() => resolve(null), 3500);
        img.onload = () => {
            clearTimeout(timer);
            resolve(img);
        };
        img.onerror = () => {
            clearTimeout(timer);
            resolve(null);
        };
        img.src = `${window.location.origin}${clean}`;
    });

const tryLoadImage = (src) =>
    new Promise((resolve) => {
        const resolved = resolveAssetUrl(src);
        if (!resolved) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const timer = setTimeout(() => resolve(null), 3500);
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

// ==============================================================
// CANVAS PRIMITIVES & MEDICAL GRAPHICS
// ==============================================================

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
    ctx.fillStyle = THEME.black;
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

const drawQrFallbackOnCanvas = (ctx, seedText, x, y, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, size, size);
    const grid = 21;
    const cell = size / grid;
    const str = String(seedText || 'DIABETESWALA');

    const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);

    ctx.fillStyle = THEME.black;
    for (let r = 0; r < grid; r++) {
        for (let c = 0; c < grid; c++) {
            if (isFinder(r, c)) continue;
            const hash = (str.charCodeAt((r * 7 + c * 3) % str.length) + r * 13 + c * 17) % 5;
            if (hash < 2) {
                ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
        }
    }

    const drawFinder = (fx, fy) => {
        ctx.fillStyle = THEME.black;
        ctx.fillRect(fx, fy, 7 * cell, 7 * cell);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx + cell, fy + cell, 5 * cell, 5 * cell);
        ctx.fillStyle = THEME.black;
        ctx.fillRect(fx + 2 * cell, fy + 2 * cell, 3 * cell, 3 * cell);
    };
    drawFinder(x, y);
    drawFinder(x + (grid - 7) * cell, y);
    drawFinder(x, y + (grid - 7) * cell);
};

// Draw real QR image if loaded, otherwise draw deterministic QR matrix
const drawQrBlock = (ctx, qrImg, seedText, x, y, size) => {
    if (qrImg) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, size, size);
        ctx.drawImage(qrImg, x, y, size, size);
    } else {
        drawQrFallbackOnCanvas(ctx, seedText, x, y, size);
    }
};

// Subtle background contour waves (inspired by Tata 1mg Cover)
const drawCoverContourWaves = (ctx) => {
    ctx.save();
    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        const offset = i * 26;
        ctx.moveTo(640 + offset * 0.45, 0);
        ctx.bezierCurveTo(
            520 + offset * 0.55,
            460 + offset * 0.3,
            820 + offset * 0.65,
            1060 - offset * 0.25,
            580 + offset * 0.5,
            1754
        );
        ctx.stroke();
    }
    ctx.restore();
};

// Network / Constellation Human Body Silhouette (Healthians Page 2 center graphic in indigo)
// Realistic front-view male figure (medical illustration style) for Page 2
const drawHumanBodyEcosystem = (ctx, cx, topY, height) => {
    const s = height / 1000;

    // Right half of the body (x = distance from centre line), head to crotch.
    // Each row is one bezier curve: [c1x, c1y, c2x, c2y, x, y]
    const half = [
        [26, 8, 43, 30, 43, 62], [43, 72, 42, 78, 41, 83],
        [50, 78, 51, 100, 41, 112], [39, 116, 37, 115, 36, 116],
        [33, 132, 27, 142, 24, 148], [24, 158, 25, 166, 27, 172],
        [40, 188, 66, 192, 88, 201], [118, 208, 132, 232, 132, 262],
        [134, 290, 140, 316, 141, 342], [142, 362, 143, 372, 145, 386],
        [156, 420, 160, 452, 157, 492], [158, 504, 160, 510, 161, 518],
        [170, 530, 178, 552, 180, 566], [184, 580, 176, 582, 171, 566],
        [171, 580, 172, 598, 167, 606], [163, 610, 162, 600, 161, 592],
        [161, 606, 157, 618, 152, 615], [149, 612, 150, 600, 150, 592],
        [148, 606, 143, 612, 140, 607], [138, 600, 141, 586, 140, 578],
        [134, 596, 128, 592, 130, 580], [130, 556, 132, 536, 136, 520],
        [135, 512, 134, 508, 134, 500], [124, 462, 114, 430, 115, 392],
        [110, 372, 106, 362, 104, 346], [99, 322, 92, 300, 86, 280],
        [84, 320, 68, 360, 65, 410], [64, 438, 74, 462, 80, 490],
        [90, 540, 84, 620, 66, 700], [62, 720, 60, 732, 62, 748],
        [74, 790, 70, 830, 52, 890], [46, 912, 43, 926, 44, 942],
        [50, 958, 68, 972, 66, 983], [62, 996, 34, 996, 20, 988],
        [14, 980, 20, 962, 20, 944], [20, 900, 8, 850, 12, 800],
        [14, 782, 18, 772, 18, 752], [18, 736, 15, 724, 14, 708],
        [8, 640, 3, 570, 0, 522]
    ];

    const X = (x) => cx + x * s;
    const Y = (y) => topY + y * s;

    const traceBody = () => {
        ctx.beginPath();
        ctx.moveTo(X(0), Y(8));
        half.forEach(([a, b, c, d, x, y]) =>
            ctx.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(x), Y(y))
        );
        // Mirror back up the left side
        for (let i = half.length - 1; i >= 0; i--) {
            const [a, b, c, d] = half[i];
            const [px, py] = i > 0 ? half[i - 1].slice(4) : [0, 8];
            ctx.bezierCurveTo(X(-c), Y(d), X(-a), Y(b), X(-px), Y(py));
        }
        ctx.closePath();
    };

    // Soft radial light or shadow, used to build muscle volume
    const blob = (x, y, rx, ry, rgb, alpha, angle = 0) => {
        ctx.save();
        ctx.translate(X(x), Y(y));
        ctx.rotate(angle);
        ctx.scale(rx * s, ry * s);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };
    const pair = (x, y, rx, ry, rgb, alpha, angle = 0) => {
        blob(x, y, rx, ry, rgb, alpha, angle);
        blob(-x, y, rx, ry, rgb, alpha, -angle);
    };
    // Mirrored anatomical contour line
    const line = (x1, y1, qx, qy, x2, y2, alpha = 0.28, width = 1.8) => {
        ctx.strokeStyle = `rgba(41, 43, 109, ${alpha})`;
        ctx.lineWidth = width * s;
        [1, -1].forEach((m) => {
            ctx.beginPath();
            ctx.moveTo(X(m * x1), Y(y1));
            ctx.quadraticCurveTo(X(m * qx), Y(qy), X(m * x2), Y(y2));
            ctx.stroke();
        });
    };

    ctx.save();
    ctx.lineCap = 'round';

    // Ground shadow and halo
    blob(0, 992, 130, 14, '41, 43, 109', 0.28);
    blob(0, 420, 215, 500, '129, 140, 248', 0.13);

    // Base body with cylindrical side-to-side shading
    const base = ctx.createLinearGradient(X(-180), 0, X(180), 0);
    base.addColorStop(0, '#8489cc');
    base.addColorStop(0.3, '#a9aee3');
    base.addColorStop(0.47, '#d3d7f6');
    base.addColorStop(0.7, '#a3a8df');
    base.addColorStop(1, '#777cc0');
    traceBody();
    ctx.fillStyle = base;
    ctx.fill();

    ctx.save();
    traceBody();
    ctx.clip();

    const L = '255, 255, 255';
    const D = '41, 43, 109';

    // Head and face
    blob(-8, 48, 34, 44, L, 0.55);
    blob(0, 140, 34, 24, D, 0.42);
    pair(17, 72, 13, 8, D, 0.3);
    pair(29, 100, 12, 24, D, 0.2);
    blob(0, 86, 7, 18, L, 0.55);
    blob(0, 120, 16, 8, L, 0.4);

    // Neck, shoulders, chest
    pair(20, 165, 8, 30, D, 0.25, -0.35);
    pair(104, 234, 32, 40, L, 0.55, 0.3);
    pair(45, 248, 45, 34, L, 0.55, -0.12);
    pair(48, 288, 46, 13, D, 0.3);
    blob(0, 255, 8, 55, D, 0.22);

    // Abdomen and waist
    [330, 366, 402].forEach((y) => pair(18, y, 18, 18, L, 0.42));
    blob(0, 385, 5, 90, D, 0.25);
    pair(52, 380, 17, 70, D, 0.22);
    pair(46, 462, 14, 50, D, 0.2, 0.65);
    blob(0, 522, 30, 45, D, 0.28);

    // Arms and hands
    pair(114, 318, 17, 52, L, 0.45, -0.18);
    pair(139, 384, 20, 14, D, 0.22);
    pair(137, 436, 17, 55, L, 0.45, -0.2);
    pair(152, 552, 17, 28, L, 0.35, -0.3);
    pair(94, 292, 10, 55, D, 0.3, -0.2);

    // Legs and feet
    pair(48, 610, 28, 108, L, 0.48, 0.1);
    pair(12, 610, 12, 100, D, 0.25, 0.08);
    pair(40, 735, 21, 24, L, 0.45);
    pair(40, 765, 28, 12, D, 0.2);
    pair(48, 822, 19, 66, L, 0.45, 0.14);
    pair(26, 845, 8, 80, D, 0.2);
    pair(33, 925, 9, 35, L, 0.4, 0.1);
    pair(40, 975, 25, 13, L, 0.4);

    ctx.restore();

    // Hair
    ctx.fillStyle = '#34367f';
    ctx.beginPath();
    ctx.moveTo(X(-42), Y(72));
    ctx.bezierCurveTo(X(-52), Y(14), X(-22), Y(-4), X(4), Y(0));
    ctx.bezierCurveTo(X(38), Y(2), X(52), Y(28), X(42), Y(72));
    ctx.bezierCurveTo(X(38), Y(48), X(34), Y(38), X(24), Y(31));
    ctx.bezierCurveTo(X(4), Y(40), X(-20), Y(38), X(-30), Y(33));
    ctx.bezierCurveTo(X(-37), Y(44), X(-40), Y(56), X(-42), Y(72));
    ctx.fill();
    blob(-6, 14, 28, 10, L, 0.22, -0.1);

    // Face: brows, eyes, nose, mouth, ears
    line(7, 63, 17, 58, 29, 63, 0.75, 3.2);
    line(10, 72, 17, 68, 25, 72, 0.7, 1.6);
    ctx.fillStyle = '#292b6d';
    [-17, 17].forEach((x) => {
        ctx.beginPath();
        ctx.arc(X(x), Y(72), 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
    });
    line(3, 70, 4, 82, 7, 91, 0.3, 1.4);
    line(0, 96, 5, 96, 8, 92, 0.45, 1.6);
    line(0, 108, 7, 105, 15, 108, 0.6, 2);
    line(0, 115, 6, 116, 10, 112, 0.3, 1.6);
    line(43, 86, 47, 94, 42, 106, 0.35, 1.4);

    // Muscle definition
    line(10, 152, 16, 182, 5, 204, 0.22);
    line(7, 208, 45, 196, 96, 210);
    line(5, 285, 52, 306, 86, 268, 0.34, 2);
    line(84, 214, 88, 252, 106, 284);
    line(2, 234, 1, 262, 2, 290);
    line(0, 302, 0, 370, 0, 424, 0.22);
    [326, 358, 392].forEach((y) => line(4, y, 18, y - 6, 34, y + 2, 0.2));
    line(36, 310, 42, 380, 28, 464, 0.2);
    line(68, 428, 44, 478, 10, 512, 0.24);
    line(22, 724, 40, 708, 56, 726, 0.22);
    line(24, 752, 40, 766, 56, 750, 0.22);
    line(70, 540, 58, 640, 34, 708, 0.14);
    line(146, 594, 147, 582, 148, 572, 0.3, 1.2);
    line(157, 590, 157, 578, 156, 568, 0.3, 1.2);
    ctx.fillStyle = 'rgba(41, 43, 109, 0.45)';
    [[0, 432, 3.2], [-48, 270, 3], [48, 270, 3]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(X(x), Y(y), r * s, 0, Math.PI * 2);
        ctx.fill();
    });

    // Crisp outline
    traceBody();
    ctx.strokeStyle = 'rgba(61, 63, 150, 0.7)';
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();

    // Fitted shorts for a clean clinical look
    ctx.save();
    traceBody();
    ctx.clip();
    const cloth = ctx.createLinearGradient(X(-90), 0, X(90), 0);
    cloth.addColorStop(0, '#292b6d');
    cloth.addColorStop(0.45, '#5b5fc7');
    cloth.addColorStop(1, '#292b6d');
    ctx.fillStyle = cloth;
    ctx.beginPath();
    // Stays inside the waist so the hands and arms are not painted over
    ctx.moveTo(X(-100), Y(462));
    ctx.quadraticCurveTo(X(0), Y(480), X(100), Y(462));
    ctx.lineTo(X(100), Y(604));
    ctx.quadraticCurveTo(X(46), Y(622), X(8), Y(606));
    ctx.lineTo(X(0), Y(566));
    ctx.lineTo(X(-8), Y(606));
    ctx.quadraticCurveTo(X(-46), Y(622), X(-100), Y(604));
    ctx.closePath();
    ctx.fill();
    line(2, 486, 40, 484, 90, 470, 0.6, 2);
    ctx.restore();

    ctx.restore();
};

// Vital Parameter Icon Badge for Page 2
const drawVitalIconBadge = (ctx, cx, cy, r, iconIdx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = THEME.primaryLight;
    ctx.fill();
    ctx.strokeStyle = THEME.primaryBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = THEME.primary;
    ctx.fillStyle = THEME.primary;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const type = iconIdx % 6;
    if (type === 0) {
        // Blood droplet
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.45);
        ctx.quadraticCurveTo(cx + r * 0.42, cy + r * 0.1, cx, cy + r * 0.45);
        ctx.quadraticCurveTo(cx - r * 0.42, cy + r * 0.1, cx, cy - r * 0.45);
        ctx.stroke();
    } else if (type === 1) {
        // Test tube
        ctx.strokeRect(cx - 6, cy - 14, 12, 26);
        ctx.beginPath();
        ctx.moveTo(cx - 9, cy - 14);
        ctx.lineTo(cx + 9, cy - 14);
        ctx.stroke();
    } else if (type === 2) {
        // Pulse / Heartbeat
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy);
        ctx.lineTo(cx - 7, cy);
        ctx.lineTo(cx - 2, cy - 10);
        ctx.lineTo(cx + 3, cy + 11);
        ctx.lineTo(cx + 8, cy - 4);
        ctx.lineTo(cx + 16, cy);
        ctx.stroke();
    } else if (type === 3) {
        // Microscope / Cell circle
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 4) {
        // Sun / Vitamin / Shield
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 8; a++) {
            const ang = (a * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12);
            ctx.lineTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
            ctx.stroke();
        }
    } else {
        // Lab Flask
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy - 13);
        ctx.lineTo(cx + 5, cy - 13);
        ctx.lineTo(cx + 13, cy + 12);
        ctx.lineTo(cx - 13, cy + 12);
        ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();
};

const drawLogoTile = (ctx, logoImg, x, y, w, h) => {
    if (logoImg) {
        // Maintain aspect ratio nicely inside (x, y, w, h)
        const ratio = Math.min(w / logoImg.width, h / logoImg.height);
        const dw = logoImg.width * ratio;
        const dh = logoImg.height * ratio;
        ctx.drawImage(logoImg, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
        fillRoundRect(ctx, x, y, w, h, 10, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(h * 0.45)}px Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('DW', x + w / 2, y + h * 0.65);
        ctx.textAlign = 'left';
    }
};

const formatDateSlash = (val) => {
    if (!val) return '---';
    try {
        const d = new Date(val);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    } catch {
        return String(val);
    }
};

const formatDateMonthShort = (val) => {
    if (!val) return '---';
    try {
        return new Date(val).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: '2-digit'
        });
    } catch {
        return String(val);
    }
};

const formatDateTimeFull = (val) => {
    if (!val) return '---';
    try {
        return new Date(val).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    } catch {
        return String(val);
    }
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
// DYNAMIC MULTI-PAGE REPORT GENERATOR
// ==============================================================

const generateSmartReportPdfBlob = async (reportData) => {
    const qrEndpoint = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
        BRAND.websiteUrl
    )}`;

    const [diabetesLogoImg, labImg, sigImg, siteQrImg] = await Promise.all([
        tryLoadLocalPublicImage(BRAND.logoPath),
        tryLoadImage(reportData.labProfileImage),
        tryLoadImage(reportData.signatureImage),
        tryLoadImage(qrEndpoint)
    ]);

    const activeLogo = diabetesLogoImg || labImg;
    const patient = reportData.currentPatient || reportData.patients?.[0] || {};
    const testResults = Array.isArray(reportData.testResults) ? reportData.testResults : [];
    const keyParams = Array.isArray(reportData.keyParametersSummary)
        ? reportData.keyParametersSummary
        : [];
    const allTestNames =
        reportData.nameOfTest || testResults.map((t) => t.testName).filter(Boolean).join(', ');
    const labName = reportData.labName || `${BRAND.name} Clinic Lab`;
    const bookingId = reportData.bookingId || '---';

    // ----------------------------------------------------------------
    // PRE-COMPUTE DYNAMIC PAGE COUNTS FOR DOCTOR SUMMARY & DETAIL PAGES
    // ----------------------------------------------------------------
    // A. Doctor Summary Pages (Tata 1mg Page 2 style: grouped by testName)
    const DOC_SUM_START_Y_FIRST = 438;
    const DOC_SUM_START_Y_NEXT = 310;
    const DOC_SUM_MAX_Y = 1615;
    const DOC_SUM_GROUP_H = 54;
    const DOC_SUM_ROW_H = 68;

    const docSummaryPages = [];
    let dsChunks = [];
    let dsY = DOC_SUM_START_Y_FIRST;

    testResults.forEach((group) => {
        const params = Array.isArray(group.parameters) ? group.parameters : [];
        if (params.length === 0) return;

        if (dsY + DOC_SUM_GROUP_H + DOC_SUM_ROW_H > DOC_SUM_MAX_Y && dsChunks.length > 0) {
            docSummaryPages.push(dsChunks);
            dsChunks = [];
            dsY = DOC_SUM_START_Y_NEXT;
        }

        let pStart = 0;
        while (pStart < params.length) {
            if (dsY + DOC_SUM_GROUP_H + DOC_SUM_ROW_H > DOC_SUM_MAX_Y && dsChunks.length > 0) {
                docSummaryPages.push(dsChunks);
                dsChunks = [];
                dsY = DOC_SUM_START_Y_NEXT;
            }
            dsY += DOC_SUM_GROUP_H;
            const avail = Math.max(1, Math.floor((DOC_SUM_MAX_Y - dsY) / DOC_SUM_ROW_H));
            const slice = params.slice(pStart, pStart + avail);
            dsChunks.push({ testName: group.testName, paramsSlice: slice });
            dsY += slice.length * DOC_SUM_ROW_H + 18;
            pStart += slice.length;
        }
    });
    if (dsChunks.length > 0) docSummaryPages.push(dsChunks);

    // B. Formal Detailed Pathology Pages (Tata 1mg Pages 9-35 style)
    const DETAIL_START_Y = 582;
    const DETAIL_MAX_Y = 1365;
    const DETAIL_GROUP_TITLE_H = 44;
    const DETAIL_ROW_H = 54;

    const detailPages = [];
    let dtChunks = [];
    let dtY = DETAIL_START_Y;

    testResults.forEach((group) => {
        const params = Array.isArray(group.parameters) ? group.parameters : [];
        if (params.length === 0) return;

        const estCommentH = group.interpretation ? 135 : 24;
        if (dtY + DETAIL_GROUP_TITLE_H + DETAIL_ROW_H > DETAIL_MAX_Y && dtChunks.length > 0) {
            detailPages.push(dtChunks);
            dtChunks = [];
            dtY = DETAIL_START_Y;
        }

        let pStart = 0;
        while (pStart < params.length) {
            if (dtY + DETAIL_GROUP_TITLE_H + DETAIL_ROW_H > DETAIL_MAX_Y && dtChunks.length > 0) {
                detailPages.push(dtChunks);
                dtChunks = [];
                dtY = DETAIL_START_Y;
            }
            dtY += DETAIL_GROUP_TITLE_H;
            const isFinalSliceCheck = DETAIL_MAX_Y - dtY;
            const avail = Math.max(1, Math.floor(isFinalSliceCheck / DETAIL_ROW_H));
            const slice = params.slice(pStart, pStart + avail);
            const isLastOfGroup = pStart + slice.length >= params.length;
            dtChunks.push({
                group,
                paramsSlice: slice,
                showComment: isLastOfGroup && Boolean(group.interpretation)
            });
            dtY += slice.length * DETAIL_ROW_H + (isLastOfGroup ? estCommentH : 22);
            pStart += slice.length;
        }
    });
    if (dtChunks.length > 0) detailPages.push(dtChunks);

    const totalPages = 2 + docSummaryPages.length + detailPages.length + 1;
    const pageCanvases = [];

    // ==============================================================
    // PAGE 1: DIABETESWALA ADVERTISEMENT COVER
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();
        const write = (text, x, y, size, color, bold = false, align = 'left') => {
            ctx.fillStyle = color;
            ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
            ctx.textAlign = align;
            ctx.fillText(text, x, y);
            ctx.textAlign = 'left';
        };

        ctx.fillStyle = '#fafaff';
        ctx.fillRect(0, 0, 1240, 1754);

        // Indigo hero band
        const hero = ctx.createLinearGradient(0, 0, 1240, 620);
        hero.addColorStop(0, THEME.primaryDark);
        hero.addColorStop(1, THEME.primaryMid);
        ctx.fillStyle = hero;
        ctx.fillRect(0, 0, 1240, 590);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        [330, 250, 170].forEach((r) => {
            ctx.beginPath();
            ctx.arc(1130, 150, r, 0, Math.PI * 2);
            ctx.fill();
        });

        fillRoundRect(ctx, 72, 52, 128, 92, 18, '#ffffff');
        drawLogoTile(ctx, activeLogo, 80, 58, 112, 80);
        write(BRAND.name, 222, 100, 42, '#ffffff', true);
        write(BRAND.tagline, 222, 132, 16, '#c7d2fe', true);

        write('Take charge of', 72, 270, 74, '#ffffff', true);
        write('your sugar.', 72, 352, 74, '#ffffff', true);
        write('Diabetes and preventive care diagnostics, from test to follow-up.', 72, 408, 25, '#e0e7ff');

        // Patient card
        fillRoundRect(ctx, 72, 452, 1096, 196, 24, '#ffffff');
        strokeRoundRect(ctx, 72, 452, 1096, 196, 24, THEME.primaryBorder, 2);
        write('Personal Health Smart Report, prepared for', 108, 500, 19, THEME.muted);
        write(String(patient.name || 'Patient').slice(0, 36), 108, 550, 40, THEME.black, true);
        [
            ['Gender / age', `${patient.gender || 'N/A'} / ${patient.age || '--'} Yrs`, 108],
            ['Sample collected', formatDateSlash(reportData.sampleCollectedOn), 420],
            ['Booking ID', String(bookingId).slice(-24), 720]
        ].forEach(([label, value, x]) => {
            write(label, x, 590, 16, THEME.muted);
            write(value, x, 622, 22, THEME.dark, true);
        });

        // Services grid
        write(`Why choose ${BRAND.name}?`, 72, 718, 32, THEME.black, true);
        [
            ['Home sample collection', 'Book a test and give your sample at home.'],
            ['Automated lab testing', 'Sugar, HbA1c and preventive health tests.'],
            ['Smart Reports', 'Results with out-of-range values highlighted.'],
            ['Trend tracking', 'Follow your sugar and vitals over time.'],
            ['Doctor consultations', 'Discuss your results and next steps.'],
            ['Reports online', 'View your reports on the portal.']
        ].forEach(([title, desc], i) => {
            const x = 72 + (i % 3) * 372;
            const y = 744 + Math.floor(i / 3) * 154;
            fillRoundRect(ctx, x, y, 352, 138, 18, '#ffffff');
            strokeRoundRect(ctx, x, y, 352, 138, 18, THEME.lightBorder, 2);
            drawVitalIconBadge(ctx, x + 42, y + 42, 26, [2, 1, 5, 3, 4, 0][i]);
            write(title, x + 82, y + 49, 19, THEME.primary, true);
            ctx.font = '17px Arial, sans-serif';
            wrapCanvasText(ctx, desc, 310).forEach((ln, l) =>
                write(ln, x + 20, y + 98 + l * 23, 17, THEME.text)
            );
        });

        // Education table (American Diabetes Association diagnostic ranges)
        write('Know your sugar numbers', 72, 1100, 32, THEME.black, true);
        fillRoundRect(ctx, 72, 1122, 1096, 48, 10, THEME.primary);
        ['Test', 'Normal', 'Prediabetes', 'Diabetes range'].forEach((h, i) =>
            write(h, [96, 470, 690, 930][i], 1153, 18, '#ffffff', true)
        );
        [
            ['Fasting glucose (mg/dL)', 'Below 100', '100 to 125', '126 or above'],
            ['2-hour glucose tolerance (mg/dL)', 'Below 140', '140 to 199', '200 or above'],
            ['HbA1c (%)', 'Below 5.7', '5.7 to 6.4', '6.5 or above']
        ].forEach((row, r) => {
            const y = 1204 + r * 44;
            row.forEach((cell, i) =>
                write(cell, [96, 470, 690, 930][i], y, 18,
                    [THEME.dark, THEME.normalGreen, '#b45309', THEME.alertText][i], true)
            );
            ctx.fillStyle = THEME.lightBorder;
            ctx.fillRect(72, y + 15, 1096, 1.5);
        });
        write('General adult screening ranges (ADA), not for pregnancy. Diagnosis and personal targets need your doctor.',
            72, 1337, 15, THEME.muted);

        // Call to action with QR
        fillRoundRect(ctx, 72, 1366, 1096, 292, 28, THEME.primaryDark);
        write('Book your next test today', 112, 1436, 38, '#ffffff', true);
        write('Regular checks help you act early.', 112, 1478, 22, '#c7d2fe');
        fillRoundRect(ctx, 112, 1512, 420, 62, 31, '#ffffff');
        write(BRAND.website, 322, 1551, 23, THEME.primary, true, 'center');
        write(`Email: ${BRAND.supportEmail}`, 112, 1620, 19, '#e0e7ff');
        fillRoundRect(ctx, 884, 1390, 248, 244, 20, '#ffffff');
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 918, 1404, 180);
        write('Scan to visit', 1008, 1615, 18, THEME.primary, true, 'center');

        write(`${BRAND.name} Diagnostics • ${String(labName).slice(0, 60)}`, 72, 1712, 16, THEME.muted);
        write(`Page 1/${totalPages}`, 1168, 1712, 16, THEME.muted, false, 'right');

        pageCanvases.push(canvas);
    }

    // ==============================================================
    // PAGE 2: PERSONALIZED SUMMARY & VITAL PARAMETERS (Healthians Style in #3d3f96)
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();

        // Top Full-Width Indigo Header Bar
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 0, 1240, 108);

        // Logo on left in clean white pill + Brand Name
        fillRoundRect(ctx, 44, 18, 92, 72, 14, '#ffffff');
        drawLogoTile(ctx, activeLogo, 50, 22, 80, 64);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(BRAND.name, 154, 66);

        ctx.font = 'bold 30px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('Smart Report 3.0', 1192, 66);
        ctx.textAlign = 'left';

        // Subheader Metadata Row
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('HEALTH ANALYSIS', 48, 158);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.fillText('Personalized Summary & Vital Parameters', 48, 196);

        ctx.textAlign = 'right';
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText(String(patient.name || 'Patient').toUpperCase(), 1192, 168);
        ctx.fillStyle = THEME.muted;
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(
            `Booking ID : ${bookingId} | Sample Collection Date : ${formatDateMonthShort(
                reportData.sampleCollectedOn
            )}`,
            1192,
            196
        );
        ctx.textAlign = 'left';

        ctx.strokeStyle = THEME.border;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(48, 222);
        ctx.lineTo(1192, 222);
        ctx.stroke();

        // Left Greeting & Vital Count Intro
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 25px Arial, sans-serif';
        ctx.fillText(`${String(patient.name || 'Patient').toUpperCase()},`, 48, 286);

        ctx.fillStyle = THEME.text;
        ctx.font = '20px Arial, sans-serif';
        const intro1 = wrapCanvasText(
            ctx,
            'Congratulations, We have successfully completed your health diagnosis. This is a big step towards staying on top of your health and identify potential to improve!',
            770
        );
        intro1.forEach((ln, idx) => ctx.fillText(ln, 48, 324 + idx * 30));

        const vitalItems = keyParams.slice(0, 10);
        const vitalCount = vitalItems.length || testResults.length;

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 23px Arial, sans-serif';
        ctx.fillText(
            `${vitalCount} Vital Health Parameters of a Human Body Ecosystem`,
            48,
            422
        );

        ctx.fillStyle = THEME.text;
        ctx.font = '19px Arial, sans-serif';
        const intro2 = wrapCanvasText(
            ctx,
            'Below are the health parameters which require routine checkups for primary healthcare. The view also includes personalised information depending on the tests you have taken.',
            770
        );
        intro2.forEach((ln, idx) => ctx.fillText(ln, 48, 458 + idx * 28));

        // Right "Your Health Score" Square Box (#3d3f96)
        const score = Number(reportData.healthScore ?? 100);
        fillRoundRect(ctx, 906, 258, 284, 256, 8, THEME.primary);

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('Your Health Score', 1048, 302);

        ctx.beginPath();
        ctx.arc(1048, 392, 66, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.font = 'bold 54px Arial, sans-serif';
        ctx.fillText(String(score), 1048, 404);
        ctx.font = '17px Arial, sans-serif';
        ctx.fillText('Out of 100', 1048, 434);

        ctx.font = 'italic 14px Arial, sans-serif';
        ctx.fillStyle = '#e0e7ff';
        ctx.fillText('*Calculated from test reports', 1048, 492);
        ctx.textAlign = 'left';

        // Center Human Body Constellation Silhouette
        drawHumanBodyEcosystem(ctx, 620, 560, 1020);

        // Flank Left (up to 5) & Right (up to 5) Vital Parameter Cards
        const leftItems = [];
        const rightItems = [];
        vitalItems.forEach((item, idx) => {
            if (idx % 2 === 0) leftItems.push({ item, idx });
            else rightItems.push({ item, idx });
        });

        const drawVitalRowItem = (entry, isLeft, slotIdx) => {
            const { item, idx } = entry;
            const rowY = 626 + slotIdx * 188;
            const iconX = isLeft ? 88 : 836;
            const textX = isLeft ? 154 : 902;
            const maxTextW = isLeft ? 280 : 284;

            drawVitalIconBadge(ctx, iconX, rowY + 34, 40, idx);

            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 22px Arial, sans-serif';
            const titleLines = wrapCanvasText(
                ctx,
                item.parameterName || item.testName || 'Vital Parameter',
                maxTextW
            ).slice(0, 2);
            titleLines.forEach((ln, lIdx) => {
                ctx.fillText(ln, textX, rowY + 18 + lIdx * 26);
            });

            const valOffsetY = rowY + 22 + titleLines.length * 26;
            ctx.fillStyle = THEME.text;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText(
                `${item.testName ? `${String(item.testName).slice(0, 22)}: ` : ''}${item.value ?? '---'
                    } ${item.unit || ''}`.trim(),
                textX,
                valOffsetY
            );

            // Status dot + Concern / Everything looks good
            const dotY = valOffsetY + 24;
            const isBad = Boolean(item.isAbnormal);
            ctx.fillStyle = isBad ? THEME.alertRed : THEME.normalGreen;
            ctx.beginPath();
            ctx.arc(textX + 5, dotY - 5, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText(
                isBad ? 'Concern' : 'Everything looks good',
                textX + 16,
                dotY
            );
        };

        leftItems.slice(0, 5).forEach((entry, sIdx) => drawVitalRowItem(entry, true, sIdx));
        rightItems.slice(0, 5).forEach((entry, sIdx) => drawVitalRowItem(entry, false, sIdx));

        // Bottom Full-Width Indigo Bar
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 1668, 1240, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} • ${BRAND.website}`, 48, 1718);
        ctx.textAlign = 'right';
        ctx.fillText(`Page 2/${totalPages}`, 1192, 1718);
        ctx.textAlign = 'left';

        pageCanvases.push(canvas);
    }

    // ==============================================================
    // DOCTOR SUMMARY PAGES (Tata 1mg Pages 2–8 Clean Summary Format)
    // ==============================================================
    const drawDoctorSummaryHeader = (ctx) => {
        ctx.fillStyle = THEME.primaryTint;
        ctx.fillRect(0, 0, 1240, 140);

        drawLogoTile(ctx, activeLogo, 48, 28, 96, 68);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} Labs`, 160, 74);

        // 4-column top metadata strip
        const cols = [
            ['Patient ID', bookingId, 520],
            ['Date of Collection', formatDateSlash(reportData.sampleCollectedOn), 690],
            ['Prepared for', patient.name || 'Patient', 900],
            ['Gender/age', `${patient.gender || '--'} / ${patient.age || '--'} Yrs`, 1044]
        ];
        cols.forEach(([lbl, val, x]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = '16px Arial, sans-serif';
            ctx.fillText(lbl, x, 50);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(String(val).slice(0, 18), x, 82);
        });

        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 140, 1240, 3);
    };

    docSummaryPages.forEach((chunks, sIdx) => {
        const { canvas, ctx } = createA4Canvas();
        const pageNum = 3 + sIdx;
        drawDoctorSummaryHeader(ctx);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText('Doctor Summary', 48, 204);

        ctx.fillStyle = THEME.text;
        ctx.font = '19px Arial, sans-serif';
        ctx.fillText(
            String(allTestNames || 'Comprehensive Health Checkup With Smart Report').slice(0, 82),
            48,
            238
        );

        let y = DOC_SUM_START_Y_NEXT;
        if (sIdx === 0) {
            fillRoundRect(ctx, 48, 260, 1144, 96, 10, THEME.noteBg);
            strokeRoundRect(ctx, 48, 260, 1144, 96, 10, THEME.noteBorder, 1);
            ctx.fillStyle = THEME.dark;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText('Note', 70, 294);
            ctx.font = '16px Arial, sans-serif';
            ctx.fillStyle = THEME.text;
            const nLines = wrapCanvasText(
                ctx,
                'This is an electronically generated summary of clinically significant parameters of the attached report. It is advised to read this summary in conjunction with the attached report and to correlate it clinically. Out-of-range values are highlighted.',
                1020
            );
            nLines.slice(0, 3).forEach((ln, lIdx) => ctx.fillText(ln, 134, 294 + lIdx * 24));
            y = DOC_SUM_START_Y_FIRST;
        }

        // Table Header
        ctx.strokeStyle = THEME.border;
        ctx.beginPath();
        ctx.moveTo(48, y - 42);
        ctx.lineTo(1192, y - 42);
        ctx.stroke();

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText('Test Name', 56, y - 14);
        ctx.fillText('Result', 510, y - 14);
        ctx.fillText('Bio. Ref. Interval', 720, y - 14);
        ctx.fillText('Status', 1020, y - 14);
        y += 6;

        const colDate = formatDateMonthShort(reportData.sampleCollectedOn);

        chunks.forEach(({ testName, paramsSlice }) => {
            // Group Banner (Indigo tint bar)
            fillRoundRect(ctx, 48, y, 1144, 42, 6, THEME.primaryLight);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.fillText(String(testName || '').slice(0, 42), 64, y + 27);
            ctx.fillStyle = THEME.primary;
            ctx.fillText(colDate, 510, y + 27);
            y += 48;

            paramsSlice.forEach((param) => {
                ctx.fillStyle = param.isAbnormal ? THEME.black : THEME.text;
                ctx.font = `${param.isAbnormal ? 'bold' : ''} 18px Arial, sans-serif`.trim();
                ctx.fillText(String(param.name || '').slice(0, 36), 64, y + 36);

                ctx.fillStyle = param.isAbnormal ? THEME.alertText : THEME.black;
                ctx.font = 'bold 18px Arial, sans-serif';
                ctx.fillText(`${param.value ?? '---'} ${param.unit || ''}`.trim(), 510, y + 36);

                ctx.fillStyle = THEME.text;
                ctx.font = '18px Arial, sans-serif';
                const refTxt =
                    param.minRef || param.maxRef ? `${param.minRef || '--'} - ${param.maxRef || '--'}` : 'N/A';
                ctx.fillText(refTxt, 720, y + 36);

                // Status Pill
                const stBg = param.isAbnormal ? THEME.alertBg : THEME.normalBg;
                const stFg = param.isAbnormal ? THEME.alertText : THEME.normalGreen;
                const stTxt = param.isAbnormal
                    ? `${param.flag || 'Attention'}`
                    : 'Normal';
                fillRoundRect(ctx, 1016, y + 14, 150, 32, 16, stBg);
                ctx.fillStyle = stFg;
                ctx.font = 'bold 15px Arial, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(stTxt, 1091, y + 35);
                ctx.textAlign = 'left';

                y += DOC_SUM_ROW_H;
                ctx.strokeStyle = THEME.lightBorder;
                ctx.beginPath();
                ctx.moveTo(48, y - 4);
                ctx.lineTo(1192, y - 4);
                ctx.stroke();
            });

            y += 14;
        });

        ctx.fillStyle = THEME.muted;
        ctx.font = 'italic 16px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Page ${pageNum}/${totalPages}`, 1192, 1710);
        ctx.textAlign = 'left';

        pageCanvases.push(canvas);
    });

    // ==============================================================
    // FORMAL CLINICAL LAB REPORT SHEETS (Tata 1mg Pages 9–35 Layout)
    // ==============================================================
    const drawFormalLabHeader = (ctx, groupSampleType, departmentName) => {
        // Top Brand Header
        drawLogoTile(ctx, activeLogo, 48, 28, 108, 66);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} `, 170, 72);
        const dwW = ctx.measureText(`${BRAND.name} `).width;
        ctx.fillStyle = THEME.primary;
        ctx.fillText('| Labs', 170 + dwW, 72);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText(`${labName}`, 48, 124);
        ctx.fillStyle = THEME.muted;
        ctx.font = '14px Arial, sans-serif';
        ctx.fillText(
            reportData.labAddress || 'Authorized Clinical Diagnostics & Diabetes Care Laboratory',
            48,
            148
        );
        ctx.fillText(
            `Web: ${BRAND.website}   •   Email: ${BRAND.supportEmail}   •   NABL: ${reportData.nablNumber || 'Certified'
            }`,
            48,
            172
        );

        // Right NABL Seal + Trust Stats
        fillRoundRect(ctx, 790, 32, 106, 106, 53, THEME.primaryTint);
        strokeRoundRect(ctx, 790, 32, 106, 106, 53, THEME.primary, 2);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NABL', 843, 72);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 12px Arial, sans-serif';
        ctx.fillText(reportData.nablNumber || 'ACCREDITED', 843, 94);
        ctx.fillStyle = THEME.muted;
        ctx.font = '10px Arial, sans-serif';
        ctx.fillText('CERTIFIED', 843, 112);
        ctx.textAlign = 'left';

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('Trusted Care Brand', 970, 56);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('100% Verified Reports', 970, 86);
        ctx.fillText('Automated LIMS Lab', 970, 112);

        // PO / Order No + Barcode row
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText(`Order No : ${bookingId}`, 52, 224);
        drawBarcodeOnCanvas(ctx, reportData.barcode || bookingId, 760, 198, 430, 36);

        // Double-Bordered Patient & Specimen Metadata Box
        ctx.strokeStyle = THEME.black;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(48, 240, 1144, 152);

        const metaLeft = [
            ['Customer Name', patient.name || 'Patient'],
            ['Age/Gender', `${patient.age || '--'}Y / ${patient.gender || '--'}`],
            ['Lab Visit ID', bookingId],
            ['Barcode ID', reportData.barcode || bookingId],
            ['Sample Type', groupSampleType || reportData.sampleType || 'Blood']
        ];
        let my = 268;
        metaLeft.forEach(([k, v]) => {
            ctx.fillStyle = THEME.black;
            ctx.font = '16px Arial, sans-serif';
            ctx.fillText(k, 62, my);
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(`:  ${v}`, 260, my);
            my += 27;
        });

        const metaRight = [
            ['Collected Via', labName],
            ['Referred By', reportData.referredBy || 'Self'],
            ['Collection Date', formatDateTimeFull(reportData.sampleCollectedOn)],
            ['Report Date', formatDateTimeFull(reportData.reportGeneratedOn || new Date())],
            ['Report Status', 'Final Report']
        ];
        let rmy = 268;
        metaRight.forEach(([k, v]) => {
            ctx.fillStyle = THEME.black;
            ctx.font = '16px Arial, sans-serif';
            ctx.fillText(k, 624, rmy);
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(`:  ${String(v).slice(0, 30)}`, 816, rmy);
            rmy += 27;
        });

        // Centered Department Heading + Panel Box
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 21px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
            String(departmentName || 'PATHOLOGY').toUpperCase(),
            620,
            432
        );

        ctx.strokeStyle = THEME.black;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(48, 446, 1144, 42);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText(
            String(allTestNames || 'DIAGNOSTIC PANEL').toUpperCase().slice(0, 72),
            620,
            474
        );
        ctx.textAlign = 'left';

        // 5-Column Formal Table Header
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('Test Name', 48, 524);
        ctx.fillText('Result', 418, 524);
        ctx.fillText('Unit', 590, 524);
        ctx.fillText('Bio. Ref. Interval', 720, 524);
        ctx.fillText('Method', 964, 524);

        ctx.strokeStyle = THEME.primary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(48, 536);
        ctx.lineTo(1192, 536);
        ctx.stroke();

        // Subtle Center Watermark
        ctx.save();
        ctx.fillStyle = 'rgba(61, 63, 150, 0.05)';
        ctx.font = 'bold 92px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(BRAND.name, 620, 960);
        ctx.restore();
    };

    const drawFormalLabFooter = (ctx, pageNum) => {
        // Bottom QR + Address + Pathologist Signature + Digital Copy QR
        drawQrBlock(ctx, siteQrImg, `${BRAND.websiteUrl}/nabl`, 48, 1468, 108);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.fillText('NABL certificate', 52, 1460);

        ctx.fillStyle = THEME.muted;
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText('This test has been performed at', 240, 1492);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText(labName.toUpperCase(), 240, 1520);
        ctx.fillStyle = THEME.text;
        ctx.font = '15px Arial, sans-serif';
        const addrLines = wrapCanvasText(
            ctx,
            reportData.labAddress || `${BRAND.name} Diagnostics Lab`,
            360
        ).slice(0, 2);
        addrLines.forEach((ln, idx) => ctx.fillText(ln, 240, 1546 + idx * 20));

        // Pathologist Signature
        if (sigImg) {
            ctx.drawImage(sigImg, 670, 1446, 160, 62);
        } else {
            ctx.strokeStyle = THEME.black;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(680, 1496);
            ctx.quadraticCurveTo(710, 1460, 735, 1492);
            ctx.quadraticCurveTo(758, 1510, 795, 1472);
            ctx.stroke();
        }
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('Consultant Pathologist', 670, 1532);
        ctx.fillStyle = THEME.muted;
        ctx.font = '13px Arial, sans-serif';
        ctx.fillText('MBBS, MD (Pathology)', 670, 1552);

        // Right QR for Digital Copy
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.fillText('Scan for digital copy', 1054, 1460);
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 1072, 1468, 108);

        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.fillText('* The parameters marked outside interval are highlighted in bold.', 166, 1618);

        ctx.fillStyle = THEME.black;
        ctx.textAlign = 'right';
        ctx.fillText(`Page ${pageNum} of ${totalPages}`, 1192, 1626);
        ctx.textAlign = 'left';

        // Bottom Indigo Footer Strip
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 1656, 1240, 98);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`—  ${BRAND.name} State of the Art Diagnostics  —`, 620, 1696);
        ctx.font = '16px Arial, sans-serif';
        ctx.fillStyle = '#e0e7ff';
        ctx.fillText(
            `Visit ${BRAND.website}  •  Accurate Lab Reports  •  Diabetes & Preventive Care`,
            620,
            1728
        );
        ctx.textAlign = 'left';
    };

    detailPages.forEach((chunks, dIdx) => {
        const { canvas, ctx } = createA4Canvas();
        const pageNum = 3 + docSummaryPages.length + dIdx;
        const firstGroup = chunks[0]?.group || {};
        drawFormalLabHeader(
            ctx,
            firstGroup.sampleType || reportData.sampleType || 'Blood',
            firstGroup.department || firstGroup.mainCategory || 'PATHOLOGY'
        );

        let y = DETAIL_START_Y;
        chunks.forEach(({ group, paramsSlice, showComment }) => {
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(group.testName || 'Laboratory Test', 48, y);
            y += DETAIL_GROUP_TITLE_H;

            paramsSlice.forEach((param) => {
                ctx.fillStyle = THEME.black;
                ctx.font = '17px Arial, sans-serif';
                ctx.fillText(String(param.name || '').slice(0, 34), 48, y);

                ctx.fillStyle = param.isAbnormal ? THEME.alertText : THEME.black;
                ctx.font = `${param.isAbnormal ? 'bold' : ''} 18px Arial, sans-serif`.trim();
                ctx.fillText(String(param.value ?? '---'), 418, y);

                ctx.fillStyle = THEME.black;
                ctx.font = '16px Arial, sans-serif';
                ctx.fillText(param.unit || '---', 590, y);

                const refStr =
                    param.minRef || param.maxRef ? `${param.minRef || '--'} - ${param.maxRef || '--'}` : 'N/A';
                ctx.fillText(refStr, 720, y);

                ctx.fillStyle = THEME.text;
                ctx.font = '15px Arial, sans-serif';
                ctx.fillText(String(param.method || 'Automated').slice(0, 22), 964, y);

                y += DETAIL_ROW_H;
            });

            if (showComment && group.interpretation) {
                ctx.fillStyle = THEME.black;
                ctx.font = 'bold 17px Arial, sans-serif';
                ctx.fillText('Comment:', 48, y + 8);
                ctx.font = '15px Arial, sans-serif';
                ctx.fillStyle = THEME.text;
                const cLines = wrapCanvasText(ctx, group.interpretation, 1130).slice(0, 3);
                cLines.forEach((ln, idx) => ctx.fillText(ln, 48, y + 36 + idx * 22));
                y += 46 + cLines.length * 22;
            } else {
                y += 22;
            }
        });

        drawFormalLabFooter(ctx, pageNum);
        pageCanvases.push(canvas);
    });

    // ==============================================================
    // FINAL PAGE: QUALITY ASSURANCE, SPECIMEN AUDIT & DISCLAIMER
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();

        // Top Header
        drawLogoTile(ctx, activeLogo, 48, 32, 108, 68);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} `, 170, 76);
        const dwW = ctx.measureText(`${BRAND.name} `).width;
        ctx.fillStyle = THEME.primary;
        ctx.fillText('| Labs', 170 + dwW, 76);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(BRAND.website, 1192, 74);
        ctx.textAlign = 'left';

        // Banner Title
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(180, 146, 880, 8);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ENSURING ACCURACY IN EVERY SINGLE REPORT', 620, 198);
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(180, 218, 880, 8);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('Following a 3-step clinical review process:', 620, 276);
        ctx.textAlign = 'left';

        // 3-Step Review Cards
        const steps = [
            ['1. Precision Analysis', 'Advanced automated systems analyze samples with calibrated precision.'],
            ['2. Technical Review', 'Experienced lab technicians conduct comprehensive quality checks.'],
            ['3. Doctor Sign-off', 'Each report undergoes medical scrutiny & validation by a pathologist.']
        ];
        steps.forEach(([title, desc], idx) => {
            const sx = 48 + idx * 390;
            fillRoundRect(ctx, sx, 304, 364, 152, 16, THEME.primaryTint);
            strokeRoundRect(ctx, sx, 304, 364, 152, 16, THEME.primaryBorder, 1.5);
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(title, sx + 22, 344);
            ctx.fillStyle = THEME.text;
            ctx.font = '16px Arial, sans-serif';
            wrapCanvasText(ctx, desc, 320).slice(0, 3).forEach((ln, lIdx) => {
                ctx.fillText(ln, sx + 22, 378 + lIdx * 24);
            });
        });

        // Specimen & Vial Audit Strip
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('Specimen & Vial Audit', 48, 512);

        let vy = 534;
        fillRoundRect(ctx, 48, vy, 1144, 42, 8, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('TEST / SPECIMEN', 68, vy + 27);
        ctx.fillText('VIAL / TUBE TYPE', 580, vy + 27);
        ctx.fillText('QUANTITY', 920, vy + 27);
        vy += 48;

        const sampleRows =
            Array.isArray(reportData.sampleDetails) && reportData.sampleDetails.length > 0
                ? reportData.sampleDetails
                : [
                    {
                        nameOfTest: reportData.nameOfTest || allTestNames || 'Blood Specimen',
                        Vial: reportData.Vial || 'Standard Vial',
                        sampleQuantity: reportData.sampleQuantity || 'Adequate'
                    }
                ];

        sampleRows.slice(0, 4).forEach((s, idx) => {
            fillRoundRect(ctx, 48, vy, 1144, 46, 8, idx % 2 === 0 ? '#ffffff' : THEME.surface);
            strokeRoundRect(ctx, 48, vy, 1144, 46, 8, THEME.lightBorder, 1);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(String(s.nameOfTest || 'Sample').slice(0, 42), 68, vy + 29);
            ctx.fillStyle = THEME.primary;
            ctx.fillText(String(s.Vial || '---').slice(0, 28), 580, vy + 29);
            ctx.fillStyle = THEME.text;
            ctx.fillText(String(s.sampleQuantity || '---'), 920, vy + 29);
            vy += 52;
        });

        // 6 Quality Pillars Grid
        const qStartY = Math.max(vy + 34, 790);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Accurate Testing, Assured Quality: Diagnostics Precision', 620, qStartY);
        ctx.textAlign = 'left';

        const pillars = [
            ['Stringent quality control', 'Measures meeting international norms & NABL guidelines'],
            ['Cutting-edge technology', 'Calibrated & well-maintained automated analyzers'],
            ['Experienced lab staff', 'Qualified pathologists & certified technicians'],
            ['Verified test procedures', 'Standardized protocols following CLSI guidelines'],
            ['External assessments', 'Regular third-party proficiency assessments'],
            ['Trained phlebotomists', 'Safe, hygienic sample collection & handling']
        ];
        pillars.forEach(([pt, pd], idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const px = 48 + col * 390;
            const py = qStartY + 28 + row * 116;
            fillRoundRect(ctx, px, py, 364, 98, 12, THEME.surface);
            strokeRoundRect(ctx, px, py, 364, 98, 12, THEME.lightBorder, 1.2);
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText(pt, px + 18, py + 32);
            ctx.fillStyle = THEME.text;
            ctx.font = '14px Arial, sans-serif';
            wrapCanvasText(ctx, pd, 328).slice(0, 2).forEach((ln, lIdx) => {
                ctx.fillText(ln, px + 18, py + 60 + lIdx * 20);
            });
        });

        // End of Report + Official Disclaimer Box (Tata 1mg Page 35 style)
        const endY = qStartY + 286;
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('*** End Of Report ***', 620, endY);
        ctx.textAlign = 'left';

        const discY = endY + 22;
        ctx.strokeStyle = THEME.black;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(48, discY, 1144, 240);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('Disclaimer:', 64, discY + 28);

        const disclaimers = [
            `1. The reported results are for diagnostic review and must be clinically correlated by your physician. Contact: ${BRAND.supportEmail}.`,
            '2. Tests are performed on the specimen identified to the patient named; verification was confirmed at sample collection.',
            '3. Results apply to the given specimen only and may vary slightly across laboratories due to biological & methodological variation.',
            '4. Patient details with notifiable findings may be communicated to regulatory health authorities as required by law.',
            '5. Samples may be used for internal quality control & verification within the testing scope of the laboratory.',
            '6. This report is intended for medical diagnosis and follow-up care only, not for medico-legal proceedings.'
        ];
        ctx.font = '14px Arial, sans-serif';
        ctx.fillStyle = THEME.text;
        let dLineY = discY + 54;
        disclaimers.forEach((d) => {
            wrapCanvasText(ctx, d, 1112).forEach((ln) => {
                ctx.fillText(ln, 64, dLineY);
                dLineY += 22;
            });
            dLineY += 4;
        });

        // Care Contact Footer
        fillRoundRect(ctx, 48, 1528, 1144, 96, 16, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText(`Have concerns regarding the report? Visit ${BRAND.website}`, 80, 1572);
        ctx.fillStyle = '#e0e7ff';
        ctx.font = '16px Arial, sans-serif';
        ctx.fillText(`Email: ${BRAND.supportEmail}  •  Lab: ${labName}`, 80, 1602);
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 1084, 1536, 80);

        ctx.fillStyle = THEME.muted;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Page ${totalPages} of ${totalPages}`, 1192, 1712);
        ctx.textAlign = 'left';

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
            `${BRAND.name} Clinic Lab`,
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
                toast.success(`${pageCount}-page ${BRAND.name} Smart Report PDF ready!`);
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
                                {BRAND.name} Smart Report 3.0 — LIMS Builder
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
                                        {compiledPageCount}-Page {BRAND.name} Report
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
                                                {BRAND.name} Smart Report Compiled ({compiledPageCount}{' '}
                                                {compiledPageCount === 1 ? 'Page' : 'Pages'} Ready)
                                            </div>
                                            <div className="text-[11px] text-slate-600">
                                                Evaluated {reportSummaryData.keyParametersSummary?.length || 0} parameters •{' '}
                                                {
                                                    (reportSummaryData.keyParametersSummary || []).filter((k) => k.isAbnormal)
                                                        .length
                                                }{' '}
                                                flagged Concern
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