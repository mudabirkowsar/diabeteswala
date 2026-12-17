"use client";

import React, { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const STICKER_SIZES = {
    '50x25': { label: '50mm × 25mm (Standard Vial)', widthMm: 50, heightMm: 25 },
    '50x30': { label: '50mm × 30mm (Medium Vial)', widthMm: 50, heightMm: 30 },
    '75x50': { label: '75mm × 50mm (Large Container)', widthMm: 75, heightMm: 50 }
};

const escapeHtml = (str) =>
    String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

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

export default function Sticker({
    isOpen,
    onClose,
    stickers = [],
    patient = {},
    bookingId = 'LAB',
    formattedToken = '',
    sampleCollectedAt = null
}) {
    const [stickerSize, setStickerSize] = useState('50x25');
    const [stickerCopies, setStickerCopies] = useState(1);

    if (!isOpen) return null;

    const patientName = patient.patientName || patient.name || 'Patient';
    const age = patient.patientAge || patient.age || '';
    const gender = patient.gender ? String(patient.gender).charAt(0).toUpperCase() : '';
    const ageGender = [age ? `${age}Y` : '', gender].filter(Boolean).join('/');
    const resolvedBookingId = bookingId || 'LAB';

    const handlePrintStickers = () => {
        if (!stickers.length) return;

        const preset = STICKER_SIZES[stickerSize] || STICKER_SIZES['50x25'];
        const isLarge = stickerSize === '75x50';

        const collectedDateStr = sampleCollectedAt
            ? new Date(sampleCollectedAt).toLocaleString('en-IN', {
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
        stickers.forEach((sample, idx) => {
            for (let c = 0; c < copies; c++) {
                expandedStickers.push({
                    ...sample,
                    _barcodeSeed: `${resolvedBookingId}-${idx + 1}`
                });
            }
        });

        const stickerCardsHtml = expandedStickers
            .map(
                (s) => `
      <div class="sticker">
        <div class="row-top">
          <span class="booking">#${escapeHtml(resolvedBookingId)}${formattedToken ? ` • ${escapeHtml(formattedToken)}` : ''}</span>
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
          <title>Vial Stickers - #${escapeHtml(resolvedBookingId)}</title>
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

    return (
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
                        onClick={onClose}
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
                    {stickers.map((s, idx) => (
                        <div
                            key={idx}
                            className="w-56 bg-white border border-slate-800 rounded-md p-2 text-black shadow-sm flex flex-col justify-between gap-1 font-sans"
                        >
                            <div className="flex items-center justify-between text-[9px] font-bold border-b border-black pb-0.5">
                                <span>
                                    #{resolvedBookingId}
                                    {formattedToken ? ` • ${formattedToken}` : ''}
                                </span>
                                <span className="text-[8px]">
                                    {sampleCollectedAt
                                        ? new Date(sampleCollectedAt).toLocaleDateString()
                                        : new Date().toLocaleDateString()}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-1 text-[10px] font-extrabold">
                                <span className="truncate">{patientName}</span>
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
                                    __html: generateBarcodeSvg(`${resolvedBookingId}-${idx + 1}`)
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500">
                        Total stickers to print: <strong>{stickers.length * stickerCopies}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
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
    );
}