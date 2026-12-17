"use client";

import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';

export default function PharmacySticker({ order, onBack }) {
    if (!order) return null;

    const {
        orderId: trackingId = "ORD-00000",
        orderType = "General",
        deliveryOTP,
        customer,
        deliveryAddress,
        items = [],
        billSummary,
        paymentMethod = "Online",
        paymentStatus = "Paid",
        timing,
        appointmentTime,
        appointmentDate,
        timestamps
    } = order;

    const isCod = paymentMethod?.toLowerCase() === 'cod' || paymentMethod?.toLowerCase() === 'cash on delivery';
    const totalPayable = billSummary?.totalAmount || order.totalAmount || 0;

    const formattedAddress = [
        deliveryAddress?.houseNo,
        deliveryAddress?.sector,
        deliveryAddress?.landmark,
        deliveryAddress?.city,
        deliveryAddress?.state
    ].filter(Boolean).join(", ");

    const orderDate = new Date(timestamps?.createdAt || appointmentDate || Date.now()).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    // --- Isolated Print Engine (Zero Tailwind Dependency) ---
    const handlePrint = () => {
        const printWindow = window.open('', '_blank', 'width=500,height=720');
        if (!printWindow) {
            window.print();
            return;
        }

        const logoUrl = `${window.location.origin}/logo/diabeteslogo.png`;

        const itemsRows = (items || []).map((it, idx) => `
            <tr>
                <td style="padding: 3px 4px; border-bottom: 1px solid #e2e8f0; font-size: 10px; font-weight: 600; color: #1e293b;">
                    ${idx + 1}. ${it.name}
                </td>
                <td style="padding: 3px 4px; border-bottom: 1px solid #e2e8f0; font-size: 10px; font-weight: 800; text-align: center; color: #0f172a;">
                    x${it.quantity || 1}
                </td>
            </tr>
        `).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Shipping-Label-${trackingId}</title>
                <style>
                    @page {
                        size: 100mm 150mm;
                        margin: 4mm;
                    }
                    * {
                        box-sizing: border-box;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                        color: #0f172a;
                        background: #fff;
                        display: flex;
                        justify-content: center;
                    }
                    .sticker-card {
                        width: 92mm;
                        max-width: 92mm;
                        border: 2px solid #000;
                        border-radius: 8px;
                        padding: 10px 12px;
                        margin: 0 auto;
                        background: #fff;
                        page-break-inside: avoid;
                    }
                    .header-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        border-bottom: 2px solid #000;
                        padding-bottom: 8px;
                    }
                    .brand-box {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .brand-logo {
                        width: 44px !important;
                        height: 44px !important;
                        max-width: 44px !important;
                        max-height: 44px !important;
                        object-fit: contain !important;
                    }
                    .brand-title {
                        font-size: 14px;
                        font-weight: 900;
                        color: #3d3f96;
                        margin: 0;
                        line-height: 1.1;
                    }
                    .brand-sub {
                        font-size: 8px;
                        font-weight: 800;
                        color: #64748b;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }
                    .pay-badge {
                        border: 2px solid #000;
                        border-radius: 4px;
                        padding: 3px 6px;
                        text-align: center;
                        min-width: 80px;
                    }
                    .badge-prepaid {
                        background: #000;
                        color: #fff;
                    }
                    .badge-cod {
                        background: #fef2f2;
                        border-color: #dc2626;
                        color: #b91c1c;
                    }
                    .barcode-container {
                        text-align: center;
                        border-bottom: 2px solid #000;
                        padding: 6px 0;
                    }
                    .tracking-text {
                        font-family: monospace;
                        font-size: 15px;
                        font-weight: 900;
                        letter-spacing: 2px;
                        margin: 0;
                    }
                    .barcode-svg {
                        width: 100%;
                        height: 36px;
                        max-width: 260px;
                        margin: 3px auto;
                        display: block;
                    }
                    .meta-row {
                        display: flex;
                        justify-content: space-between;
                        font-size: 9.5px;
                        font-weight: 700;
                        color: #475569;
                    }
                    .grid-two {
                        display: flex;
                        gap: 8px;
                        margin: 8px 0;
                    }
                    .box-half {
                        flex: 1;
                        border: 1.5px solid #000;
                        border-radius: 6px;
                        padding: 4px 6px;
                        text-align: center;
                        background: #f8fafc;
                    }
                    .box-label {
                        font-size: 8px;
                        font-weight: 800;
                        text-transform: uppercase;
                        color: #64748b;
                        display: block;
                    }
                    .box-value {
                        font-size: 15px;
                        font-weight: 900;
                        font-family: monospace;
                        display: block;
                        line-height: 1.2;
                    }
                    .box-otp {
                        color: #3d3f96;
                    }
                    .section-label {
                        font-size: 8.5px;
                        font-weight: 900;
                        color: #64748b;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-bottom: 2px;
                    }
                    .customer-section {
                        border-top: 1.5px solid #000;
                        padding-top: 6px;
                    }
                    .customer-name {
                        font-size: 13px;
                        font-weight: 900;
                        color: #000;
                        margin: 0 0 2px 0;
                    }
                    .customer-address {
                        font-size: 10.5px;
                        font-weight: 600;
                        line-height: 1.35;
                        color: #1e293b;
                        margin: 0 0 4px 0;
                    }
                    .phone-highlight {
                        font-size: 11px;
                        font-weight: 900;
                    }
                    .table-items {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 6px;
                    }
                    .table-items th {
                        font-size: 8.5px;
                        font-weight: 900;
                        text-transform: uppercase;
                        border-top: 1px solid #000;
                        border-bottom: 1px solid #000;
                        padding: 3px 4px;
                        text-align: left;
                    }
                    .warning-badge {
                        border: 1px solid #000;
                        background: #fffbeb;
                        padding: 4px 6px;
                        border-radius: 4px;
                        font-size: 8.5px;
                        font-weight: 800;
                        color: #78350f;
                        margin: 6px 0;
                        display: flex;
                        align-items: center;
                        gap: 4px;
                    }
                    .seller-section {
                        border-top: 1.5px solid #000;
                        padding-top: 5px;
                        font-size: 8px;
                        color: #475569;
                        line-height: 1.3;
                    }
                </style>
            </head>
            <body>
                <div class="sticker-card">
                    
                    <!-- 1. Header: Logo, Brand & Payment Badge -->
                    <div class="header-row">
                        <div class="brand-box">
                            <img src="${logoUrl}" class="brand-logo" alt="Diabeteswala" onerror="this.style.display='none'" />
                            <div>
                                <h1 class="brand-title">DIABETESWALA</h1>
                                <span class="brand-sub">EXPRESS PHARMACY DISPATCH</span>
                            </div>
                        </div>

                        ${isCod ? `
                            <div class="pay-badge badge-cod">
                                <span style="font-size: 8px; font-weight: 900; display: block;">CASH ON DELIVERY</span>
                                <span style="font-size: 11px; font-weight: 900; display: block;">COLLECT ₹${totalPayable}</span>
                            </div>
                        ` : `
                            <div class="pay-badge badge-prepaid">
                                <span style="font-size: 9px; font-weight: 900; letter-spacing: 0.5px; display: block;">PREPAID</span>
                                <span style="font-size: 8px; font-weight: 700; display: block;">NO CASH DUE</span>
                            </div>
                        `}
                    </div>

                    <!-- 2. Barcode & Routing Tracking -->
                    <div class="barcode-container">
                        <p style="font-size: 8.5px; font-weight: 800; text-transform: uppercase; color: #64748b; margin: 0 0 2px 0;">
                            Courier Routing Tracking ID
                        </p>
                        <p class="tracking-text">${trackingId}</p>

                        <!-- Crisp Vector SVG Barcode -->
                        <svg class="barcode-svg" viewBox="0 0 200 40" preserveAspectRatio="none">
                            <rect x="0" y="0" width="3" height="40" fill="#000" />
                            <rect x="5" y="0" width="2" height="40" fill="#000" />
                            <rect x="9" y="0" width="5" height="40" fill="#000" />
                            <rect x="16" y="0" width="2" height="40" fill="#000" />
                            <rect x="20" y="0" width="4" height="40" fill="#000" />
                            <rect x="26" y="0" width="2" height="40" fill="#000" />
                            <rect x="30" y="0" width="6" height="40" fill="#000" />
                            <rect x="38" y="0" width="3" height="40" fill="#000" />
                            <rect x="43" y="0" width="2" height="40" fill="#000" />
                            <rect x="47" y="0" width="5" height="40" fill="#000" />
                            <rect x="54" y="0" width="3" height="40" fill="#000" />
                            <rect x="59" y="0" width="6" height="40" fill="#000" />
                            <rect x="67" y="0" width="2" height="40" fill="#000" />
                            <rect x="71" y="0" width="4" height="40" fill="#000" />
                            <rect x="77" y="0" width="3" height="40" fill="#000" />
                            <rect x="82" y="0" width="5" height="40" fill="#000" />
                            <rect x="89" y="0" width="2" height="40" fill="#000" />
                            <rect x="93" y="0" width="4" height="40" fill="#000" />
                            <rect x="99" y="0" width="3" height="40" fill="#000" />
                            <rect x="104" y="0" width="5" height="40" fill="#000" />
                            <rect x="111" y="0" width="2" height="40" fill="#000" />
                            <rect x="115" y="0" width="6" height="40" fill="#000" />
                            <rect x="123" y="0" width="3" height="40" fill="#000" />
                            <rect x="128" y="0" width="2" height="40" fill="#000" />
                            <rect x="132" y="0" width="5" height="40" fill="#000" />
                            <rect x="139" y="0" width="4" height="40" fill="#000" />
                            <rect x="145" y="0" width="2" height="40" fill="#000" />
                            <rect x="149" y="0" width="6" height="40" fill="#000" />
                            <rect x="157" y="0" width="3" height="40" fill="#000" />
                            <rect x="162" y="0" width="4" height="40" fill="#000" />
                            <rect x="168" y="0" width="2" height="40" fill="#000" />
                            <rect x="172" y="0" width="5" height="40" fill="#000" />
                            <rect x="179" y="0" width="3" height="40" fill="#000" />
                            <rect x="184" y="0" width="2" height="40" fill="#000" />
                            <rect x="188" y="0" width="4" height="40" fill="#000" />
                            <rect x="194" y="0" width="3" height="40" fill="#000" />
                            <rect x="198" y="0" width="2" height="40" fill="#000" />
                        </svg>

                        <div class="meta-row">
                            <span>Order Type: <strong>${orderType}</strong></span>
                            <span>Date: <strong>${orderDate}</strong></span>
                        </div>
                    </div>

                    <!-- 3. Sort PIN & Delivery OTP -->
                    <div class="grid-two">
                        <div class="box-half">
                            <span class="box-label">SORT PIN CODE</span>
                            <span class="box-value">${deliveryAddress?.pincode || "302001"}</span>
                        </div>
                        <div class="box-half">
                            <span class="box-label">DELIVERY OTP</span>
                            <span class="box-value box-otp">${deliveryOTP || "----"}</span>
                        </div>
                    </div>

                    <!-- 4. DELIVER TO (Customer Address) -->
                    <div class="customer-section">
                        <div class="section-label">DELIVER TO (CUSTOMER):</div>
                        <p class="customer-name">${customer?.name || deliveryAddress?.name || "Customer"}</p>
                        <p class="customer-address">${formattedAddress || "Address on file"}</p>
                        <p style="margin: 0; font-size: 11px;">
                            Phone: <strong class="phone-highlight">${customer?.phone || deliveryAddress?.phone || "N/A"}</strong>
                        </p>
                    </div>

                    <!-- 5. Package Items Checklist -->
                    <table class="table-items">
                        <thead>
                            <tr>
                                <th>Item Description</th>
                                <th style="text-align: center; width: 40px;">Qty</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>

                    <!-- 6. Fragile / Temperature Warning -->
                    <div class="warning-badge">
                        <span>⚠️ FRAGILE MEDICINES: Store away from heat and direct sunlight.</span>
                    </div>

                    <!-- 7. RETURN TO (Pharmacy Info) -->
                    <div class="seller-section">
                        <strong style="color: #000; text-transform: uppercase;">Return If Undelivered (Licensed Pharmacy):</strong><br/>
                        Diabeteswala Partner Licensed Pharmacy | Mohali, Punjab<br/>
                        Support: +91 8930547084 | Dispensed under Registered Pharmacist
                    </div>

                </div>

                <script>
                    window.onload = function() {
                        window.focus();
                        window.print();
                        window.close();
                    };
                </script>
            </body>
            </html>
        `;

        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
    };

    return (
        <div className="min-h-screen bg-slate-100 py-6 px-3 sm:px-6 text-slate-900 antialiased select-none">
            <div className="max-w-md mx-auto space-y-4">

                {/* --- Top Action Toolbar --- */}
                <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <button
                        onClick={onBack}
                        className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                        <ArrowLeft size={16} />
                        <span>Back to Order</span>
                    </button>

                    <button
                        onClick={handlePrint}
                        className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                        <Printer size={15} />
                        <span>Print Shipping Sticker</span>
                    </button>
                </div>

                {/* --- In-App Preview Card (Mirrors the Print Output) --- */}
                <div className="bg-white border-2 border-slate-900 rounded-2xl p-4 shadow-xl font-sans max-w-[380px] mx-auto space-y-3">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2.5">
                        <div className="flex items-center gap-2">
                            <img
                                src="/logo/diabeteslogo.png"
                                alt="Logo"
                                className="w-10 h-10 object-contain max-w-[40px] max-h-[40px]"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                            <div>
                                <h1 className="text-sm font-black text-[#3d3f96] tracking-tight leading-none">
                                    DIABETESWALA
                                </h1>
                                <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">
                                    EXPRESS PHARMACY DISPATCH
                                </span>
                            </div>
                        </div>

                        {/* Prepaid vs COD Badge */}
                        <div>
                            {isCod ? (
                                <div className="border-2 border-red-600 bg-red-50 text-red-700 px-2 py-0.5 rounded text-center">
                                    <span className="block text-[8px] font-bold uppercase">COD</span>
                                    <span className="block text-[11px] font-black">₹{totalPayable}</span>
                                </div>
                            ) : (
                                <div className="border-2 border-slate-900 bg-slate-900 text-white px-2 py-0.5 rounded text-center">
                                    <span className="block text-[8px] font-black uppercase tracking-wider">PREPAID</span>
                                    <span className="block text-[8px] font-bold">NO CASH DUE</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Barcode & Tracking ID */}
                    <div className="text-center border-b-2 border-slate-900 pb-2">
                        <p className="text-[8.5px] font-bold text-slate-500 uppercase tracking-widest">
                            Courier Routing Tracking ID
                        </p>
                        <p className="font-mono text-base font-black tracking-widest text-slate-900 my-0.5">
                            {trackingId}
                        </p>

                        {/* High-Resolution Vector SVG Barcode */}
                        <svg className="w-full h-8 max-w-[260px] mx-auto my-1" viewBox="0 0 200 40" preserveAspectRatio="none">
                            <rect x="0" y="0" width="3" height="40" fill="#000" />
                            <rect x="5" y="0" width="2" height="40" fill="#000" />
                            <rect x="9" y="0" width="5" height="40" fill="#000" />
                            <rect x="16" y="0" width="2" height="40" fill="#000" />
                            <rect x="20" y="0" width="4" height="40" fill="#000" />
                            <rect x="26" y="0" width="2" height="40" fill="#000" />
                            <rect x="30" y="0" width="6" height="40" fill="#000" />
                            <rect x="38" y="0" width="3" height="40" fill="#000" />
                            <rect x="43" y="0" width="2" height="40" fill="#000" />
                            <rect x="47" y="0" width="5" height="40" fill="#000" />
                            <rect x="54" y="0" width="3" height="40" fill="#000" />
                            <rect x="59" y="0" width="6" height="40" fill="#000" />
                            <rect x="67" y="0" width="2" height="40" fill="#000" />
                            <rect x="71" y="0" width="4" height="40" fill="#000" />
                            <rect x="77" y="0" width="3" height="40" fill="#000" />
                            <rect x="82" y="0" width="5" height="40" fill="#000" />
                            <rect x="89" y="0" width="2" height="40" fill="#000" />
                            <rect x="93" y="0" width="4" height="40" fill="#000" />
                            <rect x="99" y="0" width="3" height="40" fill="#000" />
                            <rect x="104" y="0" width="5" height="40" fill="#000" />
                            <rect x="111" y="0" width="2" height="40" fill="#000" />
                            <rect x="115" y="0" width="6" height="40" fill="#000" />
                            <rect x="123" y="0" width="3" height="40" fill="#000" />
                            <rect x="128" y="0" width="2" height="40" fill="#000" />
                            <rect x="132" y="0" width="5" height="40" fill="#000" />
                            <rect x="139" y="0" width="4" height="40" fill="#000" />
                            <rect x="145" y="0" width="2" height="40" fill="#000" />
                            <rect x="149" y="0" width="6" height="40" fill="#000" />
                            <rect x="157" y="0" width="3" height="40" fill="#000" />
                            <rect x="162" y="0" width="4" height="40" fill="#000" />
                            <rect x="168" y="0" width="2" height="40" fill="#000" />
                            <rect x="172" y="0" width="5" height="40" fill="#000" />
                            <rect x="179" y="0" width="3" height="40" fill="#000" />
                            <rect x="184" y="0" width="2" height="40" fill="#000" />
                            <rect x="188" y="0" width="4" height="40" fill="#000" />
                            <rect x="194" y="0" width="3" height="40" fill="#000" />
                            <rect x="198" y="0" width="2" height="40" fill="#000" />
                        </svg>

                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold px-1 mt-0.5">
                            <span>Order Type: <strong>{orderType}</strong></span>
                            <span>Date: <strong>{orderDate}</strong></span>
                        </div>
                    </div>

                    {/* PIN & OTP Row */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="border-2 border-slate-900 bg-slate-50 p-1.5 rounded-lg text-center">
                            <span className="block text-[8px] font-black uppercase text-slate-500">SORT PIN CODE</span>
                            <span className="block text-base font-black tracking-wider text-slate-900 font-mono">
                                {deliveryAddress?.pincode || "302001"}
                            </span>
                        </div>

                        <div className="border-2 border-slate-900 bg-slate-50 p-1.5 rounded-lg text-center">
                            <span className="block text-[8px] font-black uppercase text-slate-500">DELIVERY OTP</span>
                            <span className="block text-base font-black tracking-wider text-[#3d3f96] font-mono">
                                {deliveryOTP || "----"}
                            </span>
                        </div>
                    </div>

                    {/* DELIVER TO (Customer) */}
                    <div className="border-t-2 border-slate-900 pt-2 space-y-0.5">
                        <span className="text-[8.5px] font-black uppercase tracking-wider text-slate-500 block">
                            DELIVER TO (CUSTOMER):
                        </span>
                        <p className="text-xs font-black text-slate-900 leading-tight">
                            {customer?.name || deliveryAddress?.name || "Customer"}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-800 leading-snug">
                            {formattedAddress || "Address on file"}
                        </p>
                        <p className="text-[11px] font-bold text-slate-900 pt-0.5">
                            Phone: <span className="font-mono font-black">{customer?.phone || deliveryAddress?.phone || "N/A"}</span>
                        </p>
                    </div>

                    {/* Checklist of Medicines */}
                    <div className="border-t border-slate-300 pt-1.5">
                        <table className="w-full text-left text-[10px]">
                            <thead>
                                <tr className="border-b border-slate-900 font-black text-slate-700 uppercase">
                                    <th className="py-0.5">Item Description</th>
                                    <th className="py-0.5 text-center w-10">Qty</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                                {items.map((it, idx) => (
                                    <tr key={idx}>
                                        <td className="py-0.5 truncate max-w-[200px]">{it.name}</td>
                                        <td className="py-0.5 text-center font-bold">x{it.quantity}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Fragile Notice */}
                    <div className="border border-slate-900 bg-amber-50 rounded-lg p-1.5 text-[8.5px] text-slate-900 font-bold leading-tight">
                        ⚠️ FRAGILE MEDICINES: Store in cool, dry conditions away from heat and direct sunlight.
                    </div>

                    {/* Seller / Return Section */}
                    <div className="border-t-2 border-slate-900 pt-1.5 text-[8px] text-slate-600 leading-tight">
                        <span className="font-black text-slate-900 uppercase block">
                            Return If Undelivered (Licensed Pharmacy):
                        </span>
                        <p className="font-bold text-slate-800">
                            Diabeteswala Partner Licensed Pharmacy
                        </p>
                        <p>Mohali, Punjab | Support: +91 8930547084 | Regd. Pharmacist Dispensed</p>
                    </div>

                </div>

            </div>
        </div>
    );
}