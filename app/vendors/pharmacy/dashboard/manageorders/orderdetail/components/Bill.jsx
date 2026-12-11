"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Printer,
    Download,
    RefreshCw,
    Loader2,
    AlertCircle
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import PharmacyAPI from '../../../../../../services/PharmacyVendorAPI';

// Base Media Server Helper
const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";

const getMediaUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }
    const cleanPath = path.startsWith("/") ? path.substring(1) : path;
    return `${BASE_SERVER_URL}/${cleanPath}`;
};

export default function Bill({ orderId: propOrderId, onBack }) {
    const params = useParams();
    const router = useRouter();
    const orderId = propOrderId || params?.id;

    const [invoiceData, setInvoiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [downloading, setDownloading] = useState(false);

    // Fetch Invoice JSON or Auto-Generate if not created yet
    const fetchInvoice = async () => {
        if (!orderId) return;
        setLoading(true);
        try {
            const res = await PharmacyAPI.getPharmacyOrderInvoiceDetails(orderId);
            if (res && res.success && res.data) {
                setInvoiceData(res.data);
            } else {
                await generateBillSilently();
            }
        } catch (err) {
            // If invoice not generated yet (404), generate it now
            if (err?.response?.status === 404) {
                await generateBillSilently();
            } else {
                console.error("Failed to fetch invoice details:", err);
                toast.error(err?.response?.data?.message || "Failed to load invoice details.");
            }
        } finally {
            setLoading(false);
        }
    };

    const generateBillSilently = async () => {
        try {
            setGenerating(true);
            const res = await PharmacyAPI.generatePharmacyOrderBill(orderId);
            if (res && res.success) {
                setInvoiceData(res.data);
                toast.success("Tax Invoice bill generated successfully!");
            }
        } catch (err) {
            console.error("Failed to generate bill:", err);
            toast.error(err?.response?.data?.message || "Could not generate invoice. Check pharmacy signature & GST details.");
        } finally {
            setGenerating(false);
        }
    };

    useEffect(() => {
        fetchInvoice();
    }, [orderId]);

    // Native Browser Print (Hides buttons via print CSS)
    const handlePrint = () => {
        window.print();
    };

    // Download Native PDF Stream from Server
    const handleDownloadPdf = async () => {
        if (!orderId) return;
        setDownloading(true);
        try {
            const blobData = await PharmacyAPI.downloadPharmacyOrderInvoicePdf(orderId);
            const blob = new Blob([blobData], { type: 'application/pdf' });
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `Invoice-${invoiceData?.invoiceNumber || orderId}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(downloadUrl);
            toast.success("Invoice PDF downloaded successfully!");
        } catch (err) {
            console.error("Error downloading PDF:", err);
            toast.error(err?.response?.data?.message || "Failed to download invoice PDF.");
        } finally {
            setDownloading(false);
        }
    };

    const handleBackNavigation = () => {
        if (onBack) {
            onBack();
        } else {
            router.back();
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-600">
                <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={40} />
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading Tax Invoice...</p>
            </div>
        );
    }

    if (!invoiceData) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <AlertCircle size={48} className="text-rose-500 mb-3" />
                <h2 className="text-xl font-black text-slate-800">Invoice Not Available</h2>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    The invoice could not be generated. Please make sure pharmacy compliance and signatures are approved.
                </p>
                <div className="flex items-center gap-3 mt-4">
                    <button
                        onClick={handleBackNavigation}
                        className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-100"
                    >
                        Back
                    </button>
                    <button
                        onClick={generateBillSilently}
                        disabled={generating}
                        className="px-4 py-2 bg-[#3d3f96] text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-[#2d2f75] flex items-center gap-1.5"
                    >
                        {generating && <Loader2 size={13} className="animate-spin" />}
                        <span>Try Generate Again</span>
                    </button>
                </div>
            </div>
        );
    }

    const {
        invoiceNumber,
        invoiceMeta,
        sellerPharmacy,
        customer,
        items = [],
        gstBreakdown = [],
        billSummary,
        termsAndConditions = [],
        platformDisclaimer,
        signatory
    } = invoiceData;

    const signatureUrl = getMediaUrl(signatory?.signatureImage || sellerPharmacy?.signatureImage);

    return (
        <div className="min-h-screen text-slate-900 antialiased print:p-0 print:bg-white select-none">
            <Toaster position="top-right" />

            {/* Print Stylesheet */}
            <style jsx global>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 10mm;
                    }
                    body {
                        background: #fff !important;
                        padding: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-invoice-card {
                        border: 1.5px solid #111827 !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        max-width: 100% !important;
                        padding: 20px !important;
                    }
                }
            `}</style>

            <div className="max-w-4xl mx-auto space-y-4">

                {/* --- TOP TOOLBAR (Hidden in Print) --- */}
                <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <button
                        onClick={handleBackNavigation}
                        className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                        <ArrowLeft size={16} />
                        <span>Back to Order</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            disabled={generating}
                            onClick={generateBillSilently}
                            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            title="Regenerate invoice from latest data"
                        >
                            <RefreshCw size={14} className={generating ? "animate-spin" : ""} />
                            <span>Regenerate</span>
                        </button>

                        <button
                            disabled={downloading}
                            onClick={handleDownloadPdf}
                            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                            <span>Download PDF</span>
                        </button>

                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                            <Printer size={14} />
                            <span>Print Invoice</span>
                        </button>
                    </div>
                </div>

                {/* --- A4 INVOICE SHEET CONTAINER --- */}
                <div className="print-invoice-card bg-white border-2 border-slate-900 rounded-3xl p-6 sm:p-9 shadow-xl max-w-4xl mx-auto space-y-5 text-slate-800">

                    {/* 1. Header with Logo, Diabeteswala Platform & Invoice Title */}
                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                        <div className="flex items-center gap-3.5">
                            <img
                                src="/logo/diabeteslogo.png"
                                alt="Diabeteswala Logo"
                                className="w-14 h-14 object-contain"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                            <div>
                                <h1 className="text-2xl font-black text-[#3d3f96] tracking-tight">DIABETESWALA</h1>
                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                                    FACILITATED BY DIABETESWALA PLATFORM
                                </p>
                            </div>
                        </div>

                        <div className="text-right">
                            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                                TAX INVOICE / RETAIL BILL
                            </h2>
                            <div className="inline-block mt-1 px-3 py-1 border border-slate-900 rounded-md font-mono font-bold text-xs">
                                Invoice #: {invoiceNumber || orderId}
                            </div>
                        </div>
                    </div>

                    {/* 2. Dispensed By (Pharmacy) & Billed To (Customer) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        {/* Left Card: Seller Pharmacy */}
                        <div className="border border-slate-300 rounded-xl p-3.5 space-y-1 text-xs">
                            <h4 className="font-black text-[#3d3f96] text-[10px] uppercase tracking-wide">
                                DISPENSED &amp; SOLD BY (SELLER PHARMACY)
                            </h4>
                            <p className="font-black text-sm text-slate-900">{sellerPharmacy?.name || "pharmacy1"}</p>
                            <p className="text-slate-600 text-[11px] leading-relaxed">{sellerPharmacy?.address || "Mohali, Punjab, India"}</p>
                            <div className="text-[11px] pt-1 space-y-0.5">
                                <p>Phone: <strong>{sellerPharmacy?.phone || "+918930547084"}</strong></p>
                                <p>Email: <strong>{sellerPharmacy?.email || "pharmacy@gmail.com"}</strong></p>
                                {sellerPharmacy?.cinNumber && <p>CIN: <strong>{sellerPharmacy.cinNumber}</strong></p>}
                                <p>GST NO: <strong>{sellerPharmacy?.gstNumber || "21234512323"}</strong></p>
                                <p>D.L. NO: <strong>{sellerPharmacy?.drugLicenseNumber || "30000787899"}</strong></p>
                                {sellerPharmacy?.foodLicenseNumber && <p>Food Lic No: <strong>{sellerPharmacy.foodLicenseNumber}</strong></p>}
                            </div>
                        </div>

                        {/* Right Card: Customer */}
                        <div className="border border-slate-300 rounded-xl p-3.5 space-y-1 text-xs">
                            <h4 className="font-black text-[#3d3f96] text-[10px] uppercase tracking-wide">
                                BILLED &amp; DELIVERED TO (CUSTOMER)
                            </h4>
                            <p className="font-black text-sm text-slate-900">{customer?.name || "Customer"}</p>
                            <p className="text-slate-600 text-[11px] leading-relaxed">{customer?.address || "Address on file"}</p>
                            {customer?.phone && <p className="text-[11px] pt-1">Phone: <strong>{customer.phone}</strong></p>}
                            {customer?.email && <p className="text-[11px]">Email: <strong>{customer.email}</strong></p>}
                        </div>
                    </div>

                    {/* 3. Horizontal Meta Information Strip */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                        <div>Invoice Date: <strong>{invoiceMeta?.formattedInvoiceDate || new Date().toLocaleString()}</strong></div>
                        <div>Payment Mode: <strong>{invoiceMeta?.paymentMode || "wallet"}</strong></div>
                        <div>Payment Status: <span className="text-[#3d3f96] font-black">{invoiceMeta?.paymentStatus || "Paid"}</span></div>
                        <div>Order Status: <strong>{invoiceMeta?.orderStatus || "Placed"}</strong></div>
                    </div>

                    {/* 4. Ordered Medicine Items Table */}
                    <div className="overflow-x-auto border border-slate-300 rounded-xl">
                        <table className="w-full text-left text-[11px]">
                            <thead className="bg-[#0d1b2a] text-white font-black text-[9px] uppercase tracking-wider">
                                <tr>
                                    <th className="p-2 text-center">#</th>
                                    <th className="p-2">ITEM NAME</th>
                                    <th className="p-2 text-center">PACK</th>
                                    <th className="p-2 text-center">BATCH NO</th>
                                    <th className="p-2 text-center">EXP.</th>
                                    <th className="p-2 text-center">HSN</th>
                                    <th className="p-2 text-center">QTY</th>
                                    <th className="p-2 text-right">MRP</th>
                                    <th className="p-2 text-right">RATE</th>
                                    <th className="p-2 text-right">TAXABLE</th>
                                    <th className="p-2 text-center">CGST%</th>
                                    <th className="p-2 text-center">SGST%</th>
                                    <th className="p-2 text-right">AMOUNT</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {items.map((it, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/70">
                                        <td className="p-2 text-center font-mono">{it.srNo || idx + 1}</td>
                                        <td className="p-2 font-bold text-slate-900">{it.name}</td>
                                        <td className="p-2 text-center">{it.pack || "10 TAB"}</td>
                                        <td className="p-2 text-center font-mono">{it.batchNo || "SS11"}</td>
                                        <td className="p-2 text-center font-mono">{it.expiry || "03/27"}</td>
                                        <td className="p-2 text-center font-mono">{it.hsn || "d2"}</td>
                                        <td className="p-2 text-center font-bold">{it.qty}</td>
                                        <td className="p-2 text-right font-mono">₹{(it.mrp || 0).toFixed(2)}</td>
                                        <td className="p-2 text-right font-mono">₹{(it.rate || 0).toFixed(2)}</td>
                                        <td className="p-2 text-right font-mono">₹{(it.taxable || 0).toFixed(2)}</td>
                                        <td className="p-2 text-center">{it.cgstPercent ?? 0}%</td>
                                        <td className="p-2 text-center">{it.sgstPercent ?? 0}%</td>
                                        <td className="p-2 text-right font-mono font-black text-slate-900">
                                            ₹{(it.amount || 0).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* 5. GST TAX BREAKDOWN Section */}
                    <div className="space-y-1.5">
                        <h4 className="font-black text-slate-900 text-xs uppercase tracking-wide">
                            GST TAX BREAKDOWN
                        </h4>
                        <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
                            <table className="w-full">
                                <tbody className="divide-y divide-slate-200">
                                    <tr className="divide-x divide-slate-200">
                                        <td className="p-2 bg-slate-50 font-bold w-1/2">GST CLASS</td>
                                        <td className="p-2 font-black text-slate-900">
                                            {gstBreakdown[0]?.gstClass || "0%"}
                                        </td>
                                    </tr>
                                    <tr className="divide-x divide-slate-200">
                                        <td className="p-2 bg-slate-50 font-bold">TAXABLE VALUE</td>
                                        <td className="p-2 font-mono">
                                            ₹{(gstBreakdown[0]?.taxableValue ?? billSummary?.taxableAmount ?? 0).toFixed(2)}
                                        </td>
                                    </tr>
                                    <tr className="divide-x divide-slate-200">
                                        <td className="p-2 bg-slate-50 font-bold">CGST AMOUNT</td>
                                        <td className="p-2 font-mono">
                                            ₹{(gstBreakdown[0]?.cgstAmount ?? billSummary?.cgstTotal ?? 0).toFixed(2)}
                                        </td>
                                    </tr>
                                    <tr className="divide-x divide-slate-200">
                                        <td className="p-2 bg-slate-50 font-bold">SGST AMOUNT</td>
                                        <td className="p-2 font-mono">
                                            ₹{(gstBreakdown[0]?.sgstAmount ?? billSummary?.sgstTotal ?? 0).toFixed(2)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* 6. Terms, Amount in Words & Totals Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">

                        {/* Terms and Amount in Words */}
                        <div className="space-y-3">
                            <div className="text-[10px] text-slate-600 space-y-1">
                                <p className="font-black text-slate-900 text-xs uppercase">TERMS &amp; CONDITIONS:</p>
                                {termsAndConditions.length > 0 ? (
                                    termsAndConditions.map((term, i) => (
                                        <p key={i}>{term}</p>
                                    ))
                                ) : (
                                    <>
                                        <p>1. Goods once sold will not be returned or exchanged without batch verification.</p>
                                        <p>2. All medicines dispensed strictly under registered pharmacist supervision.</p>
                                        <p>3. Store medicines in cool, dry conditions away from direct sunlight.</p>
                                        <p>4. All disputes subject to local jurisdiction only.</p>
                                    </>
                                )}
                            </div>

                            <div className="bg-slate-50 border-l-4 border-[#3d3f96] p-2.5 rounded-r-xl">
                                <span className="text-[9px] font-bold uppercase text-slate-500 block">Amount in Words:</span>
                                <span className="text-xs font-black text-slate-900 block uppercase">
                                    [ {billSummary?.amountInWords || "RUPEES TWENTY ONLY"} ]
                                </span>
                            </div>
                        </div>

                        {/* Bill Totals Summary */}
                        <div className="space-y-1.5 text-xs text-right font-bold text-slate-700">
                            <div className="flex justify-between">
                                <span>Items Subtotal:</span>
                                <span className="font-mono">₹{(billSummary?.itemsSubtotal ?? 0).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Taxable Amount:</span>
                                <span className="font-mono">₹{(billSummary?.taxableAmount ?? 0).toFixed(2)}</span>
                            </div>
                            {billSummary?.deliveryCharge > 0 && (
                                <div className="flex justify-between">
                                    <span>Delivery Fee:</span>
                                    <span className="font-mono">₹{billSummary.deliveryCharge.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-base font-black text-[#3d3f96] pt-2 border-t-2 border-b-2 border-[#3d3f96] my-2 py-1">
                                <span>Grand Total:</span>
                                <span className="font-mono">₹{(billSummary?.grandTotal ?? 0).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* 7. Legal Disclaimer Box */}
                    <div className="border border-dashed border-slate-300 rounded-xl p-3 bg-slate-50 text-[10px] text-slate-500 leading-relaxed">
                        <strong className="text-slate-800">Facilitated by Diabeteswala: </strong>
                        {platformDisclaimer || "Diabeteswala is a digital healthcare technology platform facilitating transaction of business. Products and medicines are directly supplied, billed, and dispensed by the licensed pharmacy vendor shown above. Delivery personnel acts as an authorized delivery agent."}
                    </div>

                    {/* 8. Footer & Authorised Signatory */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between pt-4 gap-4">
                        <p className="text-[10px] text-slate-400 font-semibold">
                            Computer Generated Invoice | Dispensed strictly under Registered Pharmacist
                        </p>

                        <div className="text-center min-w-[220px]">
                            {signatureUrl ? (
                                <img
                                    src={signatureUrl}
                                    alt="Authorised Signatory"
                                    className="h-12 mx-auto object-contain mb-1"
                                />
                            ) : (
                                <div className="h-10"></div>
                            )}
                            <div className="border-t border-slate-900 pt-1">
                                <p className="font-black text-[11px] text-slate-900">
                                    {signatory?.forLabel || `FOR ${(sellerPharmacy?.name || "pharmacy1").toUpperCase()}`}
                                </p>
                                <p className="text-[9px] font-bold text-slate-500">
                                    {signatory?.subLabel || "(AUTHORISED SIGNATORY)"}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}