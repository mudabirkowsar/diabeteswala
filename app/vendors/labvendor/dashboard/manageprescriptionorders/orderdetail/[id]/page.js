"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Clock,
    User,
    Phone,
    Mail,
    MapPin,
    Calendar,
    FileText,
    ReceiptText,
    Plus,
    Trash2,
    X,
    ExternalLink,
    Send,
    Edit3,
    IndianRupee,
    Sparkles,
    FlaskConical,
    Tag,
    Building2,
    ShieldCheck,
    Truck,
    Copy,
    Bike,
    UserCheck,
    Lock,
    Users
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Import API Services
import LabVendorAPI from '../../../../../../services/LabVendorAPI';
import UserAPI from '../../../../../../services/UserAPI';

export default function LabPrescriptionOrderDetailPage({ params }) {
    const routeParams = useParams();
    const router = useRouter();

    // --- Robust ID Resolution (Handles Next.js 13/14/15, Promise params, and any folder naming [id]/[orderId]/[requestId]) ---
    const [rawId, setRawId] = useState("");

    useEffect(() => {
        if (params && typeof params.then === 'function') {
            params.then((p) => {
                const resolved = p?.id || p?.orderId || p?.requestId || p?._id || (p ? Object.values(p)[0] : "");
                if (resolved) setRawId(resolved);
            });
        } else if (params) {
            const resolved = params?.id || params?.orderId || params?.requestId || params?._id || (params ? Object.values(params)[0] : "");
            if (resolved) setRawId(resolved);
        }
    }, [params]);

    const activeId =
        rawId ||
        routeParams?.id ||
        routeParams?.orderId ||
        routeParams?.requestId ||
        routeParams?._id ||
        (routeParams ? Object.values(routeParams)[0] : "") ||
        "";

    // Data States
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Pricing & Bill Workbench States
    const [isEditingBill, setIsEditingBill] = useState(false);
    const [billedItems, setBilledItems] = useState([
        { name: '', mrp: 0, pricePerUnit: 0, quantity: 1 }
    ]);
    const [deliveryCharge, setDeliveryCharge] = useState(50); // Phlebotomist home visit charge

    // Rejection Modal State
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    // Phlebotomist Fleet States
    const [phlebotomists, setPhlebotomists] = useState([]);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [isReassigning, setIsReassigning] = useState(false);
    const [loadingPhlebotomists, setLoadingPhlebotomists] = useState(false);

    // Inspector modal for phlebotomist details & active route
    const [inspectedPhlebotomist, setInspectedPhlebotomist] = useState(null);
    const [inspectLoading, setInspectLoading] = useState(false);

    const presetRejectReasons = [
        "Prescription image is blurry or unreadable. Please upload a clear photo of the doctor's slip.",
        "Diagnostic reagents for requested tests are currently out of stock.",
        "Sample collection address is outside our phlebotomy service coverage radius.",
        "Requested specialized investigation requires an in-hospital specialized machine."
    ];

    // Helper for Prescription Image URLs
    const getFullImageUrl = (path) => {
        if (!path) return '';
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        const baseUrl =
            process.env.NEXT_PUBLIC_BACKEND_URL ||
            process.env.NEXT_PUBLIC_API_URL ||
            'http://192.168.1.3:5002';
        return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
    };

    // --- Fetch Request Details with Provider & User API Fallbacks ---
    const fetchOrderDetails = useCallback(async () => {
        if (!activeId) return;
        setLoading(true);
        try {
            let res = null;

            // 1. Try Provider endpoint first
            try {
                if (LabVendorAPI && typeof LabVendorAPI.getProviderLabPrescriptionRequestDetails === 'function') {
                    res = await LabVendorAPI.getProviderLabPrescriptionRequestDetails(activeId);
                }
            } catch (providerErr) {
                console.warn("LabVendorAPI failed, attempting UserAPI fallback:", providerErr?.message);
            }

            // 2. If Provider call returned nothing or failed, fallback to UserAPI
            if (!res || !res.success || !res.data) {
                try {
                    if (UserAPI && typeof UserAPI.getPrescriptionRequestDetails === 'function') {
                        res = await UserAPI.getPrescriptionRequestDetails(activeId);
                    }
                } catch (userErr) {
                    console.warn("UserAPI fallback failed:", userErr?.message);
                }
            }

            // 3. Normalize data extraction
            const data = res?.data?.data || res?.data || (res?._id ? res : null);

            if (data && (data._id || data.requestId)) {
                setOrder(data);

                // Populate verified bill items if already prepared
                if (data.verifiedBill && data.verifiedBill.items?.length > 0) {
                    setBilledItems(
                        data.verifiedBill.items.map((item) => ({
                            name: item.name || '',
                            mrp: item.mrp || item.pricePerUnit || 0,
                            pricePerUnit: item.pricePerUnit || 0,
                            quantity: item.quantity || 1
                        }))
                    );
                    setDeliveryCharge(data.verifiedBill.deliveryCharge ?? 50);
                    setIsEditingBill(false);
                } else if (data.requestedTests && data.requestedTests.length > 0) {
                    const initialItems = data.requestedTests.map((t) => ({
                        name: t.name || '',
                        mrp: t.price || 0,
                        pricePerUnit: t.price || 0,
                        quantity: 1
                    }));
                    setBilledItems(initialItems);
                    setIsEditingBill(true);
                } else if (data.tests && data.tests.length > 0) {
                    const initialItems = data.tests.map((t) => ({
                        name: t.name || '',
                        mrp: t.price || t.approxPrice || 0,
                        pricePerUnit: t.price || t.approxPrice || 0,
                        quantity: 1
                    }));
                    setBilledItems(initialItems);
                    setIsEditingBill(true);
                } else {
                    setIsEditingBill(true);
                }
            } else {
                setOrder(null);
                toast.error("Failed to load prescription inquiry details.");
            }
        } catch (err) {
            console.error("Error fetching lab Rx details:", err);
            toast.error(err?.response?.data?.message || err?.message || "Failed to load prescription inquiry.");
            setOrder(null);
        } finally {
            setLoading(false);
        }
    }, [activeId]);

    useEffect(() => {
        if (!activeId) {
            const timeout = setTimeout(() => {
                if (!activeId) setLoading(false);
            }, 500);
            return () => clearTimeout(timeout);
        }
        fetchOrderDetails();
    }, [activeId, fetchOrderDetails]);

    // Status helpers
    const currentStatus = (order?.status || '').toUpperCase();
    const isPaid = currentStatus === 'PAID' || currentStatus === 'CONFIRMED' || Boolean(order?.convertedBooking?.bookingId);
    const isRejected = currentStatus === 'REJECTED' || currentStatus === 'CANCELLED';
    const isHomeCollection = (order?.collectionType || '').toLowerCase().includes('home');

    // STRICTLY MongoDB _id: Never use human-readable orderId or bookingId
    const targetMongoId = order?._id || activeId;

    // --- Action 1: Start Review ---
    const handleStartReview = async () => {
        if (!targetMongoId) {
            toast.error("Missing prescription ID.");
            return;
        }
        setActionLoading(true);
        try {
            const res = await LabVendorAPI.startLabPrescriptionReview(targetMongoId);
            if (res && res.success) {
                toast.success("Review initiated. You can now audit and set test prices.");
                setIsEditingBill(true);
                fetchOrderDetails();
            } else {
                toast.error(res?.message || "Could not start review.");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || err?.message || "Error starting review.");
        } finally {
            setActionLoading(false);
        }
    };

    // --- Action 2: Line Item Modifications ---
    const handleItemChange = (index, field, value) => {
        setBilledItems((prev) => {
            const updated = [...prev];
            updated[index] = {
                ...updated[index],
                [field]:
                    field === 'pricePerUnit' || field === 'quantity' || field === 'mrp'
                        ? value === '' ? '' : Number(value)
                        : value
            };
            return updated;
        });
    };

    const addItemRow = () => {
        setBilledItems((prev) => [
            ...prev,
            { name: '', mrp: 0, pricePerUnit: 0, quantity: 1 }
        ]);
    };

    const removeItemRow = (index) => {
        if (billedItems.length <= 1) {
            toast.error("At least one diagnostic investigation is required in the bill.");
            return;
        }
        setBilledItems((prev) => prev.filter((_, i) => i !== index));
    };

    // Calculations
    const calculatedItemTotal = billedItems.reduce((acc, curr) => {
        return acc + (Number(curr.pricePerUnit || 0) * Number(curr.quantity || 0));
    }, 0);

    const calculatedMrpTotal = billedItems.reduce((acc, curr) => {
        const mrp = Number(curr.mrp) > 0 ? Number(curr.mrp) : Number(curr.pricePerUnit || 0);
        return acc + (mrp * Number(curr.quantity || 0));
    }, 0);

    const calculatedGrandTotal = Math.round(calculatedItemTotal + Number(deliveryCharge || 0));
    const customerSavings = Math.max(0, calculatedMrpTotal - calculatedItemTotal);

    // --- Action 3: Submit Verified Lab Bill to Patient ---
    const handleSubmitBill = async (e) => {
        e.preventDefault();

        for (const item of billedItems) {
            if (!item.name || !item.name.trim()) {
                toast.error("Every investigation must have a valid Test Name.");
                return;
            }
            if (Number(item.pricePerUnit) <= 0) {
                toast.error(`Please set your quotation rate for "${item.name}".`);
                return;
            }
            if (Number(item.quantity) <= 0) {
                toast.error(`Quantity for "${item.name}" must be at least 1.`);
                return;
            }
        }

        const payload = {
            deliveryCharge: Math.max(0, Number(deliveryCharge) || 0),
            items: billedItems.map((item) => ({
                name: item.name.trim(),
                mrp: Number(item.mrp) > 0 ? Number(item.mrp) : Number(item.pricePerUnit),
                pricePerUnit: Number(item.pricePerUnit),
                quantity: Number(item.quantity)
            }))
        };

        if (!targetMongoId) {
            toast.error("Missing prescription inquiry ID.");
            return;
        }

        setActionLoading(true);
        try {
            const res = await LabVendorAPI.submitLabReviewBill(targetMongoId, payload);
            if (res && res.success) {
                toast.success("Lab quotation sent to patient successfully!");
                setIsEditingBill(false);
                fetchOrderDetails();
            } else {
                toast.error(res?.message || "Failed to generate bill.");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || err?.message || "Error submitting price review.");
        } finally {
            setActionLoading(false);
        }
    };

    // --- Action 4: Reject Lab Prescription Request ---
    const handleRejectRequest = async () => {
        if (!rejectReason.trim()) {
            toast.error("Please provide a decline reason.");
            return;
        }

        if (!targetMongoId) {
            toast.error("Missing prescription ID.");
            return;
        }

        setActionLoading(true);
        try {
            const res = await LabVendorAPI.rejectLabPrescriptionRequest(targetMongoId, {
                reason: rejectReason.trim()
            });
            if (res && res.success) {
                toast.success("Prescription inquiry rejected and held time slot released.");
                setShowRejectModal(false);
                fetchOrderDetails();
            } else {
                toast.error(res?.message || "Failed to decline request.");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || err?.message || "Error declining request.");
        } finally {
            setActionLoading(false);
        }
    };

    // ==========================================
    // PHLEBOTOMIST FLEET ACTIONS (HOME COLLECTION)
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
            toast.error("Error fetching available phlebotomists.");
        } finally {
            setLoadingPhlebotomists(false);
        }
    };

    // -----------------------------------------------------------------
    // STRICTLY USES MONGO DB _id (24 hex characters) FOR ASSIGNMENT
    // -----------------------------------------------------------------
    const handleAssignDriver = async (phlebotomistId) => {
        // Strictly target MongoDB _id
        const mongoIdToSend = order?._id || activeId;

        // ALERT: Confirms MongoDB _id sent to backend
        alert(
            `[ASSIGN PHLEBOTOMIST DEBUG]\n` +
            `Action: ${isReassigning ? "Reassign" : "Assign"}\n` +
            `MongoDB _id sent to backend: ${mongoIdToSend}\n` +
            `Phlebotomist ID: ${phlebotomistId}`
        );

        setActionLoading(true);
        try {
            let res;
            if (isReassigning) {
                res = await LabVendorAPI.reassignPhlebotomist(mongoIdToSend, { newPhlebotomistId: phlebotomistId });
            } else {
                res = await LabVendorAPI.assignPhlebotomist(mongoIdToSend, { phlebotomistId });
            }

            if (res && res.success) {
                toast.success(res.message || "Phlebotomist assigned successfully!");
                setShowAssignModal(false);
                fetchOrderDetails();
            } else {
                toast.error(res?.message || "Failed to assign phlebotomist.");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Assignment error.");
        } finally {
            setActionLoading(false);
        }
    };

    const inspectDriver = async (phlebotomistId) => {
        setInspectLoading(true);
        try {
            const res = await LabVendorAPI.getPhlebotomistDetails(phlebotomistId);
            if (res && res.success) {
                setInspectedPhlebotomist(res.data);
            } else {
                toast.error("Failed to load phlebotomist details.");
            }
        } catch (err) {
            toast.error("Could not load phlebotomist profile.");
        } finally {
            setInspectLoading(false);
        }
    };

    // --- Status Badge Helper ---
    const renderStatusBadge = (status) => {
        const uppercase = status?.toUpperCase();
        if (uppercase === 'PAID' || uppercase === 'CONFIRMED') {
            return (
                <span className="text-xs font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 size={13} /> Confirmed &amp; Paid
                </span>
            );
        }
        if (uppercase === 'BILL GENERATED') {
            return (
                <span className="text-xs font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 flex items-center gap-1.5">
                    <ReceiptText size={13} /> Bill Dispatched (Awaiting User Pay)
                </span>
            );
        }
        if (uppercase === 'REVIEWING') {
            return (
                <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200 flex items-center gap-1.5">
                    <Clock size={13} className="animate-spin" /> In Lab Review
                </span>
            );
        }
        if (uppercase === 'PENDING REVIEW' || uppercase === 'PENDING') {
            return (
                <span className="text-xs font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" /> Pending Review
                </span>
            );
        }
        if (uppercase === 'REJECTED' || uppercase === 'CANCELLED') {
            return (
                <span className="text-xs font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 flex items-center gap-1.5">
                    <AlertCircle size={13} /> {status}
                </span>
            );
        }
        return (
            <span className="text-xs font-black uppercase tracking-wider text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 flex items-center gap-1.5">
                {status || 'Unknown'}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl border border-slate-100 shadow-sm p-10">
                <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={40} />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Loading Lab Prescription Inquiry...
                </p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 space-y-4 max-w-lg mx-auto my-12 shadow-sm">
                <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
                <h2 className="text-lg font-bold text-slate-800">Prescription Request Not Found</h2>
                <p className="text-xs text-slate-400">
                    We couldn&apos;t load the prescription inquiry for ticket <strong className="text-slate-700">{activeId || "N/A"}</strong>. It may be assigned to a different account or was removed.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                        onClick={fetchOrderDetails}
                        className="px-5 py-2.5 bg-indigo-50 text-[#3d3f96] rounded-xl text-xs font-bold cursor-pointer hover:bg-indigo-100 transition"
                    >
                        Try Again
                    </button>
                    <button
                        onClick={() => router.push("/vendors/labvendor/dashboard/manageprescriptionorders")}
                        className="px-5 py-2.5 bg-[#3d3f96] text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-[#2e3077] transition"
                    >
                        Back to Inquiries
                    </button>
                </div>
            </div>
        );
    }

    const rxImageUrl = getFullImageUrl(order.prescriptionImage);
    const assignedPhlebo = order.phlebotomist || order.phlebotomistId || order.convertedBooking?.phlebotomist;
    const activePickupOtp = order.tracking?.otp || order.pickupOTP || order.otp || order.convertedBooking?.tracking?.otp;

    return (
        <div className="space-y-6 text-left antialiased max-w-7xl mx-auto pb-12 font-sans select-none">
            <Toaster position="top-right" />

            {/* --- TOP NAVIGATION BAR --- */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg font-black text-slate-900 tracking-tight font-mono">
                                #{order.requestId || order._id}
                            </h1>
                            {order.convertedBooking?.bookingId && (
                                <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                    Booking #{order.convertedBooking.bookingId}
                                </span>
                            )}
                            {renderStatusBadge(order.status)}
                        </div>
                        <p className="text-xs text-slate-400 font-medium">
                            Submitted on {order.createdAt ? new Date(order.createdAt).toLocaleString() : '—'}
                        </p>
                    </div>
                </div>

                {/* Top Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Unlocked Assign / Reassign Button if Home Collection & Paid */}
                    {isHomeCollection && isPaid && (
                        <button
                            type="button"
                            onClick={() => openAssignModal(Boolean(assignedPhlebo))}
                            className="px-4 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
                        >
                            <UserCheck size={14} />
                            <span>{assignedPhlebo ? "Reassign Phlebotomist" : "Assign Phlebotomist"}</span>
                        </button>
                    )}

                    {(currentStatus === 'PENDING REVIEW' || currentStatus === 'PENDING') && (
                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={handleStartReview}
                            className="px-4 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Clock size={14} />}
                            <span>Start Audit &amp; Set Prices</span>
                        </button>
                    )}

                    {!isPaid && !isRejected && (
                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => setShowRejectModal(true)}
                            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            <AlertCircle size={14} />
                            <span>Decline Inquiry (Release Slot)</span>
                        </button>
                    )}
                </div>
            </div>

            {/* --- CONFIRMED BOOKING BANNER (Shown when Paid) --- */}
            {isPaid && (
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-6 rounded-3xl shadow-md space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                                <CheckCircle2 size={26} className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-black tracking-tight">
                                    Patient Confirmed &amp; Paid Lab Quotation!
                                </h3>
                                <p className="text-xs text-emerald-100 font-medium mt-0.5">
                                    {isHomeCollection
                                        ? "The patient completed payment. Please assign a certified phlebotomist to collect blood/urine specimens on the scheduled window."
                                        : "The patient completed payment. Sample collection will occur at your diagnostic facility desk."}
                                </p>
                            </div>
                        </div>

                        {activePickupOtp && (
                            <div className="bg-white text-emerald-950 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                                <div>
                                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                                        Doorstep Verification OTP
                                    </span>
                                    <span className="text-xl font-mono font-black tracking-widest text-emerald-700">
                                        {activePickupOtp}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* --- REJECTED / CANCELLED ALERT --- */}
            {isRejected && (
                <div className="bg-rose-50 border border-rose-200 rounded-3xl p-5 text-rose-700 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-wider">Prescription Inquiry {order.status}</h4>
                        <p className="text-xs font-semibold mt-1">
                            {order.rejectReason || "This diagnostic inquiry was closed or rejected. Held appointment slot has been released."}
                        </p>
                    </div>
                </div>
            )}

            {/* --- MAIN GRID WORKSPACE --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* LEFT COLUMN: Customer Profile, Prescription Document & Schedule (5 Cols) */}
                <div className="lg:col-span-5 space-y-6">

                    {/* Patient & Account Card */}
                    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <User size={14} className="text-[#3d3f96]" /> Patient &amp; Account
                            </span>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                                {order.collectionType || "Home Collection"}
                            </span>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-extrabold text-slate-800">
                                {order.userId?.name || "Patient Account"}
                            </h3>
                            <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                                <div className="flex items-center gap-2">
                                    <Phone size={13} className="text-slate-400" />
                                    <a href={`tel:${order.userId?.phone}`} className="hover:text-[#3d3f96] hover:underline font-bold">
                                        {order.userId?.phone || "No Phone"}
                                    </a>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Mail size={13} className="text-slate-400" />
                                    <span className="truncate">{order.userId?.email || "No Email"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Family / Patient Members Breakdown */}
                        {order.patients && order.patients.length > 0 && (
                            <div className="pt-3 border-t border-slate-100 space-y-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                                    Registered Patients ({order.patients.length})
                                </span>
                                <div className="space-y-1">
                                    {order.patients.map((p, idx) => (
                                        <div key={idx} className="p-2 rounded-xl bg-slate-50 text-xs font-bold text-slate-700 flex justify-between">
                                            <span>{p.name} ({p.relation || 'Self'})</span>
                                            <span className="text-slate-400 font-normal">{p.gender || ''} {p.age ? `• ${p.age} yrs` : ''}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Sample Collection Address */}
                        {order.address && (
                            <div className="pt-3 border-t border-slate-100 space-y-1">
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                    <MapPin size={11} className="text-[#3d3f96]" /> Home Collection Address
                                </span>
                                <strong className="text-xs font-black text-slate-800 block">
                                    {order.address.name} {order.address.phone ? `(${order.address.phone})` : ''}
                                </strong>
                                <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                                    {[order.address.houseNo, order.address.sector, order.address.landmark, order.address.city, order.address.pincode]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* --- PHLEBOTOMIST FLEET DISPATCH CARD (HOME COLLECTION ONLY) --- */}
                    {isHomeCollection && (
                        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        <Truck size={14} className="text-[#3d3f96]" /> Phlebotomist Dispatch
                                    </span>
                                </div>
                                {assignedPhlebo && isPaid && (
                                    <button
                                        type="button"
                                        onClick={() => openAssignModal(true)}
                                        className="text-xs font-bold text-[#3d3f96] hover:underline cursor-pointer"
                                    >
                                        Reassign Staff
                                    </button>
                                )}
                            </div>

                            {isPaid ? (
                                assignedPhlebo ? (
                                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-[#3d3f96] flex items-center justify-center font-black text-sm">
                                                    {assignedPhlebo.name ? assignedPhlebo.name.charAt(0).toUpperCase() : <Truck size={18} />}
                                                </div>
                                                <div className="text-xs">
                                                    <p className="font-black text-slate-900 text-sm">{assignedPhlebo.name || "Phlebotomist"}</p>
                                                    <a href={`tel:${assignedPhlebo.phone}`} className="text-slate-500 font-semibold hover:text-[#3d3f96] hover:underline block">
                                                        Ph: {assignedPhlebo.phone || "N/A"}
                                                    </a>
                                                </div>
                                            </div>

                                            {assignedPhlebo.status && (
                                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                                                    assignedPhlebo.status.toLowerCase() === 'busy'
                                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                }`}>
                                                    {assignedPhlebo.status}
                                                </span>
                                            )}
                                        </div>

                                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                                            <button
                                                type="button"
                                                onClick={() => inspectDriver(assignedPhlebo._id || assignedPhlebo)}
                                                className="text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
                                            >
                                                <span>View Profile &amp; Route</span>
                                                <ExternalLink size={11} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 space-y-2">
                                        <Truck size={26} className="mx-auto text-[#3d3f96]" />
                                        <p className="text-xs text-slate-800 font-bold">Quotation Paid! Assign Phlebotomist</p>
                                        <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                                            Payment confirmed. Please dispatch a team member to draw blood/urine samples.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => openAssignModal(false)}
                                            className="mt-1 px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 mx-auto cursor-pointer"
                                        >
                                            <Truck size={14} />
                                            <span>Assign Phlebotomist</span>
                                        </button>
                                    </div>
                                )
                            ) : (
                                <div className="text-center py-5 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 space-y-1.5">
                                    <Lock size={20} className="mx-auto text-slate-300" />
                                    <p className="text-xs text-slate-500 font-bold">Awaiting Patient Payment</p>
                                    <p className="text-[11px] text-slate-400">
                                        Phlebotomist fleet assignment unlocks automatically as soon as the patient approves your quote and pays.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Schedule & Appointment Window */}
                    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <Clock size={14} className="text-[#3d3f96]" /> Scheduled Sample Collection Window
                        </span>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 block uppercase">Preferred Date</span>
                                <strong className="text-slate-800 font-black block mt-0.5">
                                    {order.appointmentDate
                                        ? new Date(order.appointmentDate).toLocaleDateString()
                                        : '—'}
                                </strong>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-400 block uppercase">Time Slot</span>
                                <strong className="text-[#3d3f96] font-black block mt-0.5">
                                    {order.appointmentTime || '08:00 AM - 09:00 AM'}
                                </strong>
                            </div>
                        </div>
                    </div>

                    {/* Prescription Document Slip */}
                    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                <FileText size={14} className="text-[#3d3f96]" /> Doctor's Lab Slip
                            </span>
                            {rxImageUrl && (
                                <a
                                    href={rxImageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-bold text-[#3d3f96] hover:underline flex items-center gap-1"
                                >
                                    <ExternalLink size={12} /> View Full
                                </a>
                            )}
                        </div>

                        {rxImageUrl ? (
                            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 relative group max-h-[380px] flex items-center justify-center p-1">
                                <img
                                    src={rxImageUrl}
                                    alt="Prescription Slip"
                                    className="max-h-[360px] w-auto object-contain rounded-xl"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
                                No document attached.
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Lab Test Pricing Workbench & Bill Submission (7 Cols) */}
                <div className="lg:col-span-7 space-y-6">

                    {/* VIEW MODE: If Bill already exists AND vendor is not actively editing */}
                    {order.verifiedBill && !isEditingBill ? (
                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        <ReceiptText size={15} className="text-[#3d3f96]" /> Active Diagnostic Quote
                                    </span>
                                    <h3 className="text-base font-black text-slate-900 mt-0.5">
                                        {isPaid ? 'Final Confirmed Lab Bill' : 'Quotation Dispatched to Patient'}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-2">
                                    {!isPaid && !isRejected && (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingBill(true)}
                                            className="px-3.5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Edit3 size={13} />
                                            <span>Revise Test Quotation</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Verified Items Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-black bg-slate-50/70">
                                            <th className="py-3 px-3">Diagnostic Test / Investigation</th>
                                            <th className="py-3 px-3 text-center">Qty / Patients</th>
                                            <th className="py-3 px-3 text-right">Standard MRP</th>
                                            <th className="py-3 px-3 text-right">Your Rate</th>
                                            <th className="py-3 px-3 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                                        {order.verifiedBill.items?.map((item, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50/50">
                                                <td className="py-3 px-3">
                                                    <strong className="block text-slate-900 font-bold">{item.name}</strong>
                                                </td>
                                                <td className="py-3 px-3 text-center font-bold">{item.quantity}</td>
                                                <td className="py-3 px-3 text-right font-mono text-slate-400 line-through">
                                                    ₹{item.mrp || item.pricePerUnit}
                                                </td>
                                                <td className="py-3 px-3 text-right font-mono font-bold text-[#3d3f96]">
                                                    ₹{item.pricePerUnit}
                                                </td>
                                                <td className="py-3 px-3 text-right font-mono font-black text-slate-900">
                                                    ₹{item.totalPrice || (item.pricePerUnit * item.quantity)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Invoice Summary Breakdown */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs">
                                <div className="flex justify-between text-slate-500 font-semibold">
                                    <span>Diagnostic Tests Subtotal</span>
                                    <span className="font-mono">₹{order.verifiedBill.itemTotal || 0}</span>
                                </div>
                                <div className="flex justify-between text-slate-500 font-semibold">
                                    <span>Home Visit Phlebotomist Fee</span>
                                    <span className="font-mono">₹{order.verifiedBill.deliveryCharge || 0}</span>
                                </div>
                                <div className="pt-2 border-t border-slate-200 flex justify-between text-slate-900 font-black text-sm">
                                    <span>Total Payable by Patient</span>
                                    <span className="font-mono text-[#3d3f96] text-base font-extrabold">
                                        ₹{order.verifiedBill.totalAmount || 0}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* EDIT / CREATE MODE: Lab Custom Price Creator */
                        <form onSubmit={handleSubmitBill} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <span className="text-xs font-black uppercase tracking-wider text-[#3d3f96] flex items-center gap-1.5">
                                        <FlaskConical size={15} /> Lab Quotation Workbench
                                    </span>
                                    <h3 className="text-base font-black text-slate-900 mt-0.5">
                                        Audit Tests &amp; Send Certified Quote
                                    </h3>
                                    <p className="text-[11px] text-slate-400 font-medium">
                                        Set your laboratory offer prices, test panel MRPs, and phlebotomy home collection fees.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {order.verifiedBill && (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingBill(false)}
                                            className="px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs rounded-xl transition cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={addItemRow}
                                        className="px-3.5 py-2 bg-[#3d3f96]/10 text-[#3d3f96] hover:bg-[#3d3f96]/20 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                                    >
                                        <Plus size={14} /> Add Test
                                    </button>
                                </div>
                            </div>

                            {/* Line Items List */}
                            <div className="space-y-3.5">
                                {billedItems.map((item, index) => {
                                    const itemSellingTotal = (Number(item.pricePerUnit || 0) * Number(item.quantity || 0));
                                    const itemMrpTotal = ((Number(item.mrp) > 0 ? Number(item.mrp) : Number(item.pricePerUnit || 0)) * Number(item.quantity || 0));
                                    const discountPercent =
                                        itemMrpTotal > 0 && itemSellingTotal < itemMrpTotal
                                            ? Math.round(((itemMrpTotal - itemSellingTotal) / itemMrpTotal) * 100)
                                            : 0;

                                    return (
                                        <div
                                            key={index}
                                            className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 relative transition hover:border-slate-300"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                                    Investigation #{index + 1}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    {discountPercent > 0 && (
                                                        <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                                            {discountPercent}% OFF MRP
                                                        </span>
                                                    )}
                                                    {billedItems.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeItemRow(index)}
                                                            className="text-slate-400 hover:text-rose-500 transition cursor-pointer p-1"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                                                {/* Test Name */}
                                                <div className="md:col-span-5 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-500">Test / Investigation Name</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="e.g. Complete Blood Count (CBC)"
                                                        value={item.name}
                                                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96]"
                                                    />
                                                </div>

                                                {/* Standard MRP */}
                                                <div className="md:col-span-2 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-500">Standard MRP (₹)</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        placeholder="450"
                                                        value={item.mrp === '' ? '' : item.mrp}
                                                        onChange={(e) => handleItemChange(index, 'mrp', e.target.value)}
                                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono text-slate-800 outline-none focus:border-[#3d3f96]"
                                                    />
                                                </div>

                                                {/* Selling Price / Rate */}
                                                <div className="md:col-span-3 space-y-1">
                                                    <label className="text-[10px] font-black text-[#3d3f96] flex items-center gap-1">
                                                        <Tag size={10} /> Quoted Rate (₹)*
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="1"
                                                        required
                                                        placeholder="350"
                                                        value={item.pricePerUnit === '' ? '' : item.pricePerUnit}
                                                        onChange={(e) => handleItemChange(index, 'pricePerUnit', e.target.value)}
                                                        className="w-full px-3 py-2 bg-white border-2 border-[#3d3f96]/30 focus:border-[#3d3f96] rounded-xl text-xs font-black font-mono text-[#3d3f96] outline-none"
                                                    />
                                                </div>

                                                {/* Quantity / Patients */}
                                                <div className="md:col-span-2 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-500">Qty (Patients)</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        required
                                                        placeholder="1"
                                                        value={item.quantity === '' ? '' : item.quantity}
                                                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono text-slate-800 outline-none focus:border-[#3d3f96]"
                                                    />
                                                </div>
                                            </div>

                                            {/* Line Item Total */}
                                            <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px] font-semibold text-slate-500">
                                                <span>Calculation: ₹{Number(item.pricePerUnit || 0)} × {Number(item.quantity || 0)}</span>
                                                <span className="font-mono font-bold text-slate-900">
                                                    Line Total: ₹{itemSellingTotal.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Phlebotomist Home Visit Fee Input */}
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                                <div>
                                    <label className="font-extrabold text-slate-800 block">
                                        Home Phlebotomy Collection Fee (₹)
                                    </label>
                                    <span className="text-[10px] text-slate-400">
                                        Phlebotomist sample pickup travel charge (enter 0 for Free Visit)
                                    </span>
                                </div>
                                <div className="w-36">
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={deliveryCharge === '' ? '' : deliveryCharge}
                                        onChange={(e) => setDeliveryCharge(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black font-mono text-slate-800 outline-none focus:border-[#3d3f96] text-right"
                                    />
                                </div>
                            </div>

                            {/* Live Pricing Summary Box */}
                            <div className="p-5 bg-gradient-to-r from-indigo-50/70 to-purple-50/50 rounded-2xl border border-indigo-100 space-y-3">
                                <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                                    <span>Tests Subtotal:</span>
                                    <span className="font-mono font-bold text-slate-800">₹{calculatedItemTotal.toFixed(2)}</span>
                                </div>

                                {customerSavings > 0 && (
                                    <div className="flex items-center justify-between text-xs text-emerald-600 font-bold">
                                        <span className="flex items-center gap-1">
                                            <Sparkles size={12} /> Total Diagnostic Savings:
                                        </span>
                                        <span className="font-mono">- ₹{customerSavings.toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
                                    <span>Home Visit Fee:</span>
                                    <span className="font-mono font-bold text-slate-800">₹{Number(deliveryCharge || 0).toFixed(2)}</span>
                                </div>

                                <div className="pt-2 border-t border-indigo-200 flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] font-black uppercase tracking-wider text-[#3d3f96] block">
                                            Total Patient Quotation
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                            Formula: Math.round(itemTotal + deliveryCharge)
                                        </span>
                                    </div>
                                    <div className="font-mono text-2xl font-black text-[#3d3f96]">
                                        ₹{calculatedGrandTotal}
                                    </div>
                                </div>
                            </div>

                            {/* Submit Bill Button */}
                            <div className="pt-2 flex items-center justify-end gap-3">
                                <button
                                    type="submit"
                                    disabled={actionLoading || isRejected || isPaid}
                                    className="px-6 py-3.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {actionLoading ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Send size={16} />
                                    )}
                                    <span>Submit Quotation &amp; Notify Patient</span>
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* ===================================================
                MODAL: PHLEBOTOMIST DISPATCH SELECTOR
            =================================================== */}
            {showAssignModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />

                    <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                            <div>
                                <h3 className="text-sm font-black text-slate-900">
                                    {isReassigning ? "Reassign Phlebotomist" : "Assign Phlebotomist"}
                                </h3>
                                <p className="text-[11px] text-slate-500 font-medium">Select a field staff member for sample collection</p>
                            </div>
                            <button onClick={() => setShowAssignModal(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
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
                                                    {phlebo.name?.charAt(0) || "P"}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-900">{phlebo.name}</p>
                                                    <span className="text-[10px] text-slate-500">Ph: {phlebo.phone}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${
                                                        isAvailable
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                            : "bg-amber-50 text-amber-700 border-amber-200"
                                                    }`}
                                                >
                                                    {phlebo.status}
                                                </span>
                                                <button
                                                    disabled={actionLoading}
                                                    onClick={() => handleAssignDriver(phlebo._id)}
                                                    className="px-3 py-1 bg-[#3d3f96] hover:bg-[#2d2f75] text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50"
                                                >
                                                    Assign
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-center py-6 text-xs text-slate-400">No active phlebotomists found online.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ===================================================
                MODAL: INSPECT PHLEBOTOMIST PROFILE & ROUTE
            =================================================== */}
            {inspectedPhlebotomist && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setInspectedPhlebotomist(null)} />

                    <div className="bg-white rounded-[2rem] max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                            <h3 className="text-sm font-black text-slate-900">Phlebotomist Profile &amp; Route</h3>
                            <button onClick={() => setInspectedPhlebotomist(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                                <X size={16} />
                            </button>
                        </div>

                        {/* Profile info */}
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl mb-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center">
                                {inspectedPhlebotomist.phlebotomist?.name?.charAt(0) || <Truck size={20} />}
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900">{inspectedPhlebotomist.phlebotomist?.name}</h4>
                                <p className="text-xs text-slate-500">Ph: {inspectedPhlebotomist.phlebotomist?.phone}</p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold mt-0.5">
                                    <span>Vehicle: {inspectedPhlebotomist.phlebotomist?.vehicleType || "Bike"} ({inspectedPhlebotomist.phlebotomist?.vehicleNumber || "Standard"})</span>
                                    <span>•</span>
                                    <span>Status: <strong className="text-indigo-600">{inspectedPhlebotomist.phlebotomist?.status}</strong></span>
                                </div>
                            </div>
                        </div>

                        {/* Active Task / Booking Timeline */}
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
                            <p className="text-xs text-slate-400 text-center py-3">No other active bookings currently in transit.</p>
                        )}

                        <button
                            onClick={() => setInspectedPhlebotomist(null)}
                            className="w-full mt-4 py-2.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* --- REJECT / DECLINE MODAL (Releases held slot) --- */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2 text-rose-600 font-black text-sm">
                                <AlertCircle size={18} />
                                <span>Decline Prescription Inquiry</span>
                            </div>
                            <button
                                onClick={() => setShowRejectModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <p className="text-xs text-slate-600">
                            Select or enter a reason. <strong>Note:</strong> Declining releases the held appointment slot for other users immediately:
                        </p>

                        <div className="space-y-1.5">
                            <span className="text-[10px] font-black uppercase text-slate-400">Presets:</span>
                            {presetRejectReasons.map((reason, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setRejectReason(reason)}
                                    className="w-full text-left text-[11px] p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold border border-slate-100 transition truncate cursor-pointer"
                                >
                                    • {reason}
                                </button>
                            ))}
                        </div>

                        <textarea
                            rows={3}
                            placeholder="Type a custom reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-rose-500 focus:bg-white transition"
                        />

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setShowRejectModal(false)}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={actionLoading || !rejectReason.trim()}
                                onClick={handleRejectRequest}
                                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                {actionLoading ? <Loader2 size={13} className="animate-spin" /> : null}
                                <span>Release Slot &amp; Decline</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}