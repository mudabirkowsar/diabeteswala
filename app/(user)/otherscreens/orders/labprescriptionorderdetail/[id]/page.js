"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    FlaskConical,
    MapPin,
    Building2,
    Phone,
    CheckCircle2,
    AlertCircle,
    Truck,
    ReceiptText,
    Clock,
    Loader2,
    Calendar,
    Sparkles,
    RefreshCw,
    XCircle,
    Star,
    CreditCard,
    DollarSign,
    User,
    ShieldCheck,
    AlertTriangle,
    FileText,
    Download,
    ExternalLink,
    ChevronRight,
    Users,
    Zap,
    CircleDot
} from 'lucide-react';

import UserAPI from '../../../../../services/UserAPI';
import { useNotification } from '../../../../../context/NotificationContext';

const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";
const PLACEHOLDER_LAB = "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=300";

const getMediaUrl = (path) => {
    if (!path) return PLACEHOLDER_LAB;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const cleanBase = BASE_SERVER_URL.replace(/\/+$/, '');
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
};

// Dynamically load Razorpay SDK
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (typeof window !== "undefined" && window.Razorpay) {
            resolve(true);
            return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

export default function LabPrescriptionOrderDetailPage() {
    const params = useParams();
    const router = useRouter();
    const requestId = params?.id;
    const { showNotification } = useNotification();

    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [processingPayment, setProcessingPayment] = useState(false);

    // Cancel modal state
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState("");
    const [cancelling, setCancelling] = useState(false);

    // Fetch Details
    const fetchDetails = useCallback(async (isRefresh = false) => {
        if (!requestId) return;
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await UserAPI.getPrescriptionRequestDetails(requestId);
            if (response && response.success) {
                setRequest(response.data);
                if (isRefresh) showNotification("Quotation record refreshed!", "success");
            } else {
                showNotification(response?.message || "Failed to load prescription quotation.", "error");
            }
        } catch (err) {
            console.error("Error fetching request details:", err);
            showNotification(err?.response?.data?.message || err?.message || "Failed to retrieve quote details.", "error");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [requestId, showNotification]);

    useEffect(() => {
        fetchDetails();
    }, [fetchDetails]);

    // Handle Cancel (Slot release)
    const handleCancelRequest = async () => {
        if (!cancelReason.trim()) {
            showNotification("Please select or specify a cancellation reason.", "error");
            return;
        }

        setCancelling(true);
        try {
            const res = await UserAPI.cancelPrescriptionRequest(requestId, { reason: cancelReason });
            if (res && res.success) {
                showNotification(res.message || "Prescription inquiry cancelled. Time slot freed.", "success");
                setIsCancelModalOpen(false);
                fetchDetails(true);
            } else {
                showNotification(res?.message || "Unable to cancel request.", "error");
            }
        } catch (err) {
            console.error("Cancellation error:", err);
            showNotification(err?.response?.data?.message || err?.message || "Failed to cancel inquiry.", "error");
        } finally {
            setCancelling(false);
        }
    };

    // Case A: Pay with COD / Pay on Collection
    const handlePayCOD = async () => {
        setProcessingPayment(true);
        try {
            const res = await UserAPI.payAndConfirmPrescriptionBooking({
                requestId: request?.requestId || requestId,
                paymentMethod: "COD"
            });

            if (res && res.success) {
                showNotification(res.message || "Diagnostic appointment confirmed with COD!", "success");
                fetchDetails(true);
            } else {
                showNotification(res?.message || "Could not confirm booking.", "error");
            }
        } catch (err) {
            console.error("COD error:", err);
            showNotification(err?.response?.data?.message || err?.message || "Failed to confirm COD booking.", "error");
        } finally {
            setProcessingPayment(false);
        }
    };

    // Case B: Pay Online (Razorpay)
    const handlePayOnline = async () => {
        setProcessingPayment(true);
        try {
            const isLoaded = await loadRazorpayScript();
            if (!isLoaded) {
                showNotification("Razorpay gateway failed to initialize. Check internet connection.", "error");
                setProcessingPayment(false);
                return;
            }

            const res = await UserAPI.payAndConfirmPrescriptionBooking({
                requestId: request?.requestId || requestId,
                paymentMethod: "Online"
            });

            if (res && res.key_id && res.razorpayOrderId) {
                const options = {
                    key: res.key_id,
                    amount: res.amount,
                    currency: "INR",
                    name: "Care Diagnostic Partner",
                    description: `Lab Prescription Quote #${request?.requestId || requestId}`,
                    order_id: res.razorpayOrderId,
                    handler: async function (response) {
                        try {
                            const verifyRes = await UserAPI.verifyPrescriptionPayment({
                                appointmentId: res.appointmentId,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpaySignature: response.razorpay_signature
                            });

                            if (verifyRes && verifyRes.success) {
                                showNotification("Payment confirmed! Lab booking placed successfully.", "success");
                                fetchDetails(true);
                            } else {
                                showNotification(verifyRes?.message || "Signature verification failed.", "error");
                            }
                        } catch (vErr) {
                            console.error("Verification error:", vErr);
                            showNotification("Payment completed, but verification failed. Please contact support.", "error");
                        }
                    },
                    prefill: {
                        name: request?.userId?.name || "Patient",
                        contact: request?.address?.phone || request?.userId?.phone || "",
                        email: request?.userId?.email || ""
                    },
                    theme: {
                        color: "#3d3f96"
                    }
                };

                const rzp = new window.Razorpay(options);
                rzp.on("payment.failed", async function () {
                    showNotification("Payment failed or cancelled. You can retry anytime.", "error");
                });
                rzp.open();
            } else {
                showNotification(res?.message || "Failed to initialize payment gateway.", "error");
            }
        } catch (err) {
            console.error("Online payment error:", err);
            showNotification(err?.response?.data?.message || err?.message || "Payment initiation failed.", "error");
        } finally {
            setProcessingPayment(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-indigo-50 flex items-center justify-center shadow-xs">
                    <Loader2 className="animate-spin text-[#3d3f96]" size={32} />
                </div>
                <div className="text-center">
                    <p className="text-sm font-black text-slate-800 uppercase tracking-widest">
                        Retrieving Lab Quotation &amp; Lifecycle...
                    </p>
                    <p className="text-xs font-semibold text-slate-400 mt-1">
                        Fetching test approvals, home visit charges, phlebotomist tracking, and reports
                    </p>
                </div>
            </div>
        );
    }

    if (!request) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto space-y-4">
                <AlertCircle className="w-12 h-12 text-rose-500" />
                <h2 className="text-lg font-black text-slate-800">Prescription Request Not Found</h2>
                <p className="text-xs text-slate-400 font-medium">We couldn't retrieve the record for this inquiry reference identifier.</p>
                <button
                    onClick={() => router.back()}
                    className="mt-2 inline-flex items-center gap-2 bg-[#3d3f96] text-white text-xs font-black uppercase px-6 py-3 rounded-2xl cursor-pointer hover:bg-[#2e3075] transition"
                >
                    <ArrowLeft size={14} /> Go Back to Orders
                </button>
            </div>
        );
    }

    const lab = request.labId || {};
    const statusUpper = (request.status || '').toUpperCase().trim();
    const billing = request.billingSummary || {};
    const verifiedBill = request.verifiedBill || {};
    const timeline = request.trackingTimeline || { steps: [] };
    const reports = request.reports || {};
    const convertedBooking = request.convertedBooking;

    const isConfirmed = Boolean(convertedBooking || billing.isPaid || statusUpper === 'PAID' || statusUpper === 'CONFIRMED');
    const isCancelled = statusUpper === 'CANCELLED' || statusUpper === 'REJECTED' || timeline.isTerminal;
    const canPayNow = Boolean(billing.canPayNow || statusUpper === 'BILL GENERATED' || statusUpper === 'QUOTED');
    const canCancel = Boolean(billing.canCancel !== undefined ? billing.canCancel : (!isConfirmed && !isCancelled));

    // Dynamic list of tests to display: verifiedBill.items > tests > requestedTests
    const displayTests =
        (verifiedBill.items && verifiedBill.items.length > 0)
            ? verifiedBill.items
            : (request.tests && request.tests.length > 0)
            ? request.tests
            : (request.requestedTests && request.requestedTests.length > 0)
            ? request.requestedTests
            : [];

    const totalBillAmount = billing.totalAmount || verifiedBill.totalAmount || 0;
    const itemSubtotal = billing.itemTotal || verifiedBill.itemTotal || 0;
    const homeVisitCharge = billing.deliveryCharge ?? verifiedBill.deliveryCharge ?? 0;
    const totalTax = (billing.cgstTotal || 0) + (billing.sgstTotal || 0);

    return (
        <div className="max-w-[1400px] mx-auto py-6 px-4 sm:px-6 space-y-6 text-left select-none antialiased">

            {/* TOP BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/otherscreens/orders/labprescriptionorders')}
                        className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition shadow-xs cursor-pointer"
                        title="Back to Inquiries"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
                                #{request.requestId || request._id}
                            </h1>
                            {convertedBooking?.bookingId && (
                                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                                    Booking #{convertedBooking.bookingId}
                                </span>
                            )}
                            <span className="text-[10px] font-black uppercase text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-lg">
                                {request.collectionType || 'Home Collection'}
                            </span>
                            <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-lg border ${
                                isConfirmed
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : canPayNow
                                    ? 'bg-amber-50 text-amber-700 border-amber-300 animate-pulse'
                                    : isCancelled
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                                {request.status}
                            </span>
                        </div>
                        <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <Calendar size={13} /> Requested on {request.createdAt ? new Date(request.createdAt).toLocaleString() : 'Recent'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    {canCancel && (
                        <button
                            onClick={() => setIsCancelModalOpen(true)}
                            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                        >
                            <XCircle size={14} />
                            <span>Cancel Inquiry</span>
                        </button>
                    )}
                    <button
                        onClick={() => fetchDetails(true)}
                        disabled={refreshing}
                        className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-extrabold text-slate-700 flex items-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw size={13} className={refreshing ? "animate-spin text-[#3d3f96]" : ""} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* QUOTE READY ACTION BANNER */}
            {canPayNow && (
                <div className="bg-gradient-to-r from-amber-500 to-indigo-600 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Sparkles size={20} className="text-amber-200" />
                            <h2 className="text-base sm:text-lg font-black tracking-tight">
                                Lab Quotation Ready for Confirmation!
                            </h2>
                        </div>
                        <p className="text-xs text-indigo-100 font-medium max-w-xl leading-relaxed">
                            The laboratory has audited your prescription tests and generated the certified billing quotation below (₹{totalBillAmount}). Complete payment to confirm your sample collection slot.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 flex-wrap">
                        {billing.isCodAvailable && (
                            <button
                                type="button"
                                disabled={processingPayment}
                                onClick={handlePayCOD}
                                className="px-5 py-3 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <DollarSign size={14} className="text-emerald-600" />
                                <span>Confirm with COD</span>
                            </button>
                        )}

                        <button
                            type="button"
                            disabled={processingPayment}
                            onClick={handlePayOnline}
                            className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            <CreditCard size={14} />
                            <span>Pay Online (₹{totalBillAmount})</span>
                        </button>
                    </div>
                </div>
            )}

            {/* TRACKING TIMELINE WORKBENCH */}
            {timeline.steps && timeline.steps.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                                Diagnostics Pipeline Tracker
                            </span>
                            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                                <Sparkles size={14} className="text-[#3d3f96]" />
                                Stage: <span className="text-[#3d3f96]">{timeline.currentStage || 'Prescription Verification'}</span>
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500">
                                Step <strong>{timeline.currentStepNumber}</strong> of {timeline.totalSteps}
                            </span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                {timeline.currentStatus}
                            </span>
                        </div>
                    </div>

                    {/* Stepper Horizontal Scroll */}
                    <div className="overflow-x-auto pb-2 scrollbar-thin">
                        <div className="flex items-start justify-between min-w-[900px] gap-2 pt-2">
                            {timeline.steps.map((st) => {
                                const isDone = st.isCompleted;
                                const isCurrent = st.isCurrent;

                                return (
                                    <div key={st.stepNumber} className="flex-1 flex flex-col items-center text-center relative px-2">
                                        {/* Step Circle */}
                                        <div
                                            className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-black transition-all ${
                                                isDone
                                                    ? 'bg-[#3d3f96] text-white shadow-md shadow-indigo-100'
                                                    : isCurrent
                                                    ? 'bg-amber-500 text-white shadow-md ring-4 ring-amber-100 animate-bounce'
                                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                            }`}
                                        >
                                            {isDone ? <CheckCircle2 size={16} /> : st.stepNumber}
                                        </div>

                                        {/* Step Details */}
                                        <span
                                            className={`text-[11px] font-black uppercase mt-2 block tracking-tight line-clamp-1 ${
                                                isDone ? 'text-slate-800' : isCurrent ? 'text-amber-600' : 'text-slate-400'
                                            }`}
                                        >
                                            {st.title}
                                        </span>
                                        <p className="text-[10px] text-slate-400 font-medium line-clamp-2 mt-0.5">
                                            {st.description}
                                        </p>
                                        {st.timestamp && (
                                            <span className="text-[9px] font-mono text-slate-400 block mt-1">
                                                {new Date(st.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* MAIN 2-COLUMN GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT COLUMN: APPOINTMENT, TESTS & PATIENTS (2 COLS) */}
                <div className="lg:col-span-2 space-y-6">

                    {/* 1. Schedule & Appointment Details */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <Clock size={14} className="text-[#3d3f96]" /> Sample Collection Appointment
                            </h3>
                            <span className="text-xs font-bold text-slate-600">
                                Mode: <strong className="text-slate-900">{request.collectionType || 'Home Collection'}</strong>
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
                            <div className="bg-slate-50 p-3.5 rounded-2xl">
                                <span className="text-[10px] uppercase text-slate-400 block">Appointment Date</span>
                                <span className="text-slate-900 text-sm mt-0.5 block">
                                    {request.appointmentDate ? new Date(request.appointmentDate).toLocaleDateString() : 'N/A'}
                                </span>
                            </div>

                            <div className="bg-slate-50 p-3.5 rounded-2xl">
                                <span className="text-[10px] uppercase text-slate-400 block">Time Slot</span>
                                <span className="text-[#3d3f96] text-sm mt-0.5 block">
                                    {request.appointmentTime || '08:00 AM - 09:00 AM'}
                                </span>
                            </div>

                            <div className="bg-slate-50 p-3.5 rounded-2xl">
                                <span className="text-[10px] uppercase text-slate-400 block">Current Stage</span>
                                <span className="text-slate-900 text-sm mt-0.5 block truncate">
                                    {timeline.currentStage || request.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Registered Patients Card */}
                    {request.patients && request.patients.length > 0 && (
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <Users size={14} className="text-[#3d3f96]" />
                                    Patients for Investigation ({request.patients.length})
                                </h3>
                                <span className="text-[11px] font-bold text-slate-400">Scheduled</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {request.patients.map((pt) => (
                                    <div key={pt._id || pt.patientId} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#3d3f96] flex items-center justify-center font-black">
                                                {pt.name?.charAt(0) || "P"}
                                            </div>
                                            <div>
                                                <strong className="text-slate-900 font-extrabold block">{pt.name}</strong>
                                                <span className="text-[10px] text-slate-400 font-semibold">
                                                    Relation: {pt.relation || 'Self'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right text-[11px] font-bold text-slate-500">
                                            <span>{pt.gender || 'Other'}</span>
                                            {pt.age ? <span className="block text-[10px] text-slate-400">{pt.age} yrs</span> : null}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 3. Diagnostic Investigations (Quoted / Requested) */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <FlaskConical size={14} className="text-[#3d3f96]" />
                                Diagnostic Investigations ({displayTests.length})
                            </h3>
                            <span className="text-[11px] font-bold text-slate-400">
                                {verifiedBill.items?.length > 0 ? "Lab Audited Quotation" : "Initial Requested List"}
                            </span>
                        </div>

                        {displayTests.length === 0 ? (
                            <div className="py-8 text-center bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-bold">
                                Prescription uploaded without manual test tagging. The lab technician is actively evaluating the slip to prepare your tests list.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {displayTests.map((test, idx) => (
                                    <div key={test._id || test.testId || idx} className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
                                        <div className="space-y-0.5 min-w-0">
                                            <h4 className="text-sm font-extrabold text-slate-900 truncate">
                                                {test.name}
                                            </h4>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                                <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                                                    {test.category || test.productType || 'Diagnostic Investigation'}
                                                </span>
                                                {test.quantity > 1 && (
                                                    <span>• Qty: {test.quantity}</span>
                                                )}
                                                {test.sampleType && (
                                                    <span>• Sample: {test.sampleType}</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            {test.mrp && test.mrp > (test.pricePerUnit || test.price || 0) && (
                                                <span className="text-xs font-mono text-slate-400 line-through block">
                                                    ₹{test.mrp}
                                                </span>
                                            )}
                                            <span className="font-mono text-sm font-black text-slate-900">
                                                ₹{test.totalPrice || test.pricePerUnit || test.price || test.approxPrice || 0}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 4. Digital Reports Section */}
                    {reports.hasAnyReport && (
                        <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm space-y-3">
                            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                                    <ShieldCheck size={16} className="text-emerald-600" />
                                    Diagnostic Pathology Reports
                                </h3>
                                <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                                    Verified
                                </span>
                            </div>

                            {reports.reportFile ? (
                                <div className="flex items-center justify-between bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200">
                                    <div className="flex items-center gap-3">
                                        <FileText className="text-emerald-700" size={24} />
                                        <div>
                                            <strong className="text-xs font-extrabold text-slate-900 block">
                                                Complete Diagnostic Pathology Report
                                            </strong>
                                            <span className="text-[10px] text-slate-400 font-semibold">
                                                Certified and signed digital lab document
                                            </span>
                                        </div>
                                    </div>
                                    <a
                                        href={getMediaUrl(reports.reportFile)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition"
                                    >
                                        <Download size={13} /> Download
                                    </a>
                                </div>
                            ) : null}

                            {reports.patientReports && reports.patientReports.length > 0 && (
                                <div className="space-y-2 pt-2">
                                    {reports.patientReports.map((pr, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs">
                                            <span className="font-bold text-slate-800">{pr.patientName} ({pr.testName})</span>
                                            {pr.fileUrl && (
                                                <a
                                                    href={getMediaUrl(pr.fileUrl)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-[#3d3f96] hover:underline font-bold flex items-center gap-1"
                                                >
                                                    <Download size={12} /> View
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 5. Attached Doctor Prescription Document */}
                    {request.prescriptionImage && (
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <FileText size={14} className="text-[#3d3f96]" /> Attached Doctor Prescription
                                </h3>
                                <a
                                    href={getMediaUrl(request.prescriptionImage)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1"
                                >
                                    <ExternalLink size={12} /> View Original Document
                                </a>
                            </div>

                            <div className="flex items-center gap-4">
                                <img
                                    src={getMediaUrl(request.prescriptionImage)}
                                    alt="Prescription"
                                    className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shadow-xs"
                                />
                                <div className="text-xs space-y-1">
                                    <strong className="text-slate-800 font-extrabold block">
                                        Uploaded Doctor Slip
                                    </strong>
                                    <p className="text-slate-400 text-[11px] font-medium leading-relaxed">
                                        Prescription document is stored securely and verified by licensed pathologists.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                {/* RIGHT COLUMN: BILL SUMMARY, LAB PARTNER & ADDRESS (1 COL) */}
                <div className="space-y-6">

                    {/* 1. Certified Quotation & Bill Summary */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <ReceiptText size={14} className="text-emerald-500" />
                                Certified Quotation
                            </h3>
                            <span className="text-[10px] font-black uppercase text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                {billing.isBillGenerated ? 'Bill Ready' : 'In Review'}
                            </span>
                        </div>

                        <div className="space-y-2.5 text-xs font-bold text-slate-600">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Investigations Subtotal</span>
                                <span className="font-mono text-slate-800">
                                    ₹{itemSubtotal}
                                </span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Home Phlebotomy Visit Fee</span>
                                <span className="font-mono text-slate-800">
                                    {homeVisitCharge > 0 ? `₹${homeVisitCharge}` : 'FREE'}
                                </span>
                            </div>

                            {totalTax > 0 && (
                                <div className="flex justify-between items-center text-slate-400 text-[11px]">
                                    <span>Taxes (CGST + SGST)</span>
                                    <span className="font-mono">₹{totalTax}</span>
                                </div>
                            )}

                            <div className="flex justify-between items-center text-slate-900 border-t border-slate-200 pt-3.5 text-sm font-black">
                                <div>
                                    <span className="block leading-none">Total Quoted Amount</span>
                                    <span className="text-[10px] text-slate-400 font-bold">Inclusive of sample vial fees</span>
                                </div>
                                <span className="font-mono text-xl font-black text-[#3d3f96]">
                                    ₹{totalBillAmount}
                                </span>
                            </div>
                        </div>

                        {/* Confirmation Button for Quote if in Payment State */}
                        {canPayNow && (
                            <div className="pt-2 border-t border-slate-100 space-y-2">
                                <button
                                    type="button"
                                    disabled={processingPayment}
                                    onClick={handlePayOnline}
                                    className="w-full py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    <CreditCard size={14} />
                                    <span>Pay Online &amp; Book</span>
                                </button>
                                {billing.isCodAvailable && (
                                    <button
                                        type="button"
                                        disabled={processingPayment}
                                        onClick={handlePayCOD}
                                        className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <DollarSign size={14} />
                                        <span>Confirm with Cash on Collection</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* 2. Diagnostic Lab Center Card */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-3.5">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Building2 size={14} className="text-[#3d3f96]" /> Assigned Diagnostic Lab
                        </h3>

                        <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 overflow-hidden shrink-0">
                                <img
                                    src={getMediaUrl(lab.profileImage)}
                                    alt={lab.name || "Lab"}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.target.src = PLACEHOLDER_LAB; }}
                                />
                            </div>
                            <div className="min-w-0 space-y-0.5">
                                <h4 className="text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                                    {lab.name || "Accredited Diagnostic Center"}
                                    {lab.rating && (
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                                            <Star size={10} className="fill-amber-400 text-amber-400" />
                                            {lab.rating}
                                        </span>
                                    )}
                                </h4>
                                <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                                    <MapPin size={11} /> {lab.city || lab.address || "Punjab"}
                                </p>
                            </div>
                        </div>

                        {lab.phone && (
                            <a
                                href={`tel:${lab.phone}`}
                                className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/70 rounded-xl text-slate-700 text-xs font-extrabold flex items-center justify-center gap-2 transition"
                            >
                                <Phone size={13} /> Call Laboratory Desk ({lab.phone})
                            </a>
                        )}
                    </div>

                    {/* 3. Sample Collection Destination Address */}
                    {request.address && (
                        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <MapPin size={14} className="text-[#3d3f96]" /> Sample Collection Address
                                </h3>
                                <span className="text-[10px] font-black uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                    {request.address.addressType || "Home"}
                                </span>
                            </div>
                            <strong className="text-slate-900 font-extrabold block text-sm">
                                {request.address.name}
                            </strong>
                            <p className="text-slate-600 font-medium leading-relaxed">
                                {[
                                    request.address.houseNo,
                                    request.address.sector,
                                    request.address.landmark,
                                    request.address.city,
                                    request.address.state,
                                    request.address.pincode
                                ].filter(Boolean).join(", ")}
                            </p>
                            {request.address.phone && (
                                <p className="text-slate-400 font-bold pt-1 flex items-center gap-1">
                                    <Phone size={11} /> {request.address.phone}
                                </p>
                            )}
                        </div>
                    )}

                </div>

            </div>

            {/* CANCELLATION MODAL */}
            {isCancelModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2 text-rose-600 font-black text-sm">
                                <AlertTriangle size={18} />
                                <span>Cancel Prescription Inquiry</span>
                            </div>
                            <button
                                onClick={() => setIsCancelModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition"
                            >
                                <XCircle size={18} />
                            </button>
                        </div>

                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                            Are you sure you want to cancel inquiry <strong className="text-slate-800">#{request.requestId || requestId}</strong>? Your held appointment slot will be released immediately.
                        </p>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                                Reason for Cancellation
                            </label>
                            <select
                                className="w-full text-xs font-bold text-slate-700 p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#3d3f96]"
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                            >
                                <option value="">Select a reason...</option>
                                <option value="Found a nearer lab with earlier availability">Found a nearer lab with earlier availability</option>
                                <option value="Quoted price is higher than expected">Quoted price is higher than expected</option>
                                <option value="Doctor altered test recommendations">Doctor altered test recommendations</option>
                                <option value="Appointment slot timing no longer convenient">Appointment slot timing no longer convenient</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => setIsCancelModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
                            >
                                Keep Inquiry
                            </button>
                            <button
                                type="button"
                                onClick={handleCancelRequest}
                                disabled={cancelling || !cancelReason}
                                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                            >
                                {cancelling ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                                <span>Release Slot &amp; Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}