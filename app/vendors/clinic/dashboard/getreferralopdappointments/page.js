"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FaUserInjured,
  FaUserMd,
  FaSearch,
  FaSpinner,
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight,
  FaArrowRight,
  FaRupeeSign,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaDoorOpen,
  FaRedoAlt,
  FaClipboardList,
  FaFire,
} from "react-icons/fa";
import ClinicAPI from "../../../../services/ClinicAPI";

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

export default function ClinicReferredCasesPage() {
  const router = useRouter();

  const [cases, setCases] = useState([]);
  const [summary, setSummary] = useState({ pendingCount: 0, bookedCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Pagination
  const [statusFilter, setStatusFilter] = useState("Pending-Clinic-Booking");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);

  // Fetch Cases from API
  const fetchReferredCases = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: currentPage,
        limit: 10,
      };

      if (statusFilter !== "All") {
        params.status = statusFilter;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const res = await ClinicAPI.getClinicReferredCasesList(params);

      if (res?.success) {
        setCases(Array.isArray(res.data) ? res.data : []);
        setSummary(res.summary || { pendingCount: 0, bookedCount: 0 });
        setTotalPages(res.totalPages || 1);
        setTotalDocs(res.totalDocs || res.count || 0);
      } else {
        setCases([]);
      }
    } catch (err) {
      console.error("Failed to load referred cases:", err);
      setError(
        err.response?.data?.message || "Could not retrieve clinic referred cases queue."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, searchTerm]);

  useEffect(() => {
    fetchReferredCases();
  }, [fetchReferredCases]);

  const handleRowClick = (caseItem) => {
    // Navigate using the MongoDB _id
    router.push(
      `/vendors/clinic/dashboard/getreferralopdappointments/casedetail/${caseItem._id}`
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 select-none p-4 md:p-8">
      {/* --- Page Header --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-gray-800">
              Referred Patient Appointments
            </h2>
            <span className="text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#3D3F96] border border-indigo-100">
              Reception Desk
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Review inter-specialist referred cases, assign dedicated consultation slots,
            and collect OPD fees at reception.
          </p>
        </div>

        <button
          onClick={fetchReferredCases}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-sm self-start sm:self-auto"
        >
          <FaRedoAlt className={loading ? "animate-spin" : ""} size={11} /> Refresh Queue
        </button>
      </div>

      {/* --- Top Metrics Summary Cards --- */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Pending Booking */}
        <div
          onClick={() => {
            setStatusFilter("Pending-Clinic-Booking");
            setCurrentPage(1);
          }}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            statusFilter === "Pending-Clinic-Booking"
              ? "bg-amber-50/70 border-amber-500 shadow-sm"
              : "bg-white border-gray-100 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">
              Awaiting Reception Booking
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xs">
              <FaClock />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700 mt-2">
            {summary.pendingCount}
          </div>
          <span className="text-[10px] font-bold text-amber-600">
            Action required at counter
          </span>
        </div>

        {/* Booked & Paid */}
        <div
          onClick={() => {
            setStatusFilter("Booked-And-Paid");
            setCurrentPage(1);
          }}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            statusFilter === "Booked-And-Paid"
              ? "bg-emerald-50/70 border-emerald-500 shadow-sm"
              : "bg-white border-gray-100 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">
              Booked & Paid
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">
              <FaCheckCircle />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            {summary.bookedCount}
          </div>
          <span className="text-[10px] font-bold text-emerald-600">
            Slot assigned with token
          </span>
        </div>

        {/* Total in View */}
        <div
          onClick={() => {
            setStatusFilter("All");
            setCurrentPage(1);
          }}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            statusFilter === "All"
              ? "bg-indigo-50/70 border-[#3D3F96] shadow-sm"
              : "bg-white border-gray-100 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
              Total Referrals
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-[#3D3F96] flex items-center justify-center text-xs">
              <FaClipboardList />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800 mt-2">{totalDocs}</div>
          <span className="text-[10px] font-bold text-slate-400">
            Across all categories
          </span>
        </div>
      </div>

      {/* --- Filter & Search Controls --- */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          {[
            { id: "All", label: "All" },
            { id: "Pending-Clinic-Booking", label: "Pending Booking" },
            { id: "Booked-And-Paid", label: "Booked & Paid" },
            { id: "Completed", label: "Completed" },
            { id: "Cancelled", label: "Cancelled" },
          ].map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-2xl text-xs font-black transition-all shrink-0 ${
                  isActive
                    ? "bg-[#3D3F96] text-white shadow-md shadow-indigo-950/10"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Field */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search code, reason, patient..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none focus:border-[#3D3F96] w-64 font-medium"
            />
          </div>

          <span className="inline-block px-3.5 py-2 rounded-2xl text-xs font-bold bg-[#3D3F96]/10 text-[#3D3F96] shrink-0">
            {totalDocs} Cases
          </span>
        </div>
      </div>

      {/* --- Error Banner --- */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-center gap-3 text-rose-700 text-xs font-semibold">
          <FaExclamationCircle className="text-base shrink-0" /> {error}
          <button
            onClick={fetchReferredCases}
            className="underline font-bold ml-auto"
          >
            Retry
          </button>
        </div>
      )}

      {/* --- Cases Table --- */}
      <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse align-middle">
            <thead>
              <tr className="bg-slate-50/80 border-b border-gray-100 text-[10px] font-black uppercase text-gray-400 tracking-wider">
                <th className="p-4">Case / Referral ID</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Referring Doctor &rarr; Target Specialist</th>
                <th className="p-4">Clinical Reason</th>
                <th className="p-4 text-center">Fee</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center w-32">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-16 text-center text-slate-400">
                    <FaSpinner className="animate-spin text-2xl mx-auto mb-2 text-[#3D3F96]" />
                    <span className="text-xs font-medium">
                      Loading clinic referred cases...
                    </span>
                  </td>
                </tr>
              ) : cases.length > 0 ? (
                cases.map((item) => {
                  const isPending = item.status === "Pending-Clinic-Booking";
                  const isBooked = item.status === "Booked-And-Paid";
                  const isUrgent = item.priority === "Urgent";

                  return (
                    <tr
                      key={item._id}
                      onClick={() => handleRowClick(item)}
                      className="hover:bg-indigo-50/20 cursor-pointer transition-all"
                    >
                      {/* Code & Created */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-[#3D3F96]">
                            {item.referralCode}
                          </span>
                          {isUrgent && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                              <FaFire size={8} /> Urgent
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          {formatDate(item.createdAt)}
                        </div>
                      </td>

                      {/* Patient */}
                      <td className="p-4">
                        <div className="font-bold text-gray-800 text-xs">
                          {item.userId?.name || "Walk-in Patient"}
                        </div>
                        <div className="text-[11px] text-gray-400">
                          {item.userId?.phone} &bull; {item.userId?.gender},{" "}
                          {item.userId?.age} yrs
                        </div>
                      </td>

                      {/* Referring Doctor -> Target Doctor */}
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-xs">
                          <div>
                            <span className="font-bold text-slate-800 block">
                              {item.referredByDoctorId?.name || "Referring Doctor"}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {item.referredByDoctorId?.speciality}
                            </span>
                          </div>

                          <FaArrowRight size={10} className="text-[#3D3F96] shrink-0" />

                          <div>
                            <span className="font-bold text-[#3D3F96] block">
                              {item.referredToDoctorId?.name || "Specialist"}
                            </span>
                            <span className="text-[10px] text-indigo-400 block">
                              {item.referredToDoctorId?.speciality} &bull;{" "}
                              {item.referredToDoctorId?.cabinNumber || "Cabin TBA"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="p-4 max-w-xs">
                        <div className="text-xs text-slate-700 font-medium line-clamp-1">
                          {item.reason}
                        </div>
                        {item.clinicalNotes && (
                          <div className="text-[10px] text-slate-400 line-clamp-1 italic mt-0.5">
                            {item.clinicalNotes}
                          </div>
                        )}
                      </td>

                      {/* Fee */}
                      <td className="p-4 text-center">
                        <div className="text-xs font-black text-slate-800">
                          ₹{item.feeAmount || item.referredToDoctorId?.fees?.clinic || 0}
                        </div>
                        <span
                          className={`text-[9px] font-bold ${
                            item.paymentStatus === "Paid"
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          {item.paymentStatus || "Pending"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            isPending
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : isBooked
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {isPending
                            ? "Pending Booking"
                            : isBooked
                            ? "Booked & Paid"
                            : item.status}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleRowClick(item)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 mx-auto shadow-sm ${
                            isPending
                              ? "bg-[#3D3F96] hover:bg-[#2C2E75] text-white shadow-indigo-950/10"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          }`}
                        >
                          {isPending ? "Book Slot" : "View Details"}
                          <FaArrowRight size={9} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="p-16 text-center text-gray-400 font-bold">
                    <FaClipboardList className="text-3xl mx-auto mb-2 text-indigo-400 opacity-60" />
                    <h5>No Referred Cases Found</h5>
                    <p className="text-xs text-gray-400 font-medium mt-1">
                      No referral records match your active filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* --- Pagination --- */}
        {totalPages > 1 && (
          <div className="p-5 bg-slate-50/50 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-400">
              Showing page <strong className="text-gray-700">{currentPage}</strong> of{" "}
              <strong className="text-gray-700">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="p-2 rounded-xl border border-gray-100 bg-white disabled:opacity-40"
              >
                <FaChevronLeft size={11} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    currentPage === i + 1
                      ? "bg-[#3D3F96] text-white"
                      : "bg-white border border-gray-100 text-gray-600"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="p-2 rounded-xl border border-gray-100 bg-white disabled:opacity-40"
              >
                <FaChevronRight size={11} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}