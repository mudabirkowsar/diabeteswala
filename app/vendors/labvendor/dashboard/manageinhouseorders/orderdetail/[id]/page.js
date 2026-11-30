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
  Zap,
  Loader2,
  AlertCircle,
  FileText,
  RefreshCw,
  Stethoscope,
  FlaskConical,
  ClipboardList,
  Building2,
  Hash,
  Package,
  Info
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

  // ==========================================
  // FETCH SINGLE DOCTOR-REFERRED LAB REQUEST (API #2)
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

  const getPriorityBadgeStyle = (priority) => {
    switch (priority) {
      case "Emergency":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Urgent":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Report-Ready":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Sample Collected":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Sent":
      default:
        return "bg-indigo-50 text-[#3d3f96] border-indigo-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={40} />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Loading Doctor Referral Details...
        </p>
      </div>
    );
  }

  if (!referral) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <AlertCircle size={44} className="text-slate-300 mb-3" />
        <h3 className="text-base font-bold text-slate-700">Referral request not found</h3>
        <button
          onClick={() => router.push("/vendors/labvendor/dashboard/manageinhouseorders")}
          className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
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
    <main className="min-h-screen bg-slate-50 font-sans">
      <Toaster position="top-right" />

      {/* --- TOP NAV BAR --- */}
      <div className="max-w-6xl mx-auto mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/vendors/labvendor/dashboard/manageinhouseorders")}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-2xl text-slate-600 transition-all cursor-pointer shadow-sm"
            title="Back to Doctor Test Requests"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{referral.bookingId}</h1>

              {labReferral.priority && (
                <span
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border flex items-center gap-1 ${getPriorityBadgeStyle(
                    labReferral.priority
                  )}`}
                >
                  {(labReferral.priority === "Urgent" || labReferral.priority === "Emergency") && (
                    <Zap size={11} className="fill-current" />
                  )}
                  {labReferral.priority}
                </span>
              )}

              <span
                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${getStatusBadgeStyle(
                  labReferral.status
                )}`}
              >
                {labReferral.status || "Sent"}
              </span>

              {referral.bookingType && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200">
                  {referral.bookingType}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 font-semibold mt-0.5">
              Referred on{" "}
              {labReferral.sentAt
                ? `${new Date(labReferral.sentAt).toLocaleDateString()} at ${new Date(
                    labReferral.sentAt
                  ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : "N/A"}
            </p>
          </div>
        </div>

        <button
          onClick={fetchReferralDetails}
          className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={14} /> Refresh Details
        </button>
      </div>

      {/* --- MAIN GRID --- */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ===================================================
            LEFT COLUMN: DOCTOR INFO, TESTS, CLINICAL SUMMARY, PATIENTS
        =================================================== */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. REFERRED BY DOCTOR & COLLECTION NOTES */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Stethoscope size={16} className="text-[#3d3f96]" /> Referring Clinic Doctor
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Doctor details and special sample collection notes for the lab team
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center shrink-0">
                  {doctor.name?.charAt(0) || "D"}
                </div>
                <div>
                  <span className="text-xs font-black text-slate-900 block">
                    {doctor.name || "Clinic Doctor"}
                    {doctor.qualification ? ` • ${doctor.qualification}` : ""}
                  </span>
                  <span className="text-[11px] text-slate-500 font-semibold block">
                    {doctor.speciality || "Specialist"}
                  </span>
                </div>
              </div>

              {(doctor.cabinNumber || labReferral.sentBy?.cabinNumber) && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700">
                  <Building2 size={14} className="text-[#3d3f96]" />
                  {doctor.cabinNumber || labReferral.sentBy?.cabinNumber}
                </span>
              )}
            </div>

            {labReferral.notes ? (
              <div className="mt-4 p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
                <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black uppercase text-[10px] tracking-wider text-amber-700 block mb-0.5">
                    Doctor&apos;s Lab Instructions / Notes
                  </span>
                  <p className="font-semibold leading-relaxed">{labReferral.notes}</p>
                </div>
              </div>
            ) : (
              <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl text-xs text-slate-500 flex items-center gap-2">
                <Info size={15} className="text-slate-400 shrink-0" />
                <span>No additional collection notes provided by the doctor.</span>
              </div>
            )}
          </div>

          {/* 2. ADVISED TESTS & PACKAGES */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <FlaskConical size={16} className="text-[#3d3f96]" /> Advised Lab Tests & Packages (
              {tests.length})
            </h2>

            {tests.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {tests.map((item, idx) => {
                  const isPackage = item.itemType === "LabPackage";
                  return (
                    <div
                      key={item._id || idx}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-bold text-slate-900">{item.name}</p>
                          <span
                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                              isPackage
                                ? "bg-indigo-50 text-[#3d3f96] border-indigo-200"
                                : "bg-slate-50 text-slate-600 border-slate-200"
                            }`}
                          >
                            {isPackage ? <Package size={10} /> : <FlaskConical size={10} />}
                            {item.itemType || "LabTest"}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium block mt-1">
                          Instructions:{" "}
                          <strong className="text-slate-700">
                            {item.instructions || "Standard procedure"}
                          </strong>
                        </span>
                      </div>

                      <span className="text-xs font-black text-slate-900 shrink-0">
                        ₹{item.price ?? 0}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                No tests or packages attached to this referral.
              </p>
            )}
          </div>

          {/* 3. CLINICAL SUMMARY */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <ClipboardList size={16} className="text-[#3d3f96]" /> Clinical Summary
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Chief Complaint
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {clinicalSummary.chiefComplaint || "Not recorded"}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Diagnosis
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {clinicalSummary.diagnosis || "Not recorded"}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Investigation Advised
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {clinicalSummary.investigation || "Not recorded"}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Doctor Suggestions
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {clinicalSummary.doctorSuggestions || "Not recorded"}
                </p>
              </div>
            </div>
          </div>

          {/* 4. PATIENTS INFORMATION */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Users size={16} className="text-[#3d3f96]" /> Patient Profiles ({patients.length})
            </h2>

            {patients.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {patients.map((patient, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#3d3f96] font-black text-xs flex items-center justify-center">
                          {patient.patientName?.charAt(0) || "P"}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">
                            {patient.patientName || "Patient"}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-semibold">
                            {patient.patientAge ? `${patient.patientAge} Yrs` : "Age N/A"} •{" "}
                            {patient.gender || "N/A"}
                            {patient.relation ? ` (${patient.relation})` : ""}
                          </p>
                        </div>
                      </div>

                      {patient.isMainUser && (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                          Primary
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3">No patient profile records found.</p>
            )}
          </div>
        </div>

        {/* ===================================================
            RIGHT COLUMN: TOKEN, SCHEDULE, PATIENT CONTACT, COST SUMMARY
        =================================================== */}
        <div className="lg:col-span-4 space-y-6">
          {/* TOKEN & BOOKING ID BOX */}
          <div className="bg-indigo-50 border-2 border-dashed border-[#3d3f96]/30 p-5 rounded-3xl text-center">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96] block mb-1">
              Clinic Appointment Token
            </span>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl font-black text-slate-900 tracking-widest">
                #{referral.formattedToken || referral.tokenNumber || "---"}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(referral.bookingId || "");
                  toast.success("Booking ID Copied!");
                }}
                className="p-1.5 hover:bg-white rounded-lg text-slate-500 cursor-pointer"
                title="Copy Booking ID"
              >
                <Copy size={16} />
              </button>
            </div>
            <p className="text-[11px] text-slate-600 font-bold mt-1">
              Booking ID: {referral.bookingId}
            </p>
          </div>

          {/* APPOINTMENT SCHEDULE */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Appointment Schedule
            </h3>

            <div className="text-xs space-y-2.5 text-slate-700">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-[#3d3f96]" />
                <span className="font-semibold">
                  {referral.appointmentDate
                    ? new Date(referral.appointmentDate).toDateString()
                    : "N/A"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Clock size={14} className="text-[#3d3f96]" />
                <span className="font-semibold">{referral.appointmentTime || "N/A"}</span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <Hash size={14} className="text-[#3d3f96]" />
                <span className="text-slate-600 font-semibold">
                  Type: <strong className="text-slate-800">{referral.bookingType || "Appointment"}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* USER / PATIENT ACCOUNT CONTACT */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Patient Contact Info
            </h3>

            <div className="text-xs space-y-2.5 text-slate-700">
              <div className="flex items-center gap-2">
                <User size={14} className="text-[#3d3f96]" />
                <span className="font-bold text-slate-900">
                  {accountUser.name || "N/A"}
                  {accountUser.age || accountUser.gender
                    ? ` (${[accountUser.age ? `${accountUser.age}Y` : null, accountUser.gender]
                        .filter(Boolean)
                        .join(", ")})`
                    : ""}
                </span>
              </div>

              {accountUser.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-[#3d3f96]" />
                  <span className="font-semibold">{accountUser.phone}</span>
                </div>
              )}

              {accountUser.email && (
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-[#3d3f96]" />
                  <span className="font-semibold break-all">{accountUser.email}</span>
                </div>
              )}
            </div>
          </div>

          {/* REFERRED TESTS COST SUMMARY */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
              Referral Summary
            </h3>

            <div className="text-xs space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Lab Tests</span>
                <span className="font-bold text-slate-800">{labTestsCount}</span>
              </div>

              <div className="flex justify-between">
                <span>Health Packages</span>
                <span className="font-bold text-slate-800">{packagesCount}</span>
              </div>

              <div className="flex justify-between">
                <span>Priority Level</span>
                <span className="font-bold text-slate-800">{labReferral.priority || "Routine"}</span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm font-black text-slate-900">
                <span>Estimated Total</span>
                <span className="text-[#3d3f96]">₹{testsTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}