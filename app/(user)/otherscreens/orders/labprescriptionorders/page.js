"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    FileText,
    Clock,
    CheckCircle2,
    AlertCircle,
    Loader2,
    CreditCard,
    ChevronRight,
    ChevronLeft,
    Receipt,
    RefreshCw,
    MapPin,
    Sparkles,
    Lock,
    FlaskConical,
    Calendar,
    User
} from 'lucide-react';

import UserAPI from '../../../../services/UserAPI';
import { useNotification } from '../../../../context/NotificationContext';

const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";
const PLACEHOLDER_LAB = "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=200";

const getMediaUrl = (path) => {
    if (!path) return PLACEHOLDER_LAB;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const cleanBase = BASE_SERVER_URL.replace(/\/+$/, '');
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
};

export default function LabPrescriptionOrdersPage() {
    const router = useRouter();
    const { showNotification } = useNotification();

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchRequests = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const res = await UserAPI.getUserPrescriptionRequests();
            if (res && res.success) {
                setRequests(res.data || []);
                setTotalPages(res.totalPages || 1);
                if (isRefresh) showNotification("Diagnostic quotes refreshed!", "success");
            } else {
                showNotification(res?.message || "Failed to load prescription requests.", "error");
            }
        } catch (err) {
            console.error("Error loading lab prescription requests:", err);
            showNotification(err?.response?.data?.message || err?.message || "Failed to fetch quotes.", "error");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [showNotification]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    // Strictly uses MongoDB _id to navigate
    const goToDetail = (mongoId) => {
        if (!mongoId) return;
        router.push(`/otherscreens/orders/labprescriptionorderdetail/${mongoId}`);
    };

    const computeBillAmount = (req) => {
        if (req.billSummary?.totalAmount !== undefined && req.billSummary?.totalAmount !== null) {
            return Number(req.billSummary.totalAmount);
        }
        if (req.totalPayable !== undefined && req.totalPayable !== null) {
            return Number(req.totalPayable);
        }
        if (req.totalAmount !== undefined && req.totalAmount !== null) {
            return Number(req.totalAmount);
        }
        return null;
    };

    const renderStatusBadge = (req) => {
        const statusUpper = (req.status || '').toUpperCase().trim();

        if (statusUpper === 'CONFIRMED' || statusUpper === 'COMPLETED' || req.bookingId) {
            return (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300">
                    <CheckCircle2 size={11} className="text-emerald-600" /> Booking Confirmed
                </span>
            );
        }
        if (statusUpper === 'BILL GENERATED' || statusUpper === 'QUOTED' || statusUpper === 'PENDING PAYMENT') {
            return (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-300 animate-pulse">
                    <Sparkles size={11} className="text-amber-600" /> Quote Ready • Pay Now
                </span>
            );
        }
        if (statusUpper === 'CANCELLED' || statusUpper === 'REJECTED') {
            return (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                    <AlertCircle size={11} className="text-rose-500" /> Cancelled
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                <Clock size={11} className="text-amber-500" /> Pending Lab Review
            </span>
        );
    };

    return (
        <div className="max-w-[1200px] mx-auto py-6 px-4 sm:px-6 space-y-6 text-left select-none antialiased">

            {/* TOP HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/otherscreens/orders/laborders')}
                        className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition shadow-xs cursor-pointer"
                        title="Back to Lab Bookings"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                Uploaded Lab Prescriptions &amp; Quotes
                            </h1>
                            <span className="text-[10px] font-black uppercase text-[#3d3f96] bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-lg">
                                Pathology Rx
                            </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-400 mt-0.5">
                            Track diagnostic reviews, approve lab bills, and confirm blood sample collection.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => fetchRequests(true)}
                        disabled={refreshing}
                        className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw size={13} className={refreshing ? "animate-spin text-[#3d3f96]" : ""} />
                        <span>Refresh Quotes</span>
                    </button>
                </div>
            </div>

            {/* LIST OR EMPTY */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-28 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
                    <Loader2 className="animate-spin text-[#3d3f96]" size={32} />
                    <p className="text-xs font-black text-slate-700 uppercase tracking-widest">
                        Scanning Diagnostic Ledgers...
                    </p>
                </div>
            ) : requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm border-dashed space-y-3">
                    <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center mx-auto">
                        <FlaskConical size={28} />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-800">No Diagnostic Quotes Found</h3>
                    <p className="text-xs text-slate-400 max-w-sm font-medium">
                        You have not submitted any doctor prescription for lab quotations yet.
                    </p>
                    <button
                        onClick={() => router.push('/otherscreens/labprescription')}
                        className="mt-2 bg-[#3d3f96] text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md hover:bg-[#2d2f75] transition cursor-pointer"
                    >
                        Upload Diagnostic Rx Now
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {requests.map((req) => {
                        const lab = req.labId || req.lab || {};
                        // Strictly extract MongoDB document _id
                        const mongoId = req._id;
                        const statusUpper = (req.status || '').toUpperCase().trim();
                        const isConfirmed = Boolean(req.bookingId) || statusUpper === 'CONFIRMED';
                        const isQuoteReady = !isConfirmed && (statusUpper === 'BILL GENERATED' || statusUpper === 'QUOTED' || statusUpper === 'PENDING PAYMENT');
                        const isCancelled = statusUpper === 'CANCELLED' || statusUpper === 'REJECTED';
                        const billTotal = computeBillAmount(req);

                        return (
                            <div
                                key={mongoId || req.requestId}
                                onClick={() => goToDetail(mongoId)}
                                className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden cursor-pointer group"
                            >
                                <div
                                    className={`absolute top-0 bottom-0 left-0 w-1.5 ${isConfirmed
                                            ? 'bg-emerald-500'
                                            : isQuoteReady
                                                ? 'bg-amber-500 animate-pulse'
                                                : isCancelled
                                                    ? 'bg-rose-500'
                                                    : 'bg-[#3d3f96]'
                                        }`}
                                />

                                {/* 1. Identity & Lab Info */}
                                <div className="flex items-center gap-4 min-w-0 flex-1 pl-2">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0">
                                        <img
                                            src={getMediaUrl(lab.profileImage)}
                                            alt={lab.name || "Lab"}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                            onError={(e) => { e.target.src = PLACEHOLDER_LAB; }}
                                        />
                                    </div>

                                    <div className="space-y-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-xs font-black uppercase font-mono text-slate-900 group-hover:text-[#3d3f96] transition-colors">
                                                #{req.requestId || mongoId}
                                            </span>
                                            {req.bookingId && (
                                                <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                                    Booking #{req.bookingId}
                                                </span>
                                            )}
                                            <span className="text-slate-300">•</span>
                                            <span className="text-[10px] font-bold text-slate-400">
                                                {req.appointmentDate ? new Date(req.appointmentDate).toLocaleDateString() : 'Today'}
                                            </span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-[9px] font-bold uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                                {req.collectionType || "Home Collection"}
                                            </span>
                                        </div>

                                        <h4 className="text-sm sm:text-base font-black text-slate-900 truncate">
                                            {lab.name || "Accredited Diagnostic Lab"}
                                        </h4>

                                        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold flex-wrap">
                                            <span className="flex items-center gap-1">
                                                <User size={12} className="text-[#3d3f96]" />
                                                Patient: <strong>{req.patientName || "Self"}</strong>
                                            </span>
                                            {req.appointmentTime && (
                                                <>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={11} /> {req.appointmentTime}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Quotation / Status */}
                                <div className="flex items-center justify-between lg:justify-center gap-6 border-t lg:border-t-0 lg:border-x border-slate-100 pt-3 lg:pt-0 lg:px-8 shrink-0">
                                    <div className="space-y-1">
                                        <span className="text-[9px] font-black uppercase text-slate-400 block">
                                            Quotation Status
                                        </span>
                                        <div>{renderStatusBadge(req)}</div>
                                    </div>

                                    {billTotal !== null ? (
                                        <div className="space-y-0.5 text-right lg:text-left">
                                            <span className="text-[9px] font-black uppercase text-slate-400 block">
                                                Quoted Bill
                                            </span>
                                            <span className="font-mono font-black text-lg text-emerald-600">
                                                ₹{billTotal}
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="space-y-0.5 text-right lg:text-left">
                                            <span className="text-[9px] font-black uppercase text-slate-400 block">
                                                Quoted Bill
                                            </span>
                                            <span className="text-xs font-bold text-slate-400 italic">
                                                Awaiting Lab Audit
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Action */}
                                <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                                    {isConfirmed ? (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                goToDetail(mongoId);
                                            }}
                                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Receipt size={14} />
                                            <span>View Booking</span>
                                            <ChevronRight size={14} />
                                        </button>
                                    ) : isQuoteReady ? (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                goToDetail(mongoId);
                                            }}
                                            className="px-5 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-sm transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                                        >
                                            <CreditCard size={14} />
                                            <span>Review &amp; Pay</span>
                                            <ChevronRight size={14} />
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                goToDetail(mongoId);
                                            }}
                                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-2xl transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Lock size={13} className="text-amber-500" />
                                            <span>View Details</span>
                                            <ChevronRight size={14} />
                                        </button>
                                    )}
                                </div>

                            </div>
                        );
                    })}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-4 px-2">
                            <span className="text-xs font-bold text-slate-400">
                                Page <strong className="text-slate-800">{currentPage}</strong> of {totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                                >
                                    <ChevronLeft size={14} /> Previous
                                </button>
                                <button
                                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                                >
                                    Next <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}