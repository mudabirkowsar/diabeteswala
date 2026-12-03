"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Users,
  Phone,
  Mail,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  Stethoscope,
  FlaskConical,
  ClipboardList,
  Building2,
  Hash,
  Package,
  Info,
  Printer,
  CheckCircle2
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

// Import your API service
import LabVendorAPI from "../../../../../../services/LabVendorAPI";

export default function InHouseOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const appointmentId = params?.id;

  // --- REFERRAL DETAILS STATE ---
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedBookingId, setCopiedBookingId] = useState(false);
  const [copiedTests, setCopiedTests] = useState(false);

  // ==========================================
  // FETCH SINGLE DOCTOR-REFERRED LAB REQUEST
  // ==========================================
  const fetchReferralDetails = useCallback(async () => {
    if (!appointmentId) return;
    setLoading(true);
    try {
      const res = await LabVendorAPI.getClinicLabDoctorReferralDetails(appointmentId);
      if (res && res.success) {
        setReferral(res.data);
      } else {
        toast.error(res?.message || "Could not retrieve doctor referral details.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to load referral details.");
    } finally {
      setLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    fetchReferralDetails();
  }, [fetchReferralDetails]);

  // Copy helpers
  const handleCopyBookingId = () => {
    if (!referral?.bookingId) return;
    navigator.clipboard.writeText(referral.bookingId);
    setCopiedBookingId(true);
    toast.success("Booking ID copied to clipboard!");
    setTimeout(() => setCopiedBookingId(false), 2000);
  };

  const handleCopyTestList = () => {
    const tests = referral?.clinicLabReferral?.tests || [];
    if (tests.length === 0) return;
    const testNames = tests
      .map((t, idx) => `${idx + 1}. ${t.name} (${t.itemType || "Test"})`)
      .join("\n");
    navigator.clipboard.writeText(testNames);
    setCopiedTests(true);
    toast.success("Test list copied for lab processing!");
    setTimeout(() => setCopiedTests(false), 2000);
  };

  const getPriorityBadgeStyle = (priority) => {
    switch (priority) {
      case "Emergency":
        return "bg-rose-100 text-rose-800 border-rose-300 font-extrabold";
      case "Urgent":
        return "bg-amber-100 text-amber-800 border-amber-300 font-bold";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 font-semibold";
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Report-Ready":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Sample Collected":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "Sent":
      default:
        return "bg-indigo-100 text-[#3d3f96] border-indigo-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="relative mb-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <Loader2 className="animate-spin text-[#3d3f96]" size={28} />
          </div>
        </div>
        <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
          Loading Lab Order Requisition...
        </p>
      </div>
    );
  }

  if (!referral) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 mb-3">
          <AlertCircle size={28} />
        </div>
        <h3 className="text-base font-bold text-slate-800">Referral Request Not Found</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">
          The requested lab referral order could not be located or has expired.
        </p>
        <button
          onClick={() => router.push("/vendors/labvendor/dashboard/manageinhouseorders")}
          className="mt-4 px-4 py-2 bg-[#3d3f96] text-white text-xs font-bold rounded-xl hover:bg-[#32347d] transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <ArrowLeft size={14} /> Back to Doctor Test Requests
        </button>
      </div>
    );
  }

  const labReferral = referral.clinicLabReferral || {};
  const tests = labReferral.tests || [];
  const doctor = referral.doctorId || labReferral.sentBy || {};
  const clinicalSummary = referral.clinicalSummary || {};
  const patients = referral.patients || [];
  const accountUser = referral.userId || {};

  const testsTotal = tests.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const labTestsCount = tests.filter((t) => t.itemType !== "LabPackage").length;
  const packagesCount = tests.filter((t) => t.itemType === "LabPackage").length;

  return (
    <main className="min-h-screen bg-slate-50/70 pb-16 font-sans">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto ">
        {/* --- TOP HEADER & ACTIONS --- */}
        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/vendors/labvendor/dashboard/manageinhouseorders")}
              className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-2xl text-slate-700 transition-all cursor-pointer shadow-xs shrink-0"
              title="Back to Doctor Test Requests"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order</span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {referral.bookingId}
                </h1>

                {/* Priority Badge */}
                {labReferral.priority && (
                  <span
                    className={`text-[10px] uppercase px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${getPriorityBadgeStyle(
                      labReferral.priority
                    )}`}
                  >
                    {labReferral.priority}
                  </span>
                )}

                {/* Status Badge */}
                <span
                  className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeStyle(
                    labReferral.status
                  )}`}
                >
                  {labReferral.status || "Sent to Lab"}
                </span>

                {referral.bookingType && (
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {referral.bookingType}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1.5">
                <span>Referred:</span>
                <strong className="text-slate-700">
                  {labReferral.sentAt
                    ? `${new Date(labReferral.sentAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })} at ${new Date(labReferral.sentAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}`
                    : "N/A"}
                </strong>
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 w-full md:w-auto self-end md:self-center">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} /> Print Order
            </button>

            <button
              onClick={fetchReferralDetails}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {/* --- MAIN GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ===================================================
              LEFT COLUMN (8 COLS): TESTS HIGHLIGHTED FIRST
          =================================================== */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. HIGHLIGHTED SECTION: ADVISED LAB TESTS & PACKAGES */}
            <div className="bg-white rounded-3xl border-2 border-indigo-200/90 shadow-md shadow-indigo-100/40 overflow-hidden ring-4 ring-indigo-50/70">
              {/* Header Box */}
              <div className="bg-gradient-to-r from-slate-900 via-[#2d2f70] to-[#3d3f96] p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-indigo-200 shrink-0">
                    <FlaskConical size={22} className="text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black tracking-wide text-white">
                        Advised Lab Tests & Packages
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-400/30 border border-indigo-300/40 text-[11px] font-black text-indigo-100">
                        {tests.length} Required
                      </span>
                    </div>
                    <p className="text-xs text-indigo-200/90 font-medium">
                      Primary collection list. Verify specimen vials and patient fasting state.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCopyTestList}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
                  title="Copy list of all tests"
                >
                  {copiedTests ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
                  <span>{copiedTests ? "Tests Copied!" : "Copy Test List"}</span>
                </button>
              </div>

              {/* Tests Grid / List */}
              <div className="p-5 bg-gradient-to-b from-indigo-50/30 to-transparent">
                {tests.length > 0 ? (
                  <div className="space-y-3">
                    {tests.map((item, idx) => {
                      const isPackage = item.itemType === "LabPackage";
                      return (
                        <div
                          key={item._id || idx}
                          className="p-4 bg-white rounded-2xl border border-indigo-100 shadow-xs hover:border-indigo-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                        >
                          <div className="flex items-start gap-3">
                            {/* Numbered Sequence Badge */}
                            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#3d3f96] font-black text-xs flex items-center justify-center shrink-0 border border-indigo-200/60 mt-0.5">
                              {String(idx + 1).padStart(2, "0")}
                            </div>

                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-sm font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors">
                                  {item.name}
                                </h3>

                                <span
                                  className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${isPackage
                                      ? "bg-purple-50 text-purple-700 border-purple-200"
                                      : "bg-indigo-50 text-[#3d3f96] border-indigo-200"
                                    }`}
                                >
                                  {isPackage ? <Package size={10} /> : <FlaskConical size={10} />}
                                  {item.itemType || "Lab Test"}
                                </span>
                              </div>

                              {/* Specimen / Prep Instruction Pill */}
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                  Instructions:
                                </span>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/70">
                                  <Info size={12} className="text-[#3d3f96]" />
                                  {item.instructions || "Standard sampling procedure"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Price Tag */}
                          <div className="sm:text-right shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 flex sm:flex-col justify-between items-center sm:items-end">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider sm:block">
                              Standard Fee
                            </span>
                            <span className="text-base font-black text-slate-900">
                              ₹{Number(item.price || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-200">
                    <FlaskConical size={32} className="text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-500">
                      No specific tests or packages found in this referral.
                    </p>
                  </div>
                )}

                {/* Doctor's Collection Notes */}
                <div className="mt-4 pt-4 border-t border-indigo-100/60">
                  {labReferral.notes ? (
                    <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5 shadow-xs">
                      <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-black uppercase text-[10px] tracking-wider text-amber-800 block mb-0.5">
                          Doctor&apos;s Lab Note for Phlebotomy / Processing:
                        </span>
                        <p className="font-semibold leading-relaxed text-amber-950">
                          {labReferral.notes}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-500 flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                      <span>No custom collection precautions specified by the doctor.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. REFERRING DOCTOR DETAILS */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Stethoscope size={16} className="text-[#3d3f96]" /> Referring Clinic Doctor
              </h2>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-[#3d3f96] font-black text-base flex items-center justify-center shrink-0">
                    {doctor.name?.charAt(0) || "D"}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      {doctor.name || "Clinic Doctor"}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">
                      {doctor.speciality || "General Practitioner"}
                      {doctor.qualification ? ` • ${doctor.qualification}` : ""}
                    </p>
                  </div>
                </div>

                {(doctor.cabinNumber || labReferral.sentBy?.cabinNumber) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-xs">
                    <Building2 size={14} className="text-[#3d3f96]" />
                    Cabin: {doctor.cabinNumber || labReferral.sentBy?.cabinNumber}
                  </span>
                )}
              </div>
            </div>

            {/* 3. CLINICAL SUMMARY / CONTEXT */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <ClipboardList size={16} className="text-[#3d3f96]" /> Clinical Context & Diagnosis
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Chief Complaint
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {clinicalSummary.chiefComplaint || "None recorded"}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Provisional Diagnosis
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {clinicalSummary.diagnosis || "Under evaluation"}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Investigation Advised
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {clinicalSummary.investigation || "Standard screening"}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Doctor Advice / Suggestions
                  </span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {clinicalSummary.doctorSuggestions || "Routine follow-up"}
                  </p>
                </div>
              </div>
            </div>

            {/* 4. PATIENTS IN THIS BOOKING */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Users size={16} className="text-[#3d3f96]" /> Patient Profiles ({patients.length})
              </h2>

              {patients.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {patients.map((patient, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-xs flex items-center justify-center shrink-0">
                          {patient.patientName?.charAt(0) || "P"}
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-900">
                            {patient.patientName || "Patient"}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                            {patient.patientAge ? `${patient.patientAge} Yrs` : "Age N/A"} •{" "}
                            {patient.gender || "Gender N/A"}
                            {patient.relation ? ` (${patient.relation})` : ""}
                          </p>
                        </div>
                      </div>

                      {patient.isMainUser && (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-200 shrink-0">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-3">No individual patient records attached.</p>
              )}
            </div>
          </div>

          {/* ===================================================
              RIGHT COLUMN (4 COLS): TOKEN, SCHEDULE & CONTACT
          =================================================== */}
          <div className="lg:col-span-4 space-y-6">
            {/* TOKEN BOX */}
            <div className="bg-gradient-to-br from-indigo-50 via-white to-slate-50 border-2 border-indigo-200/80 p-5 rounded-3xl shadow-xs text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100/40 rounded-full blur-2xl pointer-events-none" />
              <span className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96] block mb-1">
                Clinic Queue Token
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-4xl font-black text-slate-900 tracking-wider">
                  #{referral.formattedToken || referral.tokenNumber || "---"}
                </span>
                <button
                  onClick={handleCopyBookingId}
                  className="p-1.5 hover:bg-white rounded-lg text-slate-500 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                  title="Copy Booking ID"
                >
                  {copiedBookingId ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 font-mono font-bold mt-1">
                ID: {referral.bookingId}
              </p>
            </div>

            {/* SCHEDULE INFORMATION */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Appointment Schedule
              </h3>

              <div className="text-xs space-y-2.5 text-slate-700">
                <div className="flex items-center gap-2.5">
                  <Calendar size={15} className="text-[#3d3f96]" />
                  <span className="font-semibold">
                    {referral.appointmentDate
                      ? new Date(referral.appointmentDate).toDateString()
                      : "Date Not Scheduled"}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Clock size={15} className="text-[#3d3f96]" />
                  <span className="font-semibold">{referral.appointmentTime || "Time Not Set"}</span>
                </div>

                <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                  <Hash size={15} className="text-[#3d3f96]" />
                  <span className="text-slate-600 font-semibold">
                    Booking Mode: <strong className="text-slate-900">{referral.bookingType || "Regular Walk-in"}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* PATIENT / ACCOUNT HOLDER CONTACT */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Primary Contact Details
              </h3>

              <div className="text-xs space-y-2.5 text-slate-700">
                <div className="flex items-center gap-2.5">
                  <User size={15} className="text-[#3d3f96]" />
                  <span className="font-bold text-slate-900">
                    {accountUser.name || "N/A"}
                    {accountUser.age || accountUser.gender
                      ? ` (${[accountUser.age ? `${accountUser.age} Y` : null, accountUser.gender]
                        .filter(Boolean)
                        .join(", ")})`
                      : ""}
                  </span>
                </div>

                {accountUser.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone size={15} className="text-[#3d3f96]" />
                    <a
                      href={`tel:${accountUser.phone}`}
                      className="font-semibold hover:text-[#3d3f96] hover:underline transition-colors"
                    >
                      {accountUser.phone}
                    </a>
                  </div>
                )}

                {accountUser.email && (
                  <div className="flex items-center gap-2.5">
                    <Mail size={15} className="text-[#3d3f96]" />
                    <span className="font-semibold break-all text-slate-600">{accountUser.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* REQUISITION FINANCIAL / VOLUME SUMMARY */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Billing & Items Summary
              </h3>

              <div className="text-xs space-y-2 text-slate-600">
                <div className="flex justify-between items-center">
                  <span>Individual Tests</span>
                  <span className="font-bold text-slate-800">{labTestsCount}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Health Packages</span>
                  <span className="font-bold text-slate-800">{packagesCount}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Requisition Priority</span>
                  <span className="font-bold text-slate-800">{labReferral.priority || "Routine"}</span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                    Total Estimated Amount
                  </span>
                  <span className="text-base font-black text-[#3d3f96]">
                    ₹{testsTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}