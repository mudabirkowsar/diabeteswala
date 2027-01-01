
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
// DIABETESWALA BRANDING & THEME PALETTE
// Primary: Project Indigo (#3d3f96) | Secondary: Tailwind red-600 (#dc2626)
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
    // Secondary Color (Tailwind red-600 & supporting tints)
    secondary: '#dc2626',
    secondaryDark: '#b91c1c',
    secondaryMid: '#ef4444',
    secondaryLight: '#fef2f2',
    secondaryBorder: '#fecaca',
    // Neutrals & Status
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
    normalBorder: '#bbf7d0',
    warnAmber: '#b45309',
    warnBg: '#fffbeb',
    alertRed: '#dc2626',
    alertBg: '#fef2f2',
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

const fillShadowRoundRect = (
    ctx,
    x,
    y,
    w,
    h,
    r,
    fillColor,
    shadowColor = 'rgba(15, 23, 42, 0.08)',
    blur = 18,
    offsetY = 6
) => {
    ctx.save();
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = offsetY;
    fillRoundRect(ctx, x, y, w, h, r, fillColor);
    ctx.restore();
};

const strokeRoundRect = (ctx, x, y, w, h, r, strokeColor, lineWidth = 1.5) => {
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
};

const drawDualAccentBar = (ctx, x, y, primaryW = 70, secondaryW = 28, h = 4) => {
    fillRoundRect(ctx, x, y, primaryW, h, h / 2, THEME.primary);
    fillRoundRect(ctx, x + primaryW + 6, y, secondaryW, h, h / 2, THEME.secondary);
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

// Subtle background contour waves for hero depth
const drawCoverContourWaves = (ctx, strokeColor = 'rgba(255, 255, 255, 0.08)', maxH = 590) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1240, maxH);
    ctx.clip();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        const offset = i * 24;
        ctx.moveTo(640 + offset * 0.45, -20);
        ctx.bezierCurveTo(
            540 + offset * 0.55,
            180 + offset * 0.25,
            880 + offset * 0.55,
            420 - offset * 0.2,
            620 + offset * 0.5,
            maxH + 20
        );
        ctx.stroke();
    }
    ctx.restore();
};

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

    // Ground shadow and subtle indigo + red halo
    blob(0, 992, 130, 14, '41, 43, 109', 0.28);
    blob(0, 420, 215, 500, '129, 140, 248', 0.14);
    blob(0, 260, 110, 120, '220, 38, 38', 0.05);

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

    // Subtle clinical pulse marker on chest/heart area (secondary red-600)
    ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
    ctx.beginPath();
    ctx.arc(X(22), Y(248), 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = THEME.secondary;
    ctx.beginPath();
    ctx.arc(X(22), Y(248), 4.2 * s, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outline
    traceBody();
    ctx.strokeStyle = 'rgba(61, 63, 150, 0.72)';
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

// Vital Parameter Icon Badge (Supports primary Indigo or secondary red-600 mode)
const drawVitalIconBadge = (ctx, cx, cy, r, iconIdx, useSecondary = false) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = useSecondary ? THEME.secondaryLight : THEME.primaryLight;
    ctx.fill();
    ctx.strokeStyle = useSecondary ? THEME.secondaryBorder : THEME.primaryBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const fg = useSecondary ? THEME.secondary : THEME.primary;
    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const scale = r / 28;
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
        ctx.strokeRect(cx - 5 * scale, cy - 12 * scale, 10 * scale, 22 * scale);
        ctx.beginPath();
        ctx.moveTo(cx - 8 * scale, cy - 12 * scale);
        ctx.lineTo(cx + 8 * scale, cy - 12 * scale);
        ctx.stroke();
    } else if (type === 2) {
        // Pulse / Heartbeat
        ctx.beginPath();
        ctx.moveTo(cx - 14 * scale, cy);
        ctx.lineTo(cx - 6 * scale, cy);
        ctx.lineTo(cx - 2 * scale, cy - 9 * scale);
        ctx.lineTo(cx + 3 * scale, cy + 10 * scale);
        ctx.lineTo(cx + 7 * scale, cy - 4 * scale);
        ctx.lineTo(cx + 14 * scale, cy);
        ctx.stroke();
    } else if (type === 3) {
        // Microscope / Cell circle
        ctx.beginPath();
        ctx.arc(cx, cy, 10 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 3.8 * scale, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 4) {
        // Sun / Vitamin / Shield
        ctx.beginPath();
        ctx.arc(cx, cy, 7.5 * scale, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 8; a++) {
            const ang = (a * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * 11 * scale, cy + Math.sin(ang) * 11 * scale);
            ctx.lineTo(cx + Math.cos(ang) * 14.5 * scale, cy + Math.sin(ang) * 14.5 * scale);
            ctx.stroke();
        }
    } else {
        // Lab Flask
        ctx.beginPath();
        ctx.moveTo(cx - 4.5 * scale, cy - 12 * scale);
        ctx.lineTo(cx + 4.5 * scale, cy - 12 * scale);
        ctx.lineTo(cx + 11.5 * scale, cy + 11 * scale);
        ctx.lineTo(cx - 11.5 * scale, cy + 11 * scale);
        ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();
};

const drawLogoTile = (ctx, logoImg, x, y, w, h) => {
    if (logoImg) {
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
    const DOC_SUM_START_Y_FIRST = 446;
    const DOC_SUM_START_Y_NEXT = 318;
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

    // Formal Detailed Pathology Pages
    const DETAIL_START_Y = 582;
    const DETAIL_MAX_Y = 1320;
    const DETAIL_GROUP_TITLE_H = 44;
    const DETAIL_ROW_H = 54;

    const detailPages = [];
    let dtChunks = [];
    let dtY = DETAIL_START_Y;

    testResults.forEach((group) => {
        const params = Array.isArray(group.parameters) ? group.parameters : [];
        if (params.length === 0) return;

        const estCommentH = group.interpretation ? 130 : 24;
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
            const remainingParams = params.length - pStart;
            const maxRowsFit = Math.max(1, Math.floor((DETAIL_MAX_Y - dtY) / DETAIL_ROW_H));
            const fitsWithComment =
                remainingParams <= maxRowsFit &&
                dtY + remainingParams * DETAIL_ROW_H + estCommentH <= 1415;

            const sliceCount = fitsWithComment
                ? remainingParams
                : Math.max(1, Math.min(remainingParams, maxRowsFit));
            const slice = params.slice(pStart, pStart + sliceCount);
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
    // PAGE 1: DIABETESWALA PREMIUM COVER SHEET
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

        // Soft off-white canvas background
        ctx.fillStyle = '#fafaff';
        ctx.fillRect(0, 0, 1240, 1754);

        // Indigo Hero Band with subtle wave contours & red-600 bottom trim
        const hero = ctx.createLinearGradient(0, 0, 1240, 590);
        hero.addColorStop(0, THEME.primaryDark);
        hero.addColorStop(0.6, THEME.primary);
        hero.addColorStop(1, '#4b4eb8');
        ctx.fillStyle = hero;
        ctx.fillRect(0, 0, 1240, 590);

        drawCoverContourWaves(ctx, 'rgba(255, 255, 255, 0.08)', 590);

        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        [330, 240, 150].forEach((r) => {
            ctx.beginPath();
            ctx.arc(1140, 140, r, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
        ctx.beginPath();
        ctx.arc(1140, 140, 82, 0, Math.PI * 2);
        ctx.fill();

        // Crisp red-600 secondary accent ribbon along hero base
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(0, 583, 1240, 7);

        // Brand Logo & Top Right Smart Report Badge (red-600)
        fillShadowRoundRect(ctx, 72, 48, 128, 92, 18, '#ffffff', 'rgba(0,0,0,0.2)', 16, 4);
        drawLogoTile(ctx, activeLogo, 80, 54, 112, 80);
        write(BRAND.name, 222, 96, 42, '#ffffff', true);
        write(BRAND.tagline, 222, 128, 15, '#c7d2fe', true);

        fillShadowRoundRect(ctx, 928, 64, 240, 44, 22, THEME.secondary, 'rgba(0,0,0,0.25)', 12, 4);
        write('SMART REPORT 3.0', 1048, 93, 16, '#ffffff', true, 'center');

        // Hero Headline
        write('Take charge of', 72, 252, 74, '#ffffff', true);
        write('your sugar.', 72, 334, 74, '#ffffff', true);
        fillRoundRect(ctx, 74, 352, 130, 7, 3.5, THEME.secondary);
        write(
            'Diabetes and preventive care diagnostics, from precision lab test to guided follow-up.',
            72,
            402,
            23,
            '#e0e7ff'
        );

        // Elevated Patient Card
        fillShadowRoundRect(ctx, 72, 448, 1096, 202, 24, '#ffffff', 'rgba(41, 43, 109, 0.14)', 26, 10);
        strokeRoundRect(ctx, 72, 448, 1096, 202, 24, THEME.primaryBorder, 1.5);
        // Secondary red-600 left accent bar
        fillRoundRect(ctx, 90, 476, 7, 146, 3.5, THEME.secondary);

        write('PERSONAL HEALTH SMART REPORT, PREPARED FOR', 118, 492, 14, THEME.secondary, true);
        write(String(patient.name || 'Patient').slice(0, 34), 118, 544, 40, THEME.black, true);

        // Top-right verified badge inside patient card
        fillRoundRect(ctx, 962, 480, 176, 34, 17, THEME.normalBg);
        strokeRoundRect(ctx, 962, 480, 176, 34, 17, THEME.normalBorder, 1);
        write('● VERIFIED REPORT', 1050, 502, 13, THEME.normalGreen, true, 'center');

        ctx.strokeStyle = THEME.lightBorder;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(118, 566);
        ctx.lineTo(1138, 566);
        ctx.stroke();

        [
            ['GENDER / AGE', `${patient.gender || 'N/A'} / ${patient.age || '--'} Yrs`, 118],
            ['SAMPLE COLLECTED', formatDateSlash(reportData.sampleCollectedOn), 440],
            ['BOOKING ID', String(bookingId).slice(-24), 760]
        ].forEach(([label, value, x]) => {
            write(label, x, 594, 13, THEME.muted, true);
            write(value, x, 626, 21, THEME.dark, true);
        });

        // Services Grid
        write(`Why choose ${BRAND.name}?`, 72, 712, 30, THEME.black, true);
        drawDualAccentBar(ctx, 72, 724, 68, 26, 4);

        [
            ['Home sample collection', 'Book a test and give your sample comfortably at home.', true],
            ['Automated lab testing', 'High-precision sugar, HbA1c and preventive panels.', false],
            ['Smart Reports', 'Visual reports with out-of-range markers highlighted.', true],
            ['Trend tracking', 'Track your blood sugar and vitals cleanly over time.', false],
            ['Doctor consultations', 'Discuss results and personalized next steps easily.', true],
            ['Reports online', 'Access and share verified reports anytime online.', false]
        ].forEach(([title, desc, useRedAccent], i) => {
            const x = 72 + (i % 3) * 372;
            const y = 746 + Math.floor(i / 3) * 152;
            fillShadowRoundRect(ctx, x, y, 352, 136, 18, '#ffffff', 'rgba(15, 23, 42, 0.06)', 14, 4);
            strokeRoundRect(
                ctx,
                x,
                y,
                352,
                136,
                18,
                useRedAccent ? THEME.secondaryBorder : THEME.lightBorder,
                1.5
            );
            drawVitalIconBadge(ctx, x + 42, y + 42, 25, [2, 1, 5, 3, 4, 0][i], useRedAccent);
            write(title, x + 80, y + 49, 18, useRedAccent ? THEME.secondaryDark : THEME.primary, true);
            ctx.font = '16px Arial, sans-serif';
            wrapCanvasText(ctx, desc, 310).forEach((ln, l) =>
                write(ln, x + 20, y + 95 + l * 22, 16, THEME.text)
            );
        });

        // Education Table (American Diabetes Association diagnostic ranges)
        write('Know your sugar numbers', 72, 1094, 30, THEME.black, true);
        drawDualAccentBar(ctx, 72, 1106, 68, 26, 4);

        fillShadowRoundRect(ctx, 72, 1122, 1096, 194, 16, '#ffffff', 'rgba(15, 23, 42, 0.06)', 14, 4);
        strokeRoundRect(ctx, 72, 1122, 1096, 194, 16, THEME.lightBorder, 1.5);

        fillRoundRect(ctx, 72, 1122, 1096, 48, 12, THEME.primary);
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(72, 1152, 1096, 18);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(72, 1167, 1096, 3);

        ['Diagnostic Test', 'Normal', 'Prediabetes', 'Diabetes Range'].forEach((h, i) =>
            write(h, [98, 480, 700, 930][i], 1153, 17, '#ffffff', true)
        );
        [
            ['Fasting glucose (mg/dL)', 'Below 100', '100 to 125', '126 or above'],
            ['2-hour glucose tolerance (mg/dL)', 'Below 140', '140 to 199', '200 or above'],
            ['HbA1c (%)', 'Below 5.7', '5.7 to 6.4', '6.5 or above']
        ].forEach((row, r) => {
            const rowTop = 1170 + r * 48;
            if (r % 2 === 1) {
                ctx.fillStyle = THEME.surface;
                ctx.fillRect(74, rowTop, 1092, 46);
            }
            const y = rowTop + 30;
            write(row[0], 98, y, 17, THEME.dark, true);
            write(row[1], 480, y, 17, THEME.normalGreen, true);
            write(row[2], 700, y, 17, THEME.warnAmber, true);

            fillRoundRect(ctx, 922, rowTop + 9, 186, 28, 14, THEME.secondaryLight);
            strokeRoundRect(ctx, 922, rowTop + 9, 186, 28, 14, THEME.secondaryBorder, 1);
            write(row[3], 1015, y - 1, 15, THEME.secondary, true, 'center');
        });
        write(
            '* General adult screening ranges (ADA), not for pregnancy. Diagnosis and personal targets require physician review.',
            72,
            1342,
            14,
            THEME.muted
        );

        // Call-to-action Banner with red-600 CTA highlight & QR
        fillShadowRoundRect(ctx, 72, 1368, 1096, 288, 26, THEME.primaryDark, 'rgba(41, 43, 109, 0.2)', 22, 8);
        fillRoundRect(ctx, 72, 1368, 12, 288, 6, THEME.secondary);

        fillRoundRect(ctx, 114, 1402, 224, 30, 15, THEME.secondary);
        write('PREVENTIVE CARE PORTAL', 226, 1422, 12, '#ffffff', true, 'center');

        write('Book your next test today', 114, 1474, 36, '#ffffff', true);
        write('Consistent monitoring helps prevent complications early.', 114, 1512, 20, '#c7d2fe');

        fillRoundRect(ctx, 114, 1540, 420, 56, 28, '#ffffff');
        write(BRAND.website, 324, 1575, 22, THEME.primary, true, 'center');
        write(`Support: ${BRAND.supportEmail}`, 114, 1630, 17, '#e0e7ff');

        fillShadowRoundRect(ctx, 886, 1392, 246, 240, 20, '#ffffff', 'rgba(0,0,0,0.2)', 14, 4);
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 921, 1406, 176);
        write('Scan to visit portal', 1009, 1614, 16, THEME.secondary, true, 'center');

        // Footer
        ctx.fillStyle = THEME.lightBorder;
        ctx.fillRect(72, 1680, 1096, 1.5);
        write(`${BRAND.name} Diagnostics  •  ${String(labName).slice(0, 58)}`, 72, 1714, 15, THEME.muted);
        write(`Page 1 / ${totalPages}`, 1168, 1714, 15, THEME.primary, true, 'right');

        pageCanvases.push(canvas);
    }

    // ==============================================================
    // PAGE 2: PERSONALIZED SUMMARY & VITAL PARAMETERS
    // ==============================================================
    {
        const { canvas, ctx } = createA4Canvas();

        // Top Full-Width Indigo Header Bar + red-600 Accent Trim
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 0, 1240, 108);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(0, 108, 1240, 6);

        fillRoundRect(ctx, 44, 18, 92, 72, 14, '#ffffff');
        drawLogoTile(ctx, activeLogo, 50, 22, 80, 64);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(BRAND.name, 154, 66);

        fillRoundRect(ctx, 892, 34, 300, 42, 21, THEME.secondary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 21px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Smart Report 3.0', 1042, 62);
        ctx.textAlign = 'left';

        // Subheader Metadata Row
        ctx.fillStyle = THEME.secondary;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('HEALTH ANALYSIS', 48, 158);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.fillText('Personalized Summary & Vital Parameters', 48, 194);
        drawDualAccentBar(ctx, 48, 206, 80, 32, 4);

        ctx.textAlign = 'right';
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText(String(patient.name || 'Patient').toUpperCase(), 1192, 166);
        ctx.fillStyle = THEME.muted;
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(
            `Booking ID : ${bookingId}  |  Sample Collection : ${formatDateMonthShort(
                reportData.sampleCollectedOn
            )}`,
            1192,
            194
        );
        ctx.textAlign = 'left';

        ctx.strokeStyle = THEME.lightBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(48, 226);
        ctx.lineTo(1192, 226);
        ctx.stroke();

        // Left Greeting & Vital Count Intro
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 25px Arial, sans-serif';
        ctx.fillText(`${String(patient.name || 'Patient').toUpperCase()},`, 48, 282);

        ctx.fillStyle = THEME.text;
        ctx.font = '19px Arial, sans-serif';
        const intro1 = wrapCanvasText(
            ctx,
            'Congratulations, we have successfully completed your health diagnosis. This is an important step towards staying on top of your health and spotting areas to improve.',
            790
        );
        intro1.forEach((ln, idx) => ctx.fillText(ln, 48, 320 + idx * 29));

        const vitalItems = keyParams.slice(0, 10);
        const vitalCount = vitalItems.length || testResults.length;

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 23px Arial, sans-serif';
        ctx.fillText(
            `${vitalCount} Vital Health Parameters of a Human Body Ecosystem`,
            48,
            420
        );

        ctx.fillStyle = THEME.text;
        ctx.font = '18px Arial, sans-serif';
        const intro2 = wrapCanvasText(
            ctx,
            'Below is a snapshot of your analyzed biomarkers, highlighting normal findings alongside parameters needing clinical attention.',
            790
        );
        intro2.forEach((ln, idx) => ctx.fillText(ln, 48, 456 + idx * 27));

        // Right "Your Health Score" Card with Circular Progress Gauge
        const score = Math.max(0, Math.min(100, Number(reportData.healthScore ?? 100)));
        fillShadowRoundRect(ctx, 906, 252, 284, 266, 18, THEME.primary, 'rgba(61, 63, 150, 0.25)', 20, 8);
        fillRoundRect(ctx, 954, 240, 188, 28, 14, THEME.secondary);

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.fillText('HEALTH INDEX', 1048, 259);

        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('Your Health Score', 1048, 304);

        // Track ring
        ctx.beginPath();
        ctx.arc(1048, 392, 66, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Active score arc
        const arcColor = score >= 80 ? '#4ade80' : score >= 55 ? '#fbbf24' : '#f87171';
        ctx.beginPath();
        ctx.arc(
            1048,
            392,
            66,
            -Math.PI / 2,
            -Math.PI / 2 + (Math.PI * 2 * score) / 100
        );
        ctx.strokeStyle = arcColor;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineCap = 'butt';

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 52px Arial, sans-serif';
        ctx.fillText(String(score), 1048, 404);
        ctx.font = '16px Arial, sans-serif';
        ctx.fillStyle = '#e0e7ff';
        ctx.fillText('Out of 100', 1048, 432);

        ctx.font = 'italic 13px Arial, sans-serif';
        ctx.fillText('*Calculated from evaluated parameters', 1048, 496);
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
            const isBad = Boolean(item.isAbnormal);
            const cardX = isLeft ? 44 : 800;
            const cardW = 396;
            const cardY = 594 + slotIdx * 196;
            const cardH = 172;

            fillShadowRoundRect(
                ctx,
                cardX,
                cardY,
                cardW,
                cardH,
                16,
                isBad ? THEME.secondaryLight : '#ffffff',
                'rgba(15, 23, 42, 0.06)',
                14,
                4
            );
            strokeRoundRect(
                ctx,
                cardX,
                cardY,
                cardW,
                cardH,
                16,
                isBad ? THEME.secondaryBorder : THEME.lightBorder,
                1.5
            );
            // Status left accent bar
            fillRoundRect(
                ctx,
                cardX + 8,
                cardY + 20,
                5,
                cardH - 40,
                2.5,
                isBad ? THEME.secondary : THEME.normalGreen
            );

            const iconX = cardX + 60;
            const textX = cardX + 108;
            const maxTextW = cardW - 124;

            drawVitalIconBadge(ctx, iconX, cardY + 56, 34, idx, isBad);

            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 20px Arial, sans-serif';
            const titleLines = wrapCanvasText(
                ctx,
                item.parameterName || item.testName || 'Vital Parameter',
                maxTextW
            ).slice(0, 2);
            titleLines.forEach((ln, lIdx) => {
                ctx.fillText(ln, textX, cardY + 42 + lIdx * 24);
            });

            const valOffsetY = cardY + 48 + titleLines.length * 24;
            ctx.fillStyle = isBad ? THEME.secondaryDark : THEME.primary;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(
                `${item.testName ? `${String(item.testName).slice(0, 20)}: ` : ''}${item.value ?? '---'
                    } ${item.unit || ''}`.trim(),
                textX,
                valOffsetY
            );

            // Status Pill
            const pillY = cardY + cardH - 42;
            const pillBg = isBad ? '#ffffff' : THEME.normalBg;
            const pillBorder = isBad ? THEME.secondaryBorder : THEME.normalBorder;
            const pillFg = isBad ? THEME.secondary : THEME.normalGreen;
            const pillTxt = isBad ? '● Attention Needed' : '● Everything looks good';

            fillRoundRect(ctx, textX, pillY, 214, 26, 13, pillBg);
            strokeRoundRect(ctx, textX, pillY, 214, 26, 13, pillBorder, 1);
            ctx.fillStyle = pillFg;
            ctx.font = 'bold 13px Arial, sans-serif';
            ctx.fillText(pillTxt, textX + 12, pillY + 18);
        };

        leftItems.slice(0, 5).forEach((entry, sIdx) => drawVitalRowItem(entry, true, sIdx));
        rightItems.slice(0, 5).forEach((entry, sIdx) => drawVitalRowItem(entry, false, sIdx));

        // Bottom Full-Width Indigo Bar + red-600 top accent
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(0, 1662, 1240, 6);
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 1668, 1240, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText(`${BRAND.name}  •  ${BRAND.website}`, 48, 1718);
        ctx.textAlign = 'right';
        ctx.fillText(`Page 2 / ${totalPages}`, 1192, 1718);
        ctx.textAlign = 'left';

        pageCanvases.push(canvas);
    }

    // ==============================================================
    // DOCTOR SUMMARY PAGES
    // ==============================================================
    const drawDoctorSummaryHeader = (ctx) => {
        ctx.fillStyle = THEME.primaryTint;
        ctx.fillRect(0, 0, 1240, 140);

        drawLogoTile(ctx, activeLogo, 48, 28, 96, 68);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} `, 160, 74);
        const bw = ctx.measureText(`${BRAND.name} `).width;
        ctx.fillStyle = THEME.secondary;
        ctx.fillText('| Labs', 160 + bw, 74);

        const cols = [
            ['Patient ID', bookingId, 520],
            ['Date of Collection', formatDateSlash(reportData.sampleCollectedOn), 690],
            ['Prepared for', patient.name || 'Patient', 900],
            ['Gender/Age', `${patient.gender || '--'} / ${patient.age || '--'} Yrs`, 1044]
        ];
        cols.forEach(([lbl, val, x]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = '14px Arial, sans-serif';
            ctx.fillText(lbl, x, 50);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.fillText(String(val).slice(0, 18), x, 80);
        });

        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 138, 960, 4);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(960, 138, 280, 4);
    };

    docSummaryPages.forEach((chunks, sIdx) => {
        const { canvas, ctx } = createA4Canvas();
        const pageNum = 3 + sIdx;
        drawDoctorSummaryHeader(ctx);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText('Doctor Summary', 48, 200);
        drawDualAccentBar(ctx, 48, 212, 86, 34, 4);

        ctx.fillStyle = THEME.text;
        ctx.font = '18px Arial, sans-serif';
        ctx.fillText(
            String(allTestNames || 'Comprehensive Health Checkup With Smart Report').slice(0, 82),
            48,
            246
        );

        let y = DOC_SUM_START_Y_NEXT;
        if (sIdx === 0) {
            fillRoundRect(ctx, 48, 266, 1144, 92, 12, THEME.noteBg);
            strokeRoundRect(ctx, 48, 266, 1144, 92, 12, THEME.noteBorder, 1.2);
            fillRoundRect(ctx, 48, 266, 7, 92, 3.5, THEME.secondary);

            fillRoundRect(ctx, 72, 284, 64, 24, 12, THEME.secondary);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 13px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('NOTE', 104, 301);
            ctx.textAlign = 'left';

            ctx.font = '16px Arial, sans-serif';
            ctx.fillStyle = THEME.text;
            const nLines = wrapCanvasText(
                ctx,
                'This is an electronically generated summary of clinically significant parameters. Please read this summary in conjunction with the detailed pathology sheets and correlate clinically. Values outside reference intervals are highlighted in red.',
                1010
            );
            nLines.slice(0, 3).forEach((ln, lIdx) => ctx.fillText(ln, 152, 301 + lIdx * 23));
            y = DOC_SUM_START_Y_FIRST;
        }

        // Styled Rounded Table Header
        fillRoundRect(ctx, 48, y - 50, 1144, 44, 10, THEME.primary);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 17px Arial, sans-serif';
        ctx.fillText('Test Name', 68, y - 22);
        ctx.fillText('Result', 510, y - 22);
        ctx.fillText('Bio. Ref. Interval', 720, y - 22);
        ctx.fillText('Status', 1040, y - 22);
        y += 6;

        const colDate = formatDateMonthShort(reportData.sampleCollectedOn);

        chunks.forEach(({ testName, paramsSlice }) => {
            // Group Banner
            fillRoundRect(ctx, 48, y, 1144, 42, 8, THEME.primaryLight);
            fillRoundRect(ctx, 48, y, 6, 42, 3, THEME.primary);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.fillText(String(testName || '').slice(0, 42), 68, y + 27);

            fillRoundRect(ctx, 504, y + 8, 126, 26, 13, '#ffffff');
            ctx.fillStyle = THEME.primary;
            ctx.font = 'bold 14px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(colDate, 567, y + 26);
            ctx.textAlign = 'left';
            y += 48;

            paramsSlice.forEach((param, pIdx) => {
                const isBad = Boolean(param.isAbnormal);
                if (isBad) {
                    ctx.fillStyle = THEME.secondaryLight;
                    ctx.fillRect(48, y + 2, 1144, DOC_SUM_ROW_H - 6);
                    ctx.fillStyle = THEME.secondary;
                    ctx.fillRect(48, y + 2, 5, DOC_SUM_ROW_H - 6);
                } else if (pIdx % 2 === 1) {
                    ctx.fillStyle = THEME.surface;
                    ctx.fillRect(48, y + 2, 1144, DOC_SUM_ROW_H - 6);
                }

                ctx.fillStyle = isBad ? THEME.black : THEME.text;
                ctx.font = `${isBad ? 'bold' : ''} 18px Arial, sans-serif`.trim();
                ctx.fillText(String(param.name || '').slice(0, 36), 68, y + 39);

                ctx.fillStyle = isBad ? THEME.secondary : THEME.black;
                ctx.font = 'bold 18px Arial, sans-serif';
                ctx.fillText(`${param.value ?? '---'} ${param.unit || ''}`.trim(), 510, y + 39);

                ctx.fillStyle = THEME.text;
                ctx.font = '17px Arial, sans-serif';
                const refTxt =
                    param.minRef || param.maxRef ? `${param.minRef || '--'} - ${param.maxRef || '--'}` : 'N/A';
                ctx.fillText(refTxt, 720, y + 39);

                // Status Pill
                const stBg = isBad ? '#ffffff' : THEME.normalBg;
                const stBorder = isBad ? THEME.secondaryBorder : THEME.normalBorder;
                const stFg = isBad ? THEME.secondary : THEME.normalGreen;
                const flagPrefix = isBad
                    ? param.flag === 'High'
                        ? '▲ '
                        : param.flag === 'Low'
                            ? '▼ '
                            : '● '
                    : '● ';
                const stTxt = `${flagPrefix}${isBad ? param.flag || 'Attention' : 'Normal'}`;

                fillRoundRect(ctx, 1016, y + 16, 154, 32, 16, stBg);
                strokeRoundRect(ctx, 1016, y + 16, 154, 32, 16, stBorder, 1.2);
                ctx.fillStyle = stFg;
                ctx.font = 'bold 15px Arial, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(stTxt, 1093, y + 37);
                ctx.textAlign = 'left';

                y += DOC_SUM_ROW_H;
                ctx.strokeStyle = THEME.lightBorder;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(48, y - 2);
                ctx.lineTo(1192, y - 2);
                ctx.stroke();
            });

            y += 14;
        });

        // Footer rule
        ctx.fillStyle = THEME.lightBorder;
        ctx.fillRect(48, 1682, 1144, 1.5);
        ctx.fillStyle = THEME.muted;
        ctx.font = '14px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} Clinical Summary  •  ${BRAND.website}`, 48, 1712);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Page ${pageNum} / ${totalPages}`, 1192, 1712);
        ctx.textAlign = 'left';

        pageCanvases.push(canvas);
    });

    // ==============================================================
    // FORMAL CLINICAL LAB REPORT SHEETS
    // ==============================================================
    const drawFormalLabHeader = (ctx, groupSampleType, departmentName) => {
        // Top Dual Accent Line
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 0, 960, 6);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(960, 0, 280, 6);

        // Top Brand Header
        drawLogoTile(ctx, activeLogo, 48, 28, 108, 66);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} `, 170, 72);
        const dwW = ctx.measureText(`${BRAND.name} `).width;
        ctx.fillStyle = THEME.secondary;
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
        strokeRoundRect(ctx, 790, 32, 106, 106, 53, THEME.primary, 2.5);
        strokeRoundRect(ctx, 797, 39, 92, 92, 46, THEME.secondary, 1.2);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 14px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NABL', 843, 72);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.fillText(reportData.nablNumber || 'ACCREDITED', 843, 94);
        ctx.fillStyle = THEME.secondary;
        ctx.font = 'bold 10px Arial, sans-serif';
        ctx.fillText('CERTIFIED', 843, 112);
        ctx.textAlign = 'left';

        ctx.fillStyle = THEME.secondary;
        ctx.font = 'bold 17px Arial, sans-serif';
        ctx.fillText('Trusted Care Brand', 964, 56);
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('✓ 100% Verified Reports', 964, 86);
        ctx.fillText('✓ Automated LIMS Lab', 964, 112);

        // Order No + Barcode row
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText(`Order No : `, 52, 224);
        ctx.fillStyle = THEME.primary;
        ctx.fillText(`${bookingId}`, 136, 224);
        drawBarcodeOnCanvas(ctx, reportData.barcode || bookingId, 760, 198, 430, 36);

        // Structured Rounded Patient & Specimen Metadata Box
        fillRoundRect(ctx, 48, 240, 1144, 152, 10, THEME.surface);
        strokeRoundRect(ctx, 48, 240, 1144, 152, 10, THEME.dark, 2);
        ctx.strokeStyle = THEME.border;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(602, 252);
        ctx.lineTo(602, 380);
        ctx.stroke();

        const metaLeft = [
            ['Customer Name', patient.name || 'Patient'],
            ['Age / Gender', `${patient.age || '--'}Y / ${patient.gender || '--'}`],
            ['Lab Visit ID', bookingId],
            ['Barcode ID', reportData.barcode || bookingId],
            ['Sample Type', groupSampleType || reportData.sampleType || 'Blood']
        ];
        let my = 268;
        metaLeft.forEach(([k, v]) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = '15px Arial, sans-serif';
            ctx.fillText(k, 64, my);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(`:  ${v}`, 248, my);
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
        metaRight.forEach(([k, v], idx) => {
            ctx.fillStyle = THEME.muted;
            ctx.font = '15px Arial, sans-serif';
            ctx.fillText(k, 624, rmy);
            ctx.fillStyle = idx === 4 ? THEME.normalGreen : THEME.black;
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.fillText(`:  ${String(v).slice(0, 30)}`, 806, rmy);
            rmy += 27;
        });

        // Centered Department Heading + Panel Box
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(360, 424, 90, 3);
        ctx.fillRect(790, 424, 90, 3);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(departmentName || 'PATHOLOGY').toUpperCase(), 620, 432);

        fillRoundRect(ctx, 48, 446, 1144, 42, 8, THEME.primaryLight);
        strokeRoundRect(ctx, 48, 446, 1144, 42, 8, THEME.primaryBorder, 1.5);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText(
            String(allTestNames || 'DIAGNOSTIC PANEL').toUpperCase().slice(0, 72),
            620,
            473
        );
        ctx.textAlign = 'left';

        // 5-Column Formal Table Header
        fillRoundRect(ctx, 48, 498, 1144, 42, 8, THEME.primary);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(48, 537, 1144, 3);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('TEST NAME', 64, 525);
        ctx.fillText('RESULT', 418, 525);
        ctx.fillText('UNIT', 590, 525);
        ctx.fillText('BIO. REF. INTERVAL', 720, 525);
        ctx.fillText('METHOD', 964, 525);

        // Subtle Center Watermark
        ctx.save();
        ctx.fillStyle = 'rgba(61, 63, 150, 0.045)';
        ctx.font = 'bold 92px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(BRAND.name, 620, 960);
        ctx.restore();
    };

    const drawFormalLabFooter = (ctx, pageNum) => {
        ctx.strokeStyle = THEME.lightBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(48, 1438);
        ctx.lineTo(1192, 1438);
        ctx.stroke();

        // NABL QR
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.fillText('NABL Certificate', 52, 1460);
        strokeRoundRect(ctx, 48, 1468, 112, 112, 8, THEME.lightBorder, 1.2);
        drawQrBlock(ctx, siteQrImg, `${BRAND.websiteUrl}/nabl`, 50, 1470, 108);

        ctx.fillStyle = THEME.muted;
        ctx.font = '14px Arial, sans-serif';
        ctx.fillText('This test has been performed at', 228, 1492);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 19px Arial, sans-serif';
        ctx.fillText(labName.toUpperCase(), 228, 1520);
        ctx.fillStyle = THEME.text;
        ctx.font = '14px Arial, sans-serif';
        const addrLines = wrapCanvasText(
            ctx,
            reportData.labAddress || `${BRAND.name} Diagnostics Lab`,
            380
        ).slice(0, 2);
        addrLines.forEach((ln, idx) => ctx.fillText(ln, 228, 1546 + idx * 20));

        // Pathologist Signature + Verified Pill
        if (sigImg) {
            ctx.drawImage(sigImg, 670, 1446, 160, 62);
        } else {
            ctx.strokeStyle = THEME.primaryDark;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(680, 1496);
            ctx.quadraticCurveTo(710, 1460, 735, 1492);
            ctx.quadraticCurveTo(758, 1510, 795, 1472);
            ctx.stroke();
        }
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('Consultant Pathologist', 670, 1530);
        ctx.fillStyle = THEME.muted;
        ctx.font = '13px Arial, sans-serif';
        ctx.fillText('MBBS, MD (Pathology)', 670, 1549);

        fillRoundRect(ctx, 670, 1558, 168, 22, 11, THEME.primaryLight);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓ DIGITALLY VERIFIED', 754, 1573);
        ctx.textAlign = 'left';

        // Right QR for Digital Copy
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.fillText('Scan for digital copy', 1054, 1460);
        strokeRoundRect(ctx, 1070, 1468, 112, 112, 8, THEME.lightBorder, 1.2);
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 1072, 1470, 108);

        ctx.fillStyle = THEME.secondary;
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.fillText(
            '* Parameters outside biological reference interval are highlighted in red and bold.',
            174,
            1620
        );

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Page ${pageNum} of ${totalPages}`, 1192, 1626);
        ctx.textAlign = 'left';

        // Bottom Dual-Tone Strip
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(0, 1650, 1240, 6);
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 1656, 1240, 98);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`—  ${BRAND.name} State of the Art Diagnostics  —`, 620, 1696);
        ctx.font = '15px Arial, sans-serif';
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
            const hasGroupAbnormal = paramsSlice.some((p) => p.isAbnormal);
            fillRoundRect(ctx, 48, y - 24, 6, 28, 3, hasGroupAbnormal ? THEME.secondary : THEME.primary);
            ctx.fillStyle = THEME.black;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(group.testName || 'Laboratory Test', 64, y - 3);
            y += DETAIL_GROUP_TITLE_H;

            paramsSlice.forEach((param, pIdx) => {
                const isBad = Boolean(param.isAbnormal);
                if (isBad) {
                    ctx.fillStyle = THEME.secondaryLight;
                    ctx.fillRect(48, y - 30, 1144, DETAIL_ROW_H - 4);
                    ctx.fillStyle = THEME.secondary;
                    ctx.fillRect(48, y - 30, 4, DETAIL_ROW_H - 4);
                } else if (pIdx % 2 === 1) {
                    ctx.fillStyle = THEME.surface;
                    ctx.fillRect(48, y - 30, 1144, DETAIL_ROW_H - 4);
                }

                ctx.fillStyle = isBad ? THEME.black : THEME.text;
                ctx.font = `${isBad ? 'bold ' : ''}17px Arial, sans-serif`.trim();
                ctx.fillText(String(param.name || '').slice(0, 34), 64, y);

                ctx.fillStyle = isBad ? THEME.secondary : THEME.black;
                ctx.font = `${isBad ? 'bold ' : ''}18px Arial, sans-serif`.trim();
                const flagMarker = isBad
                    ? param.flag === 'High'
                        ? '  [H]'
                        : param.flag === 'Low'
                            ? '  [L]'
                            : '  [!]'
                    : '';
                ctx.fillText(`${param.value ?? '---'}${flagMarker}`, 418, y);

                ctx.fillStyle = THEME.black;
                ctx.font = '16px Arial, sans-serif';
                ctx.fillText(param.unit || '---', 590, y);

                const refStr =
                    param.minRef || param.maxRef ? `${param.minRef || '--'} - ${param.maxRef || '--'}` : 'N/A';
                ctx.fillText(refStr, 720, y);

                ctx.fillStyle = THEME.muted;
                ctx.font = '15px Arial, sans-serif';
                ctx.fillText(String(param.method || 'Automated').slice(0, 22), 964, y);

                y += DETAIL_ROW_H;
            });

            if (showComment && group.interpretation) {
                ctx.font = '15px Arial, sans-serif';
                const cLines = wrapCanvasText(ctx, group.interpretation, 1100).slice(0, 3);
                const boxH = 48 + cLines.length * 22;

                fillRoundRect(ctx, 48, y - 8, 1144, boxH, 10, THEME.surface);
                strokeRoundRect(ctx, 48, y - 8, 1144, boxH, 10, THEME.lightBorder, 1.2);
                fillRoundRect(
                    ctx,
                    48,
                    y - 8,
                    6,
                    boxH,
                    3,
                    hasGroupAbnormal ? THEME.secondary : THEME.primary
                );

                ctx.fillStyle = hasGroupAbnormal ? THEME.secondary : THEME.primary;
                ctx.font = 'bold 15px Arial, sans-serif';
                ctx.fillText('CLINICAL INTERPRETATION', 68, y + 18);

                ctx.font = '15px Arial, sans-serif';
                ctx.fillStyle = THEME.text;
                cLines.forEach((ln, idx) => ctx.fillText(ln, 68, y + 44 + idx * 22));
                y += boxH + 18;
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

        // Top Dual Accent Line
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(0, 0, 960, 6);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(960, 0, 280, 6);

        // Top Header
        drawLogoTile(ctx, activeLogo, 48, 32, 108, 68);
        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(`${BRAND.name} `, 170, 76);
        const dwW = ctx.measureText(`${BRAND.name} `).width;
        ctx.fillStyle = THEME.secondary;
        ctx.fillText('| Labs', 170 + dwW, 76);

        ctx.fillStyle = THEME.primary;
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(BRAND.website, 1192, 74);
        ctx.textAlign = 'left';

        // Banner Title with Dual-Tone Bars
        fillRoundRect(ctx, 180, 146, 640, 7, 3.5, THEME.primary);
        fillRoundRect(ctx, 830, 146, 230, 7, 3.5, THEME.secondary);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 33px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ENSURING ACCURACY IN EVERY SINGLE REPORT', 620, 198);

        fillRoundRect(ctx, 180, 216, 230, 7, 3.5, THEME.secondary);
        fillRoundRect(ctx, 420, 216, 640, 7, 3.5, THEME.primary);

        ctx.fillStyle = THEME.dark;
        ctx.font = 'bold 21px Arial, sans-serif';
        ctx.fillText('Following a 3-step clinical review process:', 620, 272);
        ctx.textAlign = 'left';

        // 3-Step Review Cards
        const steps = [
            ['Precision Analysis', 'Advanced automated systems analyze samples with calibrated precision.', false],
            ['Technical Review', 'Experienced lab technicians conduct comprehensive quality checks.', true],
            ['Doctor Sign-off', 'Each report undergoes medical scrutiny & validation by a pathologist.', false]
        ];
        steps.forEach(([title, desc, isRed], idx) => {
            const sx = 48 + idx * 390;
            fillShadowRoundRect(
                ctx,
                sx,
                302,
                364,
                154,
                16,
                isRed ? THEME.secondaryLight : THEME.primaryTint,
                'rgba(15, 23, 42, 0.06)',
                14,
                4
            );
            strokeRoundRect(
                ctx,
                sx,
                302,
                364,
                154,
                16,
                isRed ? THEME.secondaryBorder : THEME.primaryBorder,
                1.5
            );

            ctx.beginPath();
            ctx.arc(sx + 38, 338, 17, 0, Math.PI * 2);
            ctx.fillStyle = isRed ? THEME.secondary : THEME.primary;
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(idx + 1), sx + 38, 344);
            ctx.textAlign = 'left';

            ctx.fillStyle = isRed ? THEME.secondaryDark : THEME.primary;
            ctx.font = 'bold 19px Arial, sans-serif';
            ctx.fillText(title, sx + 66, 344);

            ctx.fillStyle = THEME.text;
            ctx.font = '15px Arial, sans-serif';
            wrapCanvasText(ctx, desc, 320).slice(0, 3).forEach((ln, lIdx) => {
                ctx.fillText(ln, sx + 22, 380 + lIdx * 23);
            });
        });

        // Specimen & Vial Audit Strip
        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('Specimen & Vial Audit', 48, 510);

        let vy = 530;
        fillRoundRect(ctx, 48, vy, 1144, 42, 8, THEME.primary);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(48, vy + 39, 1144, 3);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('TEST / SPECIMEN', 68, vy + 26);
        ctx.fillText('VIAL / TUBE TYPE', 580, vy + 26);
        ctx.fillText('QUANTITY', 920, vy + 26);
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
            ctx.fillStyle = THEME.secondaryDark;
            ctx.font = 'bold 15px Arial, sans-serif';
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
            ['Stringent quality control', 'Measures meeting international norms & NABL guidelines', false],
            ['Cutting-edge technology', 'Calibrated & well-maintained automated analyzers', true],
            ['Experienced lab staff', 'Qualified pathologists & certified technicians', false],
            ['Verified test procedures', 'Standardized protocols following CLSI guidelines', true],
            ['External assessments', 'Regular third-party proficiency assessments', false],
            ['Trained phlebotomists', 'Safe, hygienic sample collection & handling', true]
        ];
        pillars.forEach(([pt, pd, isRed], idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const px = 48 + col * 390;
            const py = qStartY + 26 + row * 114;
            fillShadowRoundRect(ctx, px, py, 364, 98, 12, '#ffffff', 'rgba(15, 23, 42, 0.05)', 12, 3);
            strokeRoundRect(ctx, px, py, 364, 98, 12, THEME.lightBorder, 1.2);
            fillRoundRect(ctx, px + 14, py + 22, 5, 22, 2.5, isRed ? THEME.secondary : THEME.primary);

            ctx.fillStyle = isRed ? THEME.secondaryDark : THEME.primary;
            ctx.font = 'bold 17px Arial, sans-serif';
            ctx.fillText(pt, px + 28, py + 38);
            ctx.fillStyle = THEME.text;
            ctx.font = '14px Arial, sans-serif';
            wrapCanvasText(ctx, pd, 322).slice(0, 2).forEach((ln, lIdx) => {
                ctx.fillText(ln, px + 18, py + 64 + lIdx * 19);
            });
        });

        // End of Report + Official Disclaimer Box
        const endY = qStartY + 282;
        ctx.fillStyle = THEME.primary;
        ctx.fillRect(48, endY - 7, 410, 2);
        ctx.fillStyle = THEME.secondary;
        ctx.fillRect(782, endY - 7, 410, 2);

        ctx.fillStyle = THEME.black;
        ctx.font = 'bold 21px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('*** End Of Report ***', 620, endY);
        ctx.textAlign = 'left';

        const discY = endY + 20;
        fillRoundRect(ctx, 48, discY, 1144, 240, 12, THEME.surface);
        strokeRoundRect(ctx, 48, discY, 1144, 240, 12, THEME.border, 1.4);
        fillRoundRect(ctx, 48, discY, 7, 240, 3.5, THEME.secondary);

        ctx.fillStyle = THEME.secondary;
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('IMPORTANT CLINICAL DISCLAIMER:', 70, discY + 28);

        const disclaimers = [
            `1. The reported results are for diagnostic review and must be clinically correlated by your physician. Contact: ${BRAND.supportEmail}.`,
            '2. Tests are performed on the specimen identified to the patient named; verification was confirmed at sample collection.',
            '3. Results apply to the given specimen only and may vary slightly across laboratories due to biological & methodological variation.',
            '4. Patient details with notifiable findings may be communicated to regulatory health authorities as required by law.',
            '5. Samples may be used for internal quality control & verification within the testing scope of the laboratory.',
            '6. This report is intended for medical diagnosis and follow-up care only, not for medico-legal proceedings.'
        ];
        ctx.font = '13.5px Arial, sans-serif';
        ctx.fillStyle = THEME.text;
        let dLineY = discY + 52;
        disclaimers.forEach((d) => {
            wrapCanvasText(ctx, d, 1102).forEach((ln) => {
                ctx.fillText(ln, 70, dLineY);
                dLineY += 21;
            });
            dLineY += 3;
        });

        // Care Contact Footer
        fillShadowRoundRect(ctx, 48, 1528, 1144, 98, 18, THEME.primary, 'rgba(61, 63, 150, 0.2)', 16, 6);
        fillRoundRect(ctx, 48, 1528, 10, 98, 5, THEME.secondary);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 21px Arial, sans-serif';
        ctx.fillText(`Have concerns regarding the report? Visit ${BRAND.website}`, 82, 1570);
        ctx.fillStyle = '#e0e7ff';
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(`Email: ${BRAND.supportEmail}  •  Lab: ${labName}`, 82, 1600);

        fillRoundRect(ctx, 1082, 1536, 82, 82, 10, '#ffffff');
        drawQrBlock(ctx, siteQrImg, BRAND.websiteUrl, 1086, 1540, 74);

        ctx.fillStyle = THEME.primary;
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
                        <div className="w-10 h-10 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shrink-0 ring-2 ring-red-600/30">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-black text-slate-900">
                                    {BRAND.name} Smart Report 3.0
                                </h3>
                                <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wide">
                                    LIMS
                                </span>
                            </div>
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
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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
                                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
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
                                                <span className="text-red-600 font-bold">
                                                    {
                                                        (reportSummaryData.keyParametersSummary || []).filter((k) => k.isAbnormal)
                                                            .length
                                                    }{' '}
                                                    flagged Concern
                                                </span>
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
                                                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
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
                                                        <span className="px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-600 text-[10px] font-bold">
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
                                                                    className={abnormal ? 'bg-red-50/50' : 'hover:bg-slate-50/60'}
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
                                                                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-600 shrink-0">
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
                                                                                    ? 'border-red-500 bg-red-50 text-red-600'
                                                                                    : 'border-slate-200 bg-white text-slate-900 focus:border-[#3d3f96]'
                                                                                    }`}
                                                                            />
                                                                            {abnormal && (
                                                                                <AlertTriangle
                                                                                    size={14}
                                                                                    className="text-red-600 shrink-0"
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
                                                                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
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
                                        className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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