"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FaArrowLeft,
  FaUserInjured,
  FaUserMd,
  FaHeartbeat,
  FaPills,
  FaCalendarCheck,
  FaRupeeSign,
  FaDoorOpen,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaPrint,
  FaMoneyBillWave,
  FaCreditCard,
  FaMobileAlt,
  FaRegCalendarAlt,
  FaStar,
  FaTag,
  FaInfoCircle,
} from "react-icons/fa";
import ClinicAPI from "../../../../../../services/ClinicAPI";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.7:5002";

const getImageUrl = (path) => {
  if (!path)
    return "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  const cleanBase = BACKEND_URL.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};

export default function ReferredCaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const referralId = params?.id; // MongoDB _id of referral

  // Case Details State (Step 2B)
  const [caseData, setCaseData] = useState(null);
  const [loadingCase, setLoadingCase] = useState(true);
  const [caseError, setCaseError] = useState(null);

  // Slots State (Step 2C)
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [slotsData, setSlotsData] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotTime, setSelectedSlotTime] = useState("");

  // Payment & Booking Form (Step 2D)
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [feeAmount, setFeeAmount] = useState(0);
  const [transactionReference, setTransactionReference] = useState("");
  const [receptionNotes, setReceptionNotes] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Confirmation Success Dialog State
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Fetch Referral Details (Step 2B)
  const fetchCaseDetails = useCallback(async () => {
    if (!referralId) return;
    try {
      setLoadingCase(true);
      setCaseError(null);
      const res = await ClinicAPI.getClinicReferredCaseDetails(referralId);

      if (res?.success && res.data) {
        setCaseData(res.data);
        const fee =
          res.data.feeAmount ||
          res.data.referredToDoctorId?.fees?.clinic ||
          800;
        setFeeAmount(fee);
      } else {
        setCaseError("Referred case details not found.");
      }
    } catch (err) {
      console.error("Failed to fetch referral details:", err);
      setCaseError(
        err.response?.data?.message || "Could not retrieve case details."
      );
    } finally {
      setLoadingCase(false);
    }
  }, [referralId]);

  useEffect(() => {
    fetchCaseDetails();
  }, [fetchCaseDetails]);

  // 2. Fetch Target Doctor Slots (Step 2C)
  const fetchTargetDoctorSlots = useCallback(async () => {
    const targetDocId = caseData?.referredToDoctorId?._id;
    if (!targetDocId) return;

    try {
      setLoadingSlots(true);
      const res = await ClinicAPI.getReferredDoctorAvailableSlots(
        targetDocId,
        selectedDate
      );
      if (res?.success && res.data) {
        setSlotsData(res.data);
      } else {
        setSlotsData(null);
      }
    } catch (err) {
      console.error("Failed to load doctor slots:", err);
      setSlotsData(null);
    } finally {
      setLoadingSlots(false);
    }
  }, [caseData?.referredToDoctorId?._id, selectedDate]);

  useEffect(() => {
    if (caseData?.referredToDoctorId?._id) {
      fetchTargetDoctorSlots();
    }
  }, [caseData?.referredToDoctorId?._id, selectedDate, fetchTargetDoctorSlots]);

  // 3. Confirm Slot & Collect Payment (Step 2D)
  const handleConfirmAndPay = async (e) => {
    e.preventDefault();
    if (!selectedSlotTime) {
      alert("Please select an available time slot for the appointment.");
      return;
    }

    try {
      setBookingLoading(true);

      const bookingPayload = {
        appointmentDate: selectedDate,
        appointmentTime: selectedSlotTime,
        paymentMethod,
        amount: Number(feeAmount),
        transactionReference: transactionReference.trim() || undefined,
        notes: receptionNotes.trim() || "Booked at reception desk",
      };

      const res = await ClinicAPI.confirmAndPayReferredCase(
        referralId,
        bookingPayload
      );

      if (res?.success) {
        setConfirmedBookingData(res.data);
        showToast(
          res.message || "Appointment booked and fee collected successfully!",
          "success"
        );
        fetchCaseDetails(); // Refresh case to update status
      }
    } catch (err) {
      console.error("Booking failed:", err);
      showToast(
        err.response?.data?.message || "Could not complete referral booking.",
        "error"
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (loadingCase) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-slate-400">
        <FaSpinner className="animate-spin text-3xl mb-3 text-[#3D3F96]" />
        <p className="text-xs font-bold text-slate-600">
          Loading clinical context, vitals & prescriptions...
        </p>
      </div>
    );
  }

  if (caseError || !caseData) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700">
          <FaExclamationCircle className="text-3xl mx-auto mb-2 text-rose-500" />
          <h4 className="text-sm font-black">Failed to Load Case</h4>
          <p className="text-xs mt-1">{caseError || "Case record is missing."}</p>
        </div>
        <button
          onClick={() => router.back()}
          className="px-5 py-2.5 rounded-2xl bg-[#3D3F96] text-white text-xs font-bold"
        >
          &larr; Go Back to Referred Cases
        </button>
      </div>
    );
  }

  const isBooked = caseData.status === "Booked-And-Paid";
  const sourceVitals =
    caseData.sourceAppointmentId?.clinicalSummary?.vitals || {};
  const sourcePrescriptions =
    caseData.sourcePrescriptions ||
    (caseData.prescriptionId ? [caseData.prescriptionId] : []);

  return (
    <div className="space-y-8 select-none max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-[999999] px-5 py-3 rounded-2xl text-white text-xs font-bold shadow-2xl border border-white/20 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 ${
            toastMessage.type === "error" ? "bg-rose-600" : "bg-[#3D3F96]"
          }`}
        >
          {toastMessage.type === "error" ? (
            <FaExclamationCircle />
          ) : (
            <FaCheckCircle />
          )}
          {toastMessage.message}
        </div>
      )}

      {/* --- Header / Back Bar --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 shadow-sm transition-all"
            title="Back to queue"
          >
            <FaArrowLeft size={13} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-gray-800">
                Referred Case: {caseData.referralCode}
              </h2>
              <span
                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                  isBooked
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {caseData.status}
              </span>
              {caseData.priority === "Urgent" && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                  Urgent Priority
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Review first doctor&apos;s diagnosis, vitals, prescriptions, and
              confirm appointment.
            </p>
          </div>
        </div>
      </div>

      {/* --- Main 2-Column Clinical Layout --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ========================================================= */}
        {/* LEFT COLUMN: Clinical Context & First Doctor's Records    */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* Patient Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
                <FaUserInjured className="text-[#3D3F96]" /> Patient Demographics
              </h4>
              <span className="text-xs font-bold text-slate-500">
                Blood Group:{" "}
                <strong className="text-slate-800">
                  {caseData.userId?.bloodgroup || "N/A"}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#3D3F96] flex items-center justify-center font-black text-lg">
                {caseData.userId?.name?.charAt(0) || "P"}
              </div>
              <div className="space-y-1">
                <div className="text-base font-black text-gray-800">
                  {caseData.userId?.name}
                </div>
                <div className="text-xs text-gray-500 font-medium flex items-center gap-3">
                  <span>Phone: {caseData.userId?.phone}</span>
                  <span>&bull;</span>
                  <span>
                    {caseData.userId?.gender}, {caseData.userId?.age} Yrs
                  </span>
                </div>
                {caseData.userId?.email && (
                  <div className="text-[11px] text-gray-400">
                    {caseData.userId?.email}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Referral Route Card (Doctor to Doctor) */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
              Referral Direction
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Referring Doctor */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                  Referred By
                </span>
                <div className="font-black text-sm text-slate-800">
                  {caseData.referredByDoctorId?.name}
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  {caseData.referredByDoctorId?.speciality} (
                  {caseData.referredByDoctorId?.qualification || "MBBS"})
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <FaDoorOpen size={10} />{" "}
                  {caseData.referredByDoctorId?.cabinNumber || "Cabin -"}
                </div>
              </div>

              {/* Target Specialist */}
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                <span className="text-[10px] font-black uppercase text-[#3D3F96] block mb-1">
                  Referred To Specialist
                </span>
                <div className="font-black text-sm text-[#3D3F96]">
                  {caseData.referredToDoctorId?.name}
                </div>
                <div className="text-xs text-slate-600 font-medium">
                  {caseData.referredToDoctorId?.speciality}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                  <span>
                    Cabin:{" "}
                    <strong>
                      {caseData.referredToDoctorId?.cabinNumber || "Cabin TBA"}
                    </strong>
                  </span>
                  <span>&bull;</span>
                  <span className="text-emerald-600 font-bold">
                    {caseData.referredToDoctorId?.dutyStatus || "On Duty"}
                  </span>
                </div>
              </div>
            </div>

            {/* Referral Reason and Clinical Notes */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs">
                <span className="font-black text-slate-700">Referral Reason: </span>
                <span className="text-slate-600 font-medium">{caseData.reason}</span>
              </div>
              {caseData.clinicalNotes && (
                <div className="text-xs">
                  <span className="font-black text-slate-700">Clinical Notes: </span>
                  <span className="text-slate-600 font-medium italic">
                    &ldquo;{caseData.clinicalNotes}&rdquo;
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* First Doctor's Vitals Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
                <FaHeartbeat className="text-rose-500" /> Recorded Patient Vitals
              </h4>
              <span className="text-[11px] font-bold text-slate-400">
                Source Appt:{" "}
                {caseData.sourceAppointmentId?.bookingId || "Original Visit"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-rose-50/50 border border-rose-100 text-center">
                <span className="text-[10px] font-black uppercase text-rose-500 block">
                  Blood Pressure
                </span>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {sourceVitals.bp || "120/80"}
                </div>
                <span className="text-[9px] text-slate-400">mmHg</span>
              </div>

              <div className="p-3 rounded-2xl bg-sky-50/50 border border-sky-100 text-center">
                <span className="text-[10px] font-black uppercase text-sky-500 block">
                  Pulse
                </span>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {sourceVitals.pulse || "72"}
                </div>
                <span className="text-[9px] text-slate-400">bpm</span>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-100 text-center">
                <span className="text-[10px] font-black uppercase text-amber-500 block">
                  Temperature
                </span>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {sourceVitals.temp || "98.6"}
                </div>
                <span className="text-[9px] text-slate-400">&deg;F</span>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-center">
                <span className="text-[10px] font-black uppercase text-emerald-500 block">
                  SpO2
                </span>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {sourceVitals.spo2 || "99%"}
                </div>
                <span className="text-[9px] text-slate-400">Oxygen</span>
              </div>
            </div>

            {/* Diagnosis & Suggestions */}
            {caseData.sourceAppointmentId?.clinicalSummary && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                <div>
                  <strong className="text-slate-800">Primary Diagnosis: </strong>
                  <span className="text-slate-600">
                    {caseData.sourceAppointmentId.clinicalSummary.diagnosis ||
                      "Pending"}
                  </span>
                </div>
                {caseData.sourceAppointmentId.clinicalSummary.doctorSuggestions && (
                  <div>
                    <strong className="text-slate-800">Doctor Advice: </strong>
                    <span className="text-slate-600">
                      {caseData.sourceAppointmentId.clinicalSummary.doctorSuggestions}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* First Doctor's Prescriptions Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <FaPills className="text-[#3D3F96]" /> Prescribed Medicines (From First
              Doctor)
            </h4>

            {sourcePrescriptions.length > 0 ? (
              <div className="space-y-3">
                {sourcePrescriptions.map((presc, idx) => (
                  <div key={presc._id || idx} className="space-y-2">
                    <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                      {presc.medicines?.map((med, mIdx) => (
                        <div
                          key={mIdx}
                          className="p-3 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-black text-slate-800 block">
                              {med.name}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {med.administrationTiming || "After meals"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#3D3F96] font-bold text-[10px]">
                              {med.doseInterval || "1-0-1"}
                            </span>
                            <span className="font-bold text-slate-600 text-[11px]">
                              {med.duration || "Course duration"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {presc.adviceGiven && (
                      <div className="text-[11px] text-slate-500 italic pl-1">
                        Doctor Note: {presc.adviceGiven}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No active prescriptions recorded from the initial appointment.
              </p>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Slot Booking & Reception Payment Collection */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {isBooked ? (
            /* --- ALREADY BOOKED SUMMARY CARD --- */
            <div className="bg-white rounded-3xl p-6 border border-emerald-200 shadow-sm space-y-5">
              <div className="flex items-center gap-3 text-emerald-600">
                <FaCheckCircle className="text-2xl shrink-0" />
                <div>
                  <h3 className="text-base font-black text-slate-800">
                    Appointment Booked & Paid
                  </h3>
                  <p className="text-xs text-slate-400">
                    This referred case is confirmed with a queue token.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Booking ID:</span>
                  <span className="font-mono font-black text-slate-800">
                    {caseData.bookedAppointmentId?.bookingId ||
                      caseData.bookedAppointmentId ||
                      "Confirmed"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Appointment Date:</span>
                  <span className="font-bold text-slate-800">
                    {formatDate(caseData.referredDate || caseData.appointmentDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Slot Time:</span>
                  <span className="font-bold text-[#3D3F96]">
                    {caseData.referredSlotTime || "Confirmed Slot"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Fee Collected:</span>
                  <span className="font-black text-emerald-700">
                    ₹{caseData.feeAmount} ({caseData.paymentMethod || "Paid"})
                  </span>
                </div>
                {caseData.transactionReference && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">Reference:</span>
                    <span className="font-mono text-slate-700">
                      {caseData.transactionReference}
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={() => window.print()}
                className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <FaPrint /> Print Consultation Slip
              </button>
            </div>
          ) : (
            /* --- STEP 2C & 2D: ACTIVE BOOKING & PAYMENT FORM --- */
            <form
              onSubmit={handleConfirmAndPay}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6"
            >
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <FaCalendarCheck className="text-[#3D3F96]" />
                  <h3 className="text-sm font-black text-gray-800">
                    Book Specialist Slot & Collect Fee
                  </h3>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Select an available slot for Dr. {caseData.referredToDoctorId?.name}.
                </p>
              </div>

              {/* Date Selection */}
              <div>
                <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                  Appointment Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedSlotTime("");
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#3D3F96]"
                />
              </div>

              {/* Live Slots Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase text-slate-500 block">
                    Available Time Slots
                  </label>
                  {loadingSlots && (
                    <FaSpinner className="animate-spin text-xs text-[#3D3F96]" />
                  )}
                </div>

                {loadingSlots ? (
                  <div className="p-6 text-center text-xs font-bold text-slate-400">
                    Checking Dr. {caseData.referredToDoctorId?.name}&apos;s live schedule...
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Dedicated Referred Slots */}
                    {slotsData?.referredSlots && slotsData.referredSlots.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-1 w-max">
                          <FaStar size={8} /> Dedicated Referred Slots
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {slotsData.referredSlots.map((slot) => {
                            const isAvailable =
                              slot.status === "Available" || slot.isAvailable;
                            const isSelected = selectedSlotTime === slot.time;

                            return (
                              <button
                                key={slot.time24 || slot.time}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => setSelectedSlotTime(slot.time)}
                                className={`p-2.5 rounded-xl border text-left transition-all ${
                                  isSelected
                                    ? "bg-[#3D3F96] text-white border-[#3D3F96] shadow-md shadow-indigo-950/15"
                                    : isAvailable
                                    ? "bg-amber-50/40 border-amber-200 hover:border-amber-400 text-slate-800"
                                    : "bg-slate-100 text-slate-400 border-slate-200 opacity-60 cursor-not-allowed"
                                }`}
                              >
                                <div className="text-xs font-black">{slot.time}</div>
                                <div
                                  className={`text-[9px] font-bold ${
                                    isSelected
                                      ? "text-indigo-200"
                                      : isAvailable
                                      ? "text-amber-700"
                                      : "text-slate-400"
                                  }`}
                                >
                                  {isAvailable ? "Available" : "Booked/Blocked"}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Regular Slots */}
                    {slotsData?.regularSlots && slotsData.regularSlots.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                          Regular OPD Slots
                        </span>
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                          {slotsData.regularSlots.map((slot) => {
                            const isAvailable =
                              slot.status === "Available" || slot.isAvailable;
                            const isSelected = selectedSlotTime === slot.time;

                            return (
                              <button
                                key={slot.time24 || slot.time}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => setSelectedSlotTime(slot.time)}
                                className={`p-2.5 rounded-xl border text-left transition-all ${
                                  isSelected
                                    ? "bg-[#3D3F96] text-white border-[#3D3F96] shadow-md shadow-indigo-950/15"
                                    : isAvailable
                                    ? "bg-white border-slate-200 hover:border-indigo-300 text-slate-800"
                                    : "bg-slate-100 text-slate-400 border-slate-200 opacity-60 cursor-not-allowed"
                                }`}
                              >
                                <div className="text-xs font-black">{slot.time}</div>
                                <div
                                  className={`text-[9px] font-bold ${
                                    isSelected ? "text-indigo-200" : "text-emerald-600"
                                  }`}
                                >
                                  {isAvailable ? "Available" : "Unavailable"}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(!slotsData?.referredSlots ||
                      slotsData.referredSlots.length === 0) &&
                      (!slotsData?.regularSlots ||
                        slotsData.regularSlots.length === 0) && (
                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium text-center">
                          No open slots available on {formatDate(selectedDate)}.
                          Please select another date.
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* Payment Details Section */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                      Payment Mode
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#3D3F96]"
                    >
                      <option value="Cash">Cash (Counter)</option>
                      <option value="UPI">UPI / QR</option>
                      <option value="Card">Credit / Debit Card</option>
                      <option value="Online">Online Gateway</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                      Fee Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={feeAmount}
                      onChange={(e) => setFeeAmount(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-black text-slate-800 bg-white outline-none focus:border-[#3D3F96]"
                    />
                  </div>
                </div>

                {/* UPI / Card Reference */}
                {paymentMethod !== "Cash" && (
                  <div>
                    <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                      Transaction / Reference ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. UPI-9988776655"
                      value={transactionReference}
                      onChange={(e) => setTransactionReference(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#3D3F96]"
                    />
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-500 mb-1.5 block">
                    Reception Notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Paid at reception desk"
                    value={receptionNotes}
                    onChange={(e) => setReceptionNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 text-xs text-slate-800 outline-none focus:border-[#3D3F96]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={bookingLoading || !selectedSlotTime}
                className="w-full py-3.5 rounded-2xl bg-[#3D3F96] hover:bg-[#2C2E75] text-white text-xs font-black tracking-wide shadow-lg shadow-indigo-950/15 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {bookingLoading ? (
                  <>
                    <FaSpinner className="animate-spin text-sm" /> Processing
                    Booking & Payment...
                  </>
                ) : (
                  <>
                    <FaCheckCircle /> Confirm & Collect ₹{feeAmount}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* SUCCESS CONFIRMATION MODAL (Token & Appointment Slip)     */}
      {/* ========================================================= */}
      {confirmedBookingData && (
        <div className="fixed inset-0 z-[999999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-slate-100 text-center space-y-5 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
              <FaCheckCircle />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                Appointment Confirmed
              </span>
              <h3 className="text-xl font-black text-slate-800 mt-2">
                Token #{confirmedBookingData.appointment?.formattedToken || "001"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Booking ID: {confirmedBookingData.appointment?.bookingId}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Doctor:</span>
                <span className="font-bold text-slate-800">
                  {caseData.referredToDoctorId?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cabin:</span>
                <span className="font-bold text-[#3D3F96]">
                  {confirmedBookingData.appointment?.opdRoomNumber ||
                    caseData.referredToDoctorId?.cabinNumber ||
                    "Cabin 102"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Slot:</span>
                <span className="font-bold text-slate-800">
                  {selectedDate} &bull; {selectedSlotTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-black text-emerald-700">
                  ₹{feeAmount} ({paymentMethod})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <FaPrint /> Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBookingData(null)}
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