"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
    FaBed,
    FaClock,
    FaUserInjured,
    FaUserMd,
    FaHeartbeat,
    FaRupeeSign,
    FaCheckCircle,
    FaExclamationTriangle,
    FaExchangeAlt,
    FaMoneyBillWave,
    FaSpinner,
    FaRedoAlt,
    FaPrint,
    FaShieldAlt,
    FaTimes,
    FaCreditCard,
    FaMobileAlt,
    FaDoorOpen,
    FaProcedures,
    FaLungs,
    FaSearch,
} from "react-icons/fa";
import ClinicAPI from "../../../../services/ClinicAPI";

export default function ClinicAdmissionHoldsPage() {
    const [holds, setHolds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [toastMessage, setToastMessage] = useState(null);

    // Modals state
    const [paymentModalItem, setPaymentModalItem] = useState(null);
    const [switchBedModalItem, setSwitchBedModalItem] = useState(null);
    const [successAllottedData, setSuccessAllottedData] = useState(null);

    // Payment Form States
    const [paymentMode, setPaymentMode] = useState("Cash");
    const [transactionReference, setTransactionReference] = useState("");
    const [remarks, setRemarks] = useState("");
    const [submittingPayment, setSubmittingPayment] = useState(false);

    // Switch Bed Form States
    const [newBedId, setNewBedId] = useState("");
    const [submittingSwitch, setSubmittingSwitch] = useState(false);
    const [switchError, setSwitchError] = useState("");

    const timerRef = useRef(null);

    const showToast = (message, type = "success") => {
        setToastMessage({ message, type });
        setTimeout(() => setToastMessage(null), 4000);
    };

    // 1. Fetch live queue of active holds
    const fetchPendingHolds = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await ClinicAPI.getPendingBedAdmissionHolds();

            if (res?.success && Array.isArray(res.data)) {
                // Initialize local seconds counter from backend remainingSeconds
                const initializedData = res.data.map((item) => ({
                    ...item,
                    currentRemainingSeconds:
                        item.remainingSeconds !== undefined
                            ? item.remainingSeconds
                            : Math.max(
                                0,
                                Math.floor(
                                    (new Date(item.holdExpiresAt).getTime() - Date.now()) / 1000
                                )
                            ),
                }));
                setHolds(initializedData);
            } else {
                setHolds([]);
            }
        } catch (err) {
            console.error("Failed to load admission holds:", err);
            setError(
                err.response?.data?.message ||
                "Could not retrieve pending bed holds queue."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPendingHolds();
    }, [fetchPendingHolds]);

    // Real-time local countdown timer ticker (ticks every 1s)
    useEffect(() => {
        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = setInterval(() => {
            setHolds((prevHolds) =>
                prevHolds.map((item) => {
                    if (item.currentRemainingSeconds <= 1) {
                        return {
                            ...item,
                            currentRemainingSeconds: 0,
                            isExpired: true,
                        };
                    }
                    return {
                        ...item,
                        currentRemainingSeconds: item.currentRemainingSeconds - 1,
                    };
                })
            );
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, []);

    // Format seconds to "27m 20s"
    const formatSeconds = (totalSeconds) => {
        if (totalSeconds <= 0) return "Expired";
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;
    };

    // 2. Switch Bed Action
    const handleConfirmSwitchBed = async (e) => {
        e.preventDefault();
        if (!newBedId.trim()) {
            setSwitchError("Please enter or select a valid New Bed ID.");
            return;
        }

        try {
            setSubmittingSwitch(true);
            setSwitchError("");
            const targetId =
                switchBedModalItem.admissionAppointmentId ||
                switchBedModalItem.admissionBookingId;

            const res = await ClinicAPI.switchAdmissionHeldBed(targetId, {
                newBedId: newBedId.trim(),
            });

            if (res?.success) {
                showToast(
                    res.message ||
                    `Bed switched to ${res.newWardName || ""} (${res.newBedNumber}). New Deposit: ₹${res.newDepositPayable}`,
                    "success"
                );
                setSwitchBedModalItem(null);
                setNewBedId("");
                fetchPendingHolds();
            }
        } catch (err) {
            console.error("Switch bed failed:", err);
            setSwitchError(
                err.response?.data?.message || "Failed to switch held bed."
            );
        } finally {
            setSubmittingSwitch(false);
        }
    };

    // 3. Confirm Payment & Allot Bed Action
    const handleConfirmPaymentAndAllot = async (e) => {
        e.preventDefault();
        try {
            setSubmittingPayment(true);
            const targetId =
                paymentModalItem.admissionAppointmentId ||
                paymentModalItem.admissionBookingId;

            const payload = {
                paymentMode,
                transactionReference: transactionReference.trim() || undefined,
                remarks: remarks.trim() || "Deposit collected at counter",
            };

            const res = await ClinicAPI.collectAdmissionDepositAndAllotBed(
                targetId,
                payload
            );

            if (res?.success) {
                setSuccessAllottedData({
                    ...res,
                    patient: paymentModalItem.patient,
                    depositAmount: paymentModalItem.depositPayable,
                    paymentMode,
                });
                showToast(res.message || "Bed hold removed & Bed officially allotted!");
                setPaymentModalItem(null);
                setPaymentMode("Cash");
                setTransactionReference("");
                setRemarks("");
                fetchPendingHolds();
            }
        } catch (err) {
            console.error("Payment failed:", err);
            showToast(
                err.response?.data?.message ||
                "Could not process deposit and allot bed.",
                "error"
            );
        } finally {
            setSubmittingPayment(false);
        }
    };

    // Filter search
    const filteredHolds = holds.filter((h) => {
        const q = searchTerm.toLowerCase();
        const nameMatch = h.patient?.name?.toLowerCase().includes(q);
        const bookingMatch = h.admissionBookingId?.toLowerCase().includes(q);
        const wardMatch = h.wardName?.toLowerCase().includes(q);
        const bedMatch = h.bedNumber?.toLowerCase().includes(q);
        const docMatch = h.doctor?.name?.toLowerCase().includes(q);
        return nameMatch || bookingMatch || wardMatch || bedMatch || docMatch;
    });

    return (
        <div className="space-y-8 select-none max-w-7xl mx-auto">
            {/* Toast Alert */}
            {toastMessage && (
                <div
                    className={`fixed top-6 right-6 z-[999999] px-5 py-3 rounded-2xl text-white text-xs font-bold shadow-2xl border border-white/20 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 ${toastMessage.type === "error" ? "bg-rose-600" : "bg-[#3D3F96]"
                        }`}
                >
                    {toastMessage.type === "error" ? (
                        <FaExclamationTriangle />
                    ) : (
                        <FaCheckCircle />
                    )}
                    {toastMessage.message}
                </div>
            )}

            {/* --- Page Header --- */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
                <div>
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-black text-gray-800">
                            Admission Bed Holds Queue
                        </h2>
                        <span className="text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                            <FaClock className="animate-spin text-amber-500" /> Live Window
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        Doctor-recommended inpatient admissions waiting for reception deposit
                        clearance. Expired holds auto-release back to available inventory.
                    </p>
                </div>

                <button
                    onClick={fetchPendingHolds}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-sm self-start sm:self-auto"
                >
                    <FaRedoAlt className={loading ? "animate-spin" : ""} size={11} /> Refresh
                    Holds
                </button>
            </div>

            {/* --- Filter / Search Bar --- */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <span className="text-[10px] uppercase font-black text-gray-400 tracking-wider">
                        Active Counter Queue
                    </span>
                    <h4 className="text-lg font-black text-gray-800 mt-0.5">
                        Pending Bed Allotments
                    </h4>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                        <input
                            type="text"
                            placeholder="Search patient, bed, ward, booking ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none focus:border-[#3D3F96] w-64 md:w-80 font-medium"
                        />
                    </div>

                    <span className="inline-block px-3.5 py-2 rounded-2xl text-xs font-bold bg-[#3D3F96]/10 text-[#3D3F96] shrink-0">
                        {filteredHolds.length} Active Holds
                    </span>
                </div>
            </div>

            {/* --- Error Banner --- */}
            {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-center gap-3 text-rose-700 text-xs font-semibold">
                    <FaExclamationTriangle className="text-base shrink-0" /> {error}
                    <button
                        onClick={fetchPendingHolds}
                        className="underline font-bold ml-auto"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* --- Live Bed Holds Grid --- */}
            {loading ? (
                <div className="py-20 text-center text-slate-400 flex flex-col items-center justify-center">
                    <FaSpinner className="animate-spin text-3xl mb-3 text-[#3D3F96]" />
                    <p className="text-xs font-bold text-slate-500">
                        Syncing pending bed hold queue and timers...
                    </p>
                </div>
            ) : filteredHolds.length === 0 ? (
                <div className="p-16 text-center text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                    <FaProcedures className="text-4xl mx-auto mb-3 text-indigo-300 opacity-60" />
                    <h4 className="text-sm font-black text-slate-700">
                        No Active Bed Holds Pending
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                        All bed admissions are either confirmed, paid, or released back to the
                        ward inventory.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredHolds.map((item) => {
                        const secondsLeft = item.currentRemainingSeconds ?? 0;
                        const isExpiringSoon = secondsLeft <= 300 && secondsLeft > 0; // <= 5 mins
                        const isExpired = secondsLeft <= 0;

                        return (
                            <div
                                key={item.admissionAppointmentId || item.admissionBookingId}
                                className={`bg-white rounded-3xl border transition-all shadow-sm flex flex-col justify-between overflow-hidden ${isExpired
                                    ? "border-rose-200 opacity-75"
                                    : isExpiringSoon
                                        ? "border-amber-300 shadow-amber-500/5 ring-2 ring-amber-400/20"
                                        : "border-gray-100 hover:border-slate-300"
                                    }`}
                            >
                                {/* Hold Timer Header Bar */}
                                <div
                                    className={`p-4 flex items-center justify-between text-xs font-black ${isExpired
                                        ? "bg-rose-50 text-rose-700"
                                        : isExpiringSoon
                                            ? "bg-amber-50 text-amber-800 animate-pulse"
                                            : "bg-indigo-50/70 text-[#3D3F96]"
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <FaClock />
                                        <span>
                                            {isExpired
                                                ? "Hold Expired (Auto-Releasing)"
                                                : `Hold Window: ${formatSeconds(secondsLeft)} remaining`}
                                        </span>
                                    </div>

                                    <span className="font-mono text-[11px] bg-white/80 px-2.5 py-0.5 rounded-lg border border-black/5">
                                        {item.admissionBookingId}
                                    </span>
                                </div>

                                {/* Card Main Body */}
                                <div className="p-6 space-y-5 flex-1">
                                    {/* Patient & Doctor Row */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-base font-black text-slate-800">
                                                    {item.patient?.name}
                                                </h3>
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                                    {item.patient?.gender}, {item.patient?.age} Yrs
                                                </span>
                                                {item.triageLevel && (
                                                    <span
                                                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${item.triageLevel === "Urgent" ||
                                                            item.triageLevel === "Emergency"
                                                            ? "bg-rose-100 text-rose-700"
                                                            : "bg-sky-100 text-sky-700"
                                                            }`}
                                                    >
                                                        {item.triageLevel}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-400 font-medium">
                                                Phone: {item.patient?.phone} &bull; Ref OPD: #
                                                {item.parentOpdBooking?.formattedToken || "OPD"} (
                                                {item.parentOpdBooking?.opdBookingId || "Direct"})
                                            </div>
                                        </div>

                                        {/* Doctor Info */}
                                        <div className="text-right">
                                            <div className="text-xs font-black text-slate-700">
                                                {item.doctor?.name}
                                            </div>
                                            <div className="text-[10px] text-slate-400">
                                                {item.doctor?.speciality} &bull; {item.doctor?.cabinNumber}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bed & Ward Allotment Block */}
                                    <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                                        <div>
                                            <span className="text-[10px] font-black uppercase text-slate-400 block">
                                                Ward
                                            </span>
                                            <span className="text-xs font-black text-slate-800 mt-0.5 block">
                                                {item.wardName}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-[10px] font-black uppercase text-slate-400 block">
                                                Held Bed No.
                                            </span>
                                            <span className="text-xs font-black text-[#3D3F96] mt-0.5 flex items-center justify-center gap-1">
                                                <FaBed size={12} /> {item.bedNumber}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-[10px] font-black uppercase text-slate-400 block">
                                                Ventilator
                                            </span>
                                            <span
                                                className={`text-xs font-black mt-0.5 inline-flex items-center gap-1 ${item.isVentilatorAvailable
                                                    ? "text-emerald-600"
                                                    : "text-slate-400"
                                                    }`}
                                            >
                                                <FaLungs size={11} />
                                                {item.isVentilatorAvailable ? "Attached" : "No"}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-[10px] font-black uppercase text-slate-400 block">
                                                Est. Duration
                                            </span>
                                            <span className="text-xs font-black text-slate-800 mt-0.5 block">
                                                {item.stayDays || 1} Day(s)
                                            </span>
                                        </div>
                                    </div>

                                    {/* Vitals at Admission */}
                                    {item.vitalsAtAdmission && (
                                        <div className="grid grid-cols-4 gap-2 text-center text-xs">
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[9px] uppercase font-bold text-slate-400 block">
                                                    BP
                                                </span>
                                                <span className="font-black text-slate-700">
                                                    {item.vitalsAtAdmission.bp || "-"}
                                                </span>
                                            </div>
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[9px] uppercase font-bold text-slate-400 block">
                                                    Pulse
                                                </span>
                                                <span className="font-black text-slate-700">
                                                    {item.vitalsAtAdmission.pulse || "-"}
                                                </span>
                                            </div>
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[9px] uppercase font-bold text-slate-400 block">
                                                    Temp
                                                </span>
                                                <span className="font-black text-slate-700">
                                                    {item.vitalsAtAdmission.temp || "-"}
                                                </span>
                                            </div>
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[9px] uppercase font-bold text-slate-400 block">
                                                    SpO2
                                                </span>
                                                <span className="font-black text-slate-700">
                                                    {item.vitalsAtAdmission.spo2 || "-"}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Admission Reason & Insurance */}
                                    <div className="space-y-1.5 text-xs">
                                        {item.bookingReason && (
                                            <p className="text-slate-500 italic">
                                                &ldquo;{item.bookingReason}&rdquo;
                                            </p>
                                        )}

                                        <div className="flex items-center gap-2 pt-1 text-[11px] font-bold">
                                            <FaShieldAlt
                                                className={
                                                    item.insuranceDetails?.hasInsurance
                                                        ? "text-emerald-500"
                                                        : "text-slate-300"
                                                }
                                            />
                                            <span className="text-slate-500">
                                                {item.insuranceDetails?.hasInsurance
                                                    ? `Insured: ${item.insuranceDetails.companyName} (${item.insuranceDetails.insuranceNumber})`
                                                    : "Self-Pay Patient (No Active Claim)"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Action Footer */}
                                <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <span className="text-[10px] font-black uppercase text-slate-400 block">
                                            Required Deposit Payable
                                        </span>
                                        <div className="text-lg font-black text-slate-800 flex items-center">
                                            <FaRupeeSign size={14} />
                                            {item.depositPayable?.toLocaleString("en-IN") || 0}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {/* Switch Bed Option */}
                                        {/* <button
                                            type="button"
                                            disabled={isExpired}
                                            onClick={() => {
                                                setSwitchBedModalItem(item);
                                                setNewBedId("");
                                                setSwitchError("");
                                            }}
                                            className="px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-40"
                                            title="Switch to another bed before paying"
                                        >
                                            <FaExchangeAlt size={10} /> Switch Bed
                                        </button> */}

                                        {/* Collect Payment & Confirm Allotment */}
                                        <button
                                            type="button"
                                            disabled={isExpired}
                                            onClick={() => {
                                                setPaymentModalItem(item);
                                                setPaymentMode("Cash");
                                                setTransactionReference("");
                                                setRemarks(
                                                    `Collected ${item.stayDays}-day deposit for ${item.wardName} (${item.bedNumber})`
                                                );
                                            }}
                                            className="px-4 py-2.5 rounded-2xl bg-[#3D3F96] hover:bg-[#2C2E75] text-white text-xs font-black shadow-lg shadow-indigo-950/15 transition-all flex items-center gap-2 disabled:opacity-40"
                                        >
                                            <FaMoneyBillWave /> Collect & Allot
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL 1: COLLECT COUNTER DEPOSIT & ALLOT BED                             */}
            {/* ========================================================================= */}
            {paymentModalItem && (
                <div className="fixed inset-0 z-[999999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 sm:p-7 w-full max-w-md shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-base">
                                    <FaMoneyBillWave />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-slate-800">
                                        Collect Deposit & Allot Bed
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-bold">
                                        Booking: {paymentModalItem.admissionBookingId}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setPaymentModalItem(null)}
                                className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
                            >
                                <FaTimes size={12} />
                            </button>
                        </div>

                        {/* Quick Context Summary */}
                        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                            <div className="flex justify-between">
                                <span className="text-slate-500 font-bold">Patient:</span>
                                <span className="font-black text-slate-800">
                                    {paymentModalItem.patient?.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500 font-bold">Bed & Ward:</span>
                                <span className="font-black text-[#3D3F96]">
                                    {paymentModalItem.wardName} - {paymentModalItem.bedNumber}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500 font-bold">Deposit Payable:</span>
                                <span className="font-black text-emerald-700 text-sm">
                                    ₹{paymentModalItem.depositPayable?.toLocaleString("en-IN")}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleConfirmPaymentAndAllot} className="space-y-4">
                            {/* Payment Mode Selection */}
                            <div>
                                <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                                    Payment Mode
                                </label>
                                <select
                                    value={paymentMode}
                                    onChange={(e) => setPaymentMode(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#3D3F96]"
                                >
                                    <option value="Cash">Cash (Counter Deposit)</option>
                                    <option value="UPI">UPI / QR Transfer</option>
                                    <option value="Card">Credit / Debit POS Card</option>
                                    <option value="Online">Online Gateway</option>
                                    <option value="COD">COD (Counter On Delivery)</option>
                                </select>
                            </div>

                            {/* Reference ID (UPI / Card) */}
                            {paymentMode !== "Cash" && (
                                <div>
                                    <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                                        Transaction / Reference ID
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. UPI-4455667788 or POS Slip #"
                                        value={transactionReference}
                                        onChange={(e) => setTransactionReference(e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-[#3D3F96]"
                                    />
                                </div>
                            )}

                            {/* Counter Remarks */}
                            <div>
                                <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                                    Reception Remarks (Optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Collected 2-day ICU deposit at reception"
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 text-xs text-slate-800 outline-none focus:border-[#3D3F96]"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setPaymentModalItem(null)}
                                    className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingPayment}
                                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-950/10 flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {submittingPayment ? (
                                        <FaSpinner className="animate-spin text-sm" />
                                    ) : (
                                        <FaCheckCircle />
                                    )}
                                    Confirm Allotment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL 2: SWITCH HELD BED BEFORE PAYMENT                                  */}
            {/* ========================================================================= */}
            {switchBedModalItem && (
                <div className="fixed inset-0 z-[999999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 sm:p-7 w-full max-w-md shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#3D3F96] flex items-center justify-center text-base">
                                    <FaExchangeAlt />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-slate-800">
                                        Switch Held Bed
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-bold">
                                        Current: {switchBedModalItem.wardName} (
                                        {switchBedModalItem.bedNumber})
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setSwitchBedModalItem(null)}
                                className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
                            >
                                <FaTimes size={12} />
                            </button>
                        </div>

                        <p className="text-xs text-slate-500 font-medium">
                            Switching will automatically release bed{" "}
                            <strong>{switchBedModalItem.bedNumber}</strong> back to available
                            inventory and transfer the remaining hold window to the new bed.
                        </p>

                        {switchError && (
                            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                                <FaExclamationTriangle className="shrink-0" /> {switchError}
                            </div>
                        )}

                        <form onSubmit={handleConfirmSwitchBed} className="space-y-4">
                            <div>
                                <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                                    New Bed MongoDB ID <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. 6a993a4a79347346c5fdc9c6"
                                    value={newBedId}
                                    onChange={(e) => setNewBedId(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold text-slate-800 outline-none focus:border-[#3D3F96]"
                                />
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                    Deposit amount will be dynamically recalculated based on the new
                                    bed&apos;s daily tariff &times; {switchBedModalItem.stayDays} days.
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setSwitchBedModalItem(null)}
                                    className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingSwitch}
                                    className="px-5 py-2.5 rounded-2xl bg-[#3D3F96] hover:bg-[#2C2E75] text-white text-xs font-black shadow-md shadow-indigo-950/15 flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {submittingSwitch ? (
                                        <FaSpinner className="animate-spin text-sm" />
                                    ) : (
                                        <FaExchangeAlt />
                                    )}
                                    Confirm Switch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL 3: BED ALLOTTED RECEIPT & SUCCESS POPUP                            */}
            {/* ========================================================================= */}
            {successAllottedData && (
                <div className="fixed inset-0 z-[999999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-slate-100 text-center space-y-5 animate-in fade-in zoom-in-95">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
                            <FaCheckCircle />
                        </div>

                        <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                                Bed Officially Allotted (Occupied)
                            </span>
                            <h3 className="text-xl font-black text-slate-800 mt-2">
                                {successAllottedData.wardName || "Ward"} -{" "}
                                {successAllottedData.bedNumber || "Bed"}
                            </h3>
                            <p className="text-xs text-slate-400 mt-1">
                                Booking ID: {successAllottedData.bookingId}
                            </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Patient:</span>
                                <span className="font-bold text-slate-800">
                                    {successAllottedData.patient?.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Deposit Paid:</span>
                                <span className="font-black text-emerald-700">
                                    ₹{successAllottedData.depositAmount?.toLocaleString("en-IN")} (
                                    {successAllottedData.paymentMode})
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Admission Status:</span>
                                <span className="font-bold text-indigo-700">In-Progress</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Hold Timer:</span>
                                <span className="font-bold text-slate-600">Cleared (Null)</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-1.5"
                            >
                                <FaPrint /> Print Admission Slip
                            </button>
                            <button
                                type="button"
                                onClick={() => setSuccessAllottedData(null)}
                                className="flex-1 py-3 rounded-2xl bg-[#3D3F96] text-white text-xs font-black shadow-md shadow-indigo-950/15"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}