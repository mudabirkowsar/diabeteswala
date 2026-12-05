"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Stethoscope,
    Search,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Pill,
    User,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    ArrowRight,
    Clock,
    CreditCard,
    Check
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Exact import location as configured in your project
import PharmacyAPI from '../../../../services/PharmacyVendorAPI';

export default function DoctorReferralsPage() {
    const router = useRouter();

    // --- State ---
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filters & Pagination based on updated API parameters
    const [acceptanceFilter, setAcceptanceFilter] = useState(''); // '' (All), 'Pending', 'Accepted', 'Rejected'
    const [statusFilter, setStatusFilter] = useState(''); // '' (All), 'Sent', 'Dispensed', 'Cancelled'
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalDocs, setTotalDocs] = useState(0);

    // Reject Modal State
    const [rejectModal, setRejectModal] = useState({
        isOpen: false,
        appointmentId: null,
        bookingId: '',
        reason: '',
        loading: false
    });

    // Accept Action loader per item
    const [acceptingId, setAcceptingId] = useState(null);

    // --- Fetch Referrals with updated Query Params ---
    const fetchReferrals = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            const params = {
                page,
                limit: 15,
                ...(acceptanceFilter && { acceptanceStatus: acceptanceFilter }),
                ...(statusFilter && { status: statusFilter }),
                ...(searchTerm.trim() && { search: searchTerm.trim() })
            };

            const res = await PharmacyAPI.getClinicPharmacyDoctorReferrals(params);
            if (res.success) {
                setReferrals(res.data || []);
                setTotalPages(res.totalPages || 1);
                setCurrentPage(res.currentPage || 1);
                setTotalDocs(res.totalDocs || 0);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            toast.error(error?.response?.data?.message || 'Failed to load doctor referrals');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [acceptanceFilter, statusFilter, searchTerm]);

    useEffect(() => {
        fetchReferrals(1);
    }, [fetchReferrals]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchReferrals(currentPage);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchReferrals(1);
    };

    // --- Accept Handler ---
    const handleAccept = async (appointmentId, bookingId) => {
        try {
            setAcceptingId(appointmentId);
            const res = await PharmacyAPI.respondToPharmacyDoctorReferral(appointmentId, {
                action: 'Accept',
                notes: 'Accepted at pharmacy counter'
            });

            if (res.success) {
                toast.success(`Referral #${bookingId} accepted successfully!`);

                // Optimistically mark as Accepted in local state
                setReferrals((prev) =>
                    prev.map((item) => {
                        const targetId = item.appointmentId || item._id;
                        if (targetId === appointmentId) {
                            return {
                                ...item,
                                acceptanceStatus: 'Accepted',
                                respondedAt: new Date().toISOString()
                            };
                        }
                        return item;
                    })
                );

                fetchReferrals(currentPage);
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || '';

            if (errorMsg.toLowerCase().includes('already been accepted')) {
                toast.success('This request is already accepted.');
                setReferrals((prev) =>
                    prev.map((item) => {
                        const targetId = item.appointmentId || item._id;
                        if (targetId === appointmentId) {
                            return { ...item, acceptanceStatus: 'Accepted' };
                        }
                        return item;
                    })
                );
            } else {
                toast.error(errorMsg || 'Failed to accept referral');
            }
        } finally {
            setAcceptingId(null);
        }
    };

    // --- Reject Handlers ---
    const openRejectModal = (appointmentId, bookingId) => {
        setRejectModal({
            isOpen: true,
            appointmentId,
            bookingId,
            reason: '',
            loading: false
        });
    };

    const handleConfirmReject = async () => {
        if (!rejectModal.reason.trim()) {
            return toast.error('Rejection reason is mandatory');
        }

        try {
            setRejectModal((prev) => ({ ...prev, loading: true }));
            const res = await PharmacyAPI.respondToPharmacyDoctorReferral(rejectModal.appointmentId, {
                action: 'Reject',
                rejectionReason: rejectModal.reason.trim()
            });

            if (res.success) {
                toast.success(`Referral #${rejectModal.bookingId} rejected.`);

                setReferrals((prev) =>
                    prev.map((item) => {
                        const targetId = item.appointmentId || item._id;
                        if (targetId === rejectModal.appointmentId) {
                            return {
                                ...item,
                                acceptanceStatus: 'Rejected',
                                status: 'Cancelled',
                                rejectionReason: rejectModal.reason.trim()
                            };
                        }
                        return item;
                    })
                );

                setRejectModal({ isOpen: false, appointmentId: null, bookingId: '', reason: '', loading: false });
                fetchReferrals(currentPage);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to reject referral');
            setRejectModal((prev) => ({ ...prev, loading: false }));
        }
    };

    return (
        <div className="min-h-screen text-slate-800 antialiased ">
            <Toaster position="top-right" />

            <div className="max-w-7xl mx-auto space-y-6">

                {/* --- HEADER --- */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100 shrink-0">
                            <Stethoscope size={24} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                    Doctor Medicine Referrals
                                </h1>
                                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Live Channel
                                </span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                                Accept incoming doctor prescriptions, check stock availability, manage counter billing, and dispense.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
                    >
                        <RefreshCw size={15} className={refreshing ? 'animate-spin text-[#3d3f96]' : ''} />
                        Refresh
                    </button>
                </div>

                {/* --- CONTROLS / FILTER BAR --- */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Acceptance State Filter Tabs */}
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl overflow-x-auto">
                        {[
                            { label: 'All Requests', value: '' },
                            { label: 'Pending Acceptance', value: 'Pending' },
                            { label: 'Accepted', value: 'Accepted' },
                            { label: 'Dispensed', value: 'Dispensed', isDispensedTab: true },
                            { label: 'Rejected', value: 'Rejected' }
                        ].map((tab) => {
                            const isActive = tab.isDispensedTab
                                ? statusFilter === 'Dispensed'
                                : acceptanceFilter === tab.value && statusFilter !== 'Dispensed';

                            return (
                                <button
                                    key={tab.label}
                                    onClick={() => {
                                        if (tab.isDispensedTab) {
                                            setStatusFilter('Dispensed');
                                            setAcceptanceFilter('');
                                        } else {
                                            setStatusFilter('');
                                            setAcceptanceFilter(tab.value);
                                        }
                                        setCurrentPage(1);
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                        isActive
                                            ? 'bg-[#3d3f96] text-white shadow-sm'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Search Field */}
                    <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search Booking ID, Patient, Token, Medicine..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                        />
                    </form>
                </div>

                {/* --- REFERRALS LIST --- */}
                {loading ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                        <RefreshCw size={28} className="animate-spin text-[#3d3f96] mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-500">Loading doctor referrals...</p>
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                            <Pill size={28} />
                        </div>
                        <h3 className="text-base font-bold text-slate-800">No Doctor Referrals Found</h3>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            {searchTerm || acceptanceFilter || statusFilter
                                ? 'No requests match your current filters. Try resetting the search or filter.'
                                : 'There are currently no doctor-referred medicine requests in this channel.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {referrals.map((item) => {
                            const currentId = item.appointmentId || item._id;

                            // Standard Direct Keys from documentation:
                            const acceptanceStatus = item.acceptanceStatus || 'Pending';
                            const isAccepted = acceptanceStatus === 'Accepted';
                            const isRejected = acceptanceStatus === 'Rejected';
                            const isPendingAcceptance = acceptanceStatus === 'Pending';
                            const isDispensed = item.status === 'Dispensed';

                            return (
                                <div
                                    key={currentId}
                                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                                >
                                    {/* Left: OPD Token + Booking ID + Patient Details */}
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center shrink-0">
                                            <span className="text-[10px] font-black uppercase text-[#3d3f96]">Token</span>
                                            <span className="text-sm font-black text-[#3d3f96] leading-none">
                                                {item.formattedToken || '---'}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs font-black text-slate-900 tracking-tight">
                                                    #{item.bookingId}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                                    {item.bookingType || 'Appointment'}
                                                </span>

                                                {/* Pharmacy Fulfillment Status */}
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        isDispensed
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : item.status === 'Cancelled'
                                                            ? 'bg-rose-50 text-[#EB333C] border border-rose-200'
                                                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                                                    }`}
                                                >
                                                    {item.status || 'Sent'}
                                                </span>

                                                {/* Acceptance Status Badge */}
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                                                        isAccepted
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : isRejected
                                                            ? 'bg-rose-50 text-[#EB333C] border border-rose-200'
                                                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    }`}
                                                >
                                                    {isAccepted && <CheckCircle2 size={10} />}
                                                    {isRejected && <XCircle size={10} />}
                                                    {isPendingAcceptance && <Clock size={10} />}
                                                    {isAccepted ? 'Accepted' : isRejected ? 'Rejected' : 'Pending Acceptance'}
                                                </span>
                                            </div>

                                            {/* Patient info */}
                                            <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                                                <span className="font-bold text-slate-900 flex items-center gap-1">
                                                    <User size={12} className="text-slate-400" />
                                                    {item.patient?.name || 'Unknown Patient'}
                                                </span>
                                                <span>•</span>
                                                <span>
                                                    {item.patient?.age ? `${item.patient.age} yrs` : ''} ({item.patient?.gender || 'N/A'})
                                                </span>
                                                <span>•</span>
                                                <span>{item.patient?.phone || 'No phone'}</span>
                                            </div>

                                            {/* Prescribing Doctor */}
                                            {item.referredByDoctor && (
                                                <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 pt-0.5">
                                                    <Stethoscope size={13} className="text-[#3d3f96]" />
                                                    <span>Prescribed by <strong className="text-slate-700">{item.referredByDoctor.name}</strong></span>
                                                    {item.referredByDoctor.cabinNumber && (
                                                        <span className="text-slate-400">({item.referredByDoctor.cabinNumber})</span>
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Middle: Medicines Summary & Calculation info */}
                                    <div className="lg:border-x lg:border-slate-100 lg:px-6 space-y-1">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <Pill size={14} className="text-[#3d3f96]" />
                                            <span>{item.totalMedicinesCount ?? item.medicines?.length ?? 0} Medicines</span>
                                            {item.availableMedicinesCount !== undefined && (
                                                <span className="text-[10px] font-semibold text-emerald-600">
                                                    ({item.availableMedicinesCount} available)
                                                </span>
                                            )}
                                        </div>

                                        <div className="text-xs text-slate-500 max-w-sm line-clamp-1">
                                            {item.medicines?.map((m) => m.name).join(', ') || 'No medicines listed'}
                                        </div>

                                        {/* Billing Amount Preview */}
                                        <div className="flex items-center gap-2 text-xs pt-0.5">
                                            <span className="text-slate-400 font-semibold">Total Amount:</span>
                                            <span className="font-black text-[#3d3f96]">
                                                ₹{(item.totalPharmacyAmount || 0).toFixed(2)}
                                            </span>
                                            {item.paymentStatus && (
                                                <span
                                                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                                        item.paymentStatus === 'Paid'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}
                                                >
                                                    {item.paymentStatus}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: Actions strictly determined by acceptanceStatus */}
                                    <div className="flex items-center gap-2 flex-wrap justify-end">
                                        
                                        {/* CASE 1: Pending Acceptance -> Render Accept and Reject buttons */}
                                        {isPendingAcceptance && (
                                            <>
                                                <button
                                                    onClick={() => handleAccept(currentId, item.bookingId)}
                                                    disabled={acceptingId === currentId}
                                                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                                                >
                                                    <CheckCircle2 size={14} />
                                                    {acceptingId === currentId ? 'Accepting...' : 'Accept'}
                                                </button>

                                                <button
                                                    onClick={() => openRejectModal(currentId, item.bookingId)}
                                                    className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-[#EB333C] border border-rose-200 transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                                >
                                                    <XCircle size={14} />
                                                    Reject
                                                </button>
                                            </>
                                        )}

                                        {/* CASE 2: Accepted -> Render static badge ONLY */}
                                        {isAccepted && (
                                            <span className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 select-none">
                                                <CheckCircle2 size={14} className="text-emerald-600" />
                                                Accepted
                                            </span>
                                        )}

                                        {/* CASE 3: Rejected -> Render rejected status badge */}
                                        {isRejected && (
                                            <span className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-[#EB333C] border border-rose-200 flex items-center gap-1.5 select-none">
                                                <XCircle size={14} className="text-[#EB333C]" />
                                                Rejected
                                            </span>
                                        )}

                                        {/* Dispense Details Navigation (Accessible unless Rejected) */}
                                        {!isRejected && (
                                            <button
                                                onClick={() =>
                                                    router.push(
                                                        `/vendors/pharmacy/dashboard/manageinhouseorders/orderdetail/${currentId}`
                                                    )
                                                }
                                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#3d3f96] hover:bg-[#343580] text-white shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                            >
                                                <span>{isDispensed ? 'View Order' : 'Tick & Dispense'}</span>
                                                <ArrowRight size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* --- PAGINATION CONTROLS --- */}
                {!loading && totalPages > 1 && (
                    <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-slate-200 shadow-sm text-xs font-bold text-slate-600">
                        <div>
                            Showing page <span className="text-slate-900">{currentPage}</span> of{' '}
                            <span className="text-slate-900">{totalPages}</span> ({totalDocs} total)
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => fetchReferrals(currentPage - 1)}
                                disabled={currentPage <= 1}
                                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                onClick={() => fetchReferrals(currentPage + 1)}
                                disabled={currentPage >= totalPages}
                                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

            </div>

            {/* --- REJECT REASON MODAL --- */}
            {rejectModal.isOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2 text-[#EB333C]">
                            <AlertCircle size={20} />
                            <h3 className="text-base font-black text-slate-900">
                                Reject Referral #{rejectModal.bookingId}
                            </h3>
                        </div>

                        <p className="text-xs text-slate-500">
                            Please provide the mandatory rejection reason. This will cancel the referral and notify the attending doctor.
                        </p>

                        <div>
                            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                                Rejection Reason <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                rows={3}
                                value={rejectModal.reason}
                                onChange={(e) =>
                                    setRejectModal((prev) => ({ ...prev, reason: e.target.value }))
                                }
                                placeholder="e.g., Prescribed brand out of stock, dosage inquiry required..."
                                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#EB333C] focus:ring-1 focus:ring-[#EB333C]"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                                onClick={() =>
                                    setRejectModal({
                                        isOpen: false,
                                        appointmentId: null,
                                        bookingId: '',
                                        reason: '',
                                        loading: false
                                    })
                                }
                                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmReject}
                                disabled={rejectModal.loading}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#EB333C] hover:bg-red-700 text-white transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                {rejectModal.loading && <RefreshCw size={12} className="animate-spin" />}
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}