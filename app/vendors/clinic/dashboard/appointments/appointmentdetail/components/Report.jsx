"use client";

import React, { useRef } from "react";
import {
  Printer,
  Download,
  X,
  Building2,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Bed,
  Receipt,
  ShieldCheck,
  CheckCircle2,
  FileText
} from "lucide-react";

export default function Report({ isOpen, onClose, dossier, pendingSettlementInfo }) {
  const reportRef = useRef(null);

  if (!isOpen || !dossier) return null;

  const primaryPatient = dossier.patients?.[0] || {};
  const user = dossier.userId || {};
  const attendingDoc = typeof dossier.doctorId === "object" ? dossier.doctorId : null;
  const settlement = pendingSettlementInfo?.billingBreakdown || dossier.billingBreakdown;

  const handlePrint = () => {
    window.print();
  };

  const currentDateFormatted = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-xs select-none">
      {/* Print-specific style injection to guarantee clean A4 page output */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #clinical-report-printarea,
          #clinical-report-printarea * {
            visibility: visible !important;
          }
          #clinical-report-printarea {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            margin: 0 !important;
            padding: 24px !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
        }
      `}</style>

      {/* Modal Card */}
      <div className="relative w-full max-w-4xl max-h-[94vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        
        {/* Top Action Toolbar (Hidden during print) */}
        <div className="no-print p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-300">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-wide">Patient Clinical Dossier &amp; Summary</h3>
              <p className="text-[11px] text-slate-400 font-mono">Reference: {dossier.bookingId || dossier._id}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-indigo-900/40"
            >
              <Printer size={15} />
              <span>Save as PDF / Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Body */}
        <div className="overflow-y-auto p-4 sm:p-8 bg-slate-100 flex-1">
          <div
            id="clinical-report-printarea"
            ref={reportRef}
            className="w-full bg-white rounded-2xl p-6 sm:p-10 border border-slate-200 shadow-xs space-y-6 text-slate-800"
          >
            {/* 1. Hospital / Clinic Letterhead Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b-2 border-slate-900/80 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center font-black">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight uppercase">
                      MediFlow Medical Healthcare Center
                    </h1>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Inpatient &amp; Outpatient Clinical Division
                    </p>
                  </div>
                </div>
              </div>

              <div className="sm:text-right space-y-1 text-xs">
                <span className="inline-block px-3 py-1 rounded-md bg-[#3d3f96]/10 text-[#3d3f96] font-mono font-black text-xs">
                  DOSSIER #{dossier.bookingId || dossier._id}
                </span>
                <p className="text-[11px] text-slate-500 font-medium">
                  Generated On: <span className="font-bold text-slate-700">{currentDateFormatted}</span>
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  File Status: <span className="font-bold uppercase text-emerald-700">{dossier.status || "CONFIRMED"}</span>
                </p>
              </div>
            </div>

            {/* Document Title Bar */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex items-center justify-between text-xs font-bold text-slate-700 flex-wrap gap-2">
              <span className="uppercase tracking-wider font-black text-[#3d3f96]">
                Admission &amp; Discharge Medical Record
              </span>
              <div className="flex items-center gap-3">
                <span>Category: <strong className="text-slate-900 uppercase">{dossier.bookingType || "Admission"}</strong></span>
                <span>•</span>
                <span>Type: <strong className="text-slate-900 uppercase">{dossier.consultationType || "Inpatient Ward"}</strong></span>
              </div>
            </div>

            {/* 2. Patient Demographics & Doctor Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Patient Info */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center gap-1.5 text-[#3d3f96] font-black uppercase tracking-wider text-[11px] border-b border-slate-100 pb-1.5">
                  <User size={14} />
                  <span>Patient Demographics</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Full Name</span>
                    <strong className="text-slate-900 text-xs block">
                      {primaryPatient.patientName || user.name || "Patient"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Relation</span>
                    <strong className="text-slate-900 text-xs block uppercase">
                      {primaryPatient.relation || "SELF"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Age / Gender</span>
                    <span className="font-bold text-slate-800">
                      {primaryPatient.patientAge || "30"} Yrs &bull; {primaryPatient.gender || user.gender || "Male"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Contact Phone</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {user.phone || "Not Disclosed"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Attending Doctor */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center gap-1.5 text-[#3d3f96] font-black uppercase tracking-wider text-[11px] border-b border-slate-100 pb-1.5">
                  <Stethoscope size={14} />
                  <span>Attending Medical Specialist</span>
                </div>
                {attendingDoc ? (
                  <div className="space-y-1">
                    <strong className="text-slate-900 text-sm block">{attendingDoc.name}</strong>
                    <p className="text-xs font-bold text-[#3d3f96]">
                      {attendingDoc.speciality} {attendingDoc.qualification ? `(${attendingDoc.qualification})` : ""}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Phone / Direct: <span className="font-mono">{attendingDoc.phone || "Hospital Extension"}</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 italic py-2">Consultant assignment pending or general on-call duty specialist.</p>
                )}
              </div>
            </div>

            {/* 3. Inpatient Admission, Ward & Bed Record */}
            {dossier.wardName && (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                  <div className="flex items-center gap-2 font-black text-slate-900 uppercase">
                    <Bed size={16} className="text-emerald-700" />
                    <span>Inpatient Bed Allotment &amp; Stay Duration</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded text-[11px]">
                    {dossier.stayDuration || settlement?.actualStayDays || 1} Days Actual Stay
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Ward Assigned</span>
                    <strong className="text-slate-900">{dossier.wardName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Bed Number</span>
                    <strong className="text-emerald-700 font-mono">Bed #{dossier.bedNumber}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Admission Date</span>
                    <span className="font-bold text-slate-800">
                      {dossier.startDate ? new Date(dossier.startDate).toLocaleDateString() : "Admission Record"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Discharge / End Date</span>
                    <span className="font-bold text-slate-800">
                      {dossier.endDate ? new Date(dossier.endDate).toLocaleDateString() : "Ongoing"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Chief Complaint & Clinical Observations */}
            {(dossier.bookingReason || primaryPatient.reasonForVisit) && (
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5 text-xs">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Chief Complaint &amp; Admission Diagnosis
                </span>
                <p className="text-slate-800 font-medium leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  &ldquo;{dossier.bookingReason || primaryPatient.reasonForVisit}&rdquo;
                </p>
              </div>
            )}

            {/* 5. Treatment Log & Clinical Handover Timeline */}
            {Array.isArray(dossier.treatmentHistory) && dossier.treatmentHistory.length > 0 && (
              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Clinical Care Log &amp; Doctor Handovers
                </span>
                <table className="w-full border-collapse border border-slate-200 text-left">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider">
                      <th className="p-2 border border-slate-200">Timestamp</th>
                      <th className="p-2 border border-slate-200">Clinical Action / Event</th>
                      <th className="p-2 border border-slate-200">Notes &amp; Observations</th>
                      <th className="p-2 border border-slate-200">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dossier.treatmentHistory.map((step, idx) => (
                      <tr key={idx} className="border-b border-slate-200 text-[11px]">
                        <td className="p-2 border border-slate-200 font-mono text-slate-500 whitespace-nowrap">
                          {step.startTime ? new Date(step.startTime).toLocaleString() : "-"}
                        </td>
                        <td className="p-2 border border-slate-200 font-bold text-slate-900">
                          {step.action || "Medical Review"}
                        </td>
                        <td className="p-2 border border-slate-200 text-slate-600">
                          {step.notes || "-"}
                        </td>
                        <td className="p-2 border border-slate-200 text-slate-600 whitespace-nowrap">
                          {step.durationDisplay || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 6. Itemized Financial Breakdown & Final Settlement */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-1.5 font-black uppercase text-[#3d3f96]">
                  <Receipt size={14} />
                  <span>Itemized Accounting &amp; Settlement Statement</span>
                </div>
                <span className="text-[10px] font-mono font-black uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                  {dossier.paymentStatus || "Paid"}
                </span>
              </div>

              <div className="space-y-1.5 text-slate-600">
                <div className="flex justify-between">
                  <span>Doctor Consultation / Attending Fee</span>
                  <span className="font-mono font-bold text-slate-900">
                    ₹{settlement?.doctorFee || dossier.pricingBreakdown?.baseFee || 0}
                  </span>
                </div>

                {(settlement?.actualBedCharge > 0 || dossier.pricingBreakdown?.visitCharges > 0) && (
                  <div className="flex justify-between">
                    <span>
                      Inpatient Ward Bed Charges
                      {settlement?.actualStayDays ? ` (${settlement.actualStayDays} Days)` : ""}
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      ₹{settlement?.actualBedCharge || dossier.pricingBreakdown?.visitCharges || 0}
                    </span>
                  </div>
                )}

                {(settlement?.extraServicesTotal > 0 || dossier.pricingBreakdown?.extraCharges > 0) && (
                  <div className="flex justify-between">
                    <span>Extra Facilities &amp; Triage Services</span>
                    <span className="font-mono font-bold text-slate-900">
                      ₹{settlement?.extraServicesTotal || dossier.pricingBreakdown?.extraCharges || 0}
                    </span>
                  </div>
                )}

                {(settlement?.discount > 0 || dossier.pricingBreakdown?.discountAmount > 0) && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discounts / Concessions Applied</span>
                    <span className="font-mono">
                      - ₹{settlement?.discount || dossier.pricingBreakdown?.discountAmount || 0}
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex justify-between text-slate-900 font-black text-sm">
                  <span>Net Total Amount Billed</span>
                  <span className="font-mono text-[#3d3f96]">
                    ₹{settlement?.totalActualBill || dossier.totalAmount}
                  </span>
                </div>

                {/* Initial vs Balance / Refund settled */}
                {settlement && (
                  <div className="pt-2 border-t border-dashed border-slate-200 grid grid-cols-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Initial Deposit:</span>
                      <strong className="text-slate-800 font-mono">₹{settlement.depositAlreadyPaid || 0}</strong>
                    </div>
                    <div className="text-right">
                      {settlement.refundDueToUser > 0 ? (
                        <span className="text-emerald-700 font-black font-mono">
                          Refunded at Counter: ₹{settlement.refundDueToUser}
                        </span>
                      ) : (
                        <span className="text-slate-800 font-black font-mono">
                          Settled at Counter: ₹{settlement.pendingBalanceToCollect || 0}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 7. Legal Disclaimer & Signatures Block */}
            <div className="pt-6 border-t-2 border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-center">
              <div className="space-y-12">
                <div className="h-10 border-b border-slate-300 mx-auto w-3/4"></div>
                <div>
                  <strong className="block text-slate-800 font-bold">Patient / Guardian Signature</strong>
                  <span className="text-[10px] text-slate-400">Acknowledged receipt of discharge file</span>
                </div>
              </div>

              <div className="space-y-12">
                <div className="h-10 border-b border-slate-300 mx-auto w-3/4"></div>
                <div>
                  <strong className="block text-slate-800 font-bold">
                    {attendingDoc ? `Dr. ${attendingDoc.name.replace(/^Dr\.\s*/i, '')}` : "Attending Physician"}
                  </strong>
                  <span className="text-[10px] text-slate-400">Authorized Medical Officer</span>
                </div>
              </div>

              <div className="space-y-12 col-span-2 sm:col-span-1">
                <div className="h-10 border-b border-slate-300 mx-auto w-3/4"></div>
                <div>
                  <strong className="block text-slate-800 font-bold">Hospital Administration Seal</strong>
                  <span className="text-[10px] text-slate-400">Reception &amp; Billing Desk</span>
                </div>
              </div>
            </div>

            {/* Bottom Footer Note */}
            <div className="text-center pt-2 text-[10px] text-slate-400">
              This is a computer-verified medical record generated through the Hospital Information Management System (HIMS).
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}