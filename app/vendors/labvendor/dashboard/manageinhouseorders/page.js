"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  Clock,
  Zap,
  Loader2,
  ArrowRight,
  RotateCcw,
  FileText,
  Stethoscope,
  Building2,
  AlertCircle,
  FlaskConical,
  Hash,
  Phone
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

// Import your API service
import LabVendorAPI from "../../../../services/LabVendorAPI";

export default function ManageInHouseOrdersPage() {
  const router = useRouter();

  // --- TAB & FILTER STATES ---
  const [activeStatus, setActiveStatus] = useState("All"); // 'All' | 'Sent' | 'Sample Collected' | 'Report-Ready'
  const [priorityFilter, setPriorityFilter] = useState("All"); // 'All' | 'Routine' | 'Urgent' | 'Emergency'
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  // --- DATA STATES ---
  const [referrals, setReferrals] = useState([]);
  const [totalDocs, setTotalDocs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Debounce search input for backend query parameter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ==========================================
  // FETCH DOCTOR-REFERRED LAB REQUESTS (API #1)
  // ==========================================
  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit
      };

      if (activeStatus !== "All") {
        params.status = activeStatus;
      }

      if (priorityFilter !== "All") {
        params.priority = priorityFilter;
      }

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      const res = await LabVendorAPI.getClinicLabDoctorReferrals(params);
      if (res && res.success) {
        setReferrals(res.data || []);
        setTotalDocs(res.totalDocs ?? res.count ?? 0);
        setTotalPages(res.totalPages || 1);
      } else {
        toast.error(res?.message || "Failed to load doctor test requests.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to load doctor test requests.");
    } finally {
      setLoading(false);
    }
  }, [activeStatus, priorityFilter, debouncedSearch, page]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  // Status tabs matching API documentation
  const statusTabs = [
    { key: "All", label: "All Requests" },
    { key: "Sent", label: "Sent (New)" },
    { key: "Sample Collected", label: "Sample Collected" },
    { key: "Report-Ready", label: "Report-Ready" }
  ];

  // Priority options matching API documentation
  const priorityOptions = ["All", "Routine", "Urgent", "Emergency"];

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

  return (
    <main className="min-h-screen py-2 px-0 sm:px-6 lg:px-0 antialiased select-none font-sans">
      <Toaster position="top-right" />

      {/* --- TOP HEADER --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <FlaskConical className="text-[#3d3f96]" /> Doctor Test Requests
          </h1>
          <p className="text-slate-500 font-semibold text-xs mt-1">
            View in-house lab test and package referrals sent directly by clinic doctors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchReferrals}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl text-slate-600 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 text-xs font-bold"
            title="Refresh"
          >
            <RotateCcw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* --- STATUS TAB SELECTORS --- */}
      <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl mb-6 overflow-x-auto w-full scrollbar-none">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveStatus(tab.key);
              setPage(1);
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeStatus === tab.key
                ? "bg-white text-[#3d3f96] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- SEARCH & PRIORITY FILTERS --- */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by Booking ID (e.g. DI-ORD-742794), Token, patient name, or test name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
          />
        </div>

        {/* Priority Filter Pills */}
        <div className="flex items-center gap-1.5 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          {priorityOptions.map((priority) => {
            const isSelected = priorityFilter === priority;
            return (
              <button
                key={priority}
                onClick={() => {
                  setPriorityFilter(priority);
                  setPage(1);
                }}
                className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? priority === "Emergency"
                      ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                      : priority === "Urgent"
                      ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                      : "bg-[#3d3f96] text-white border-[#3d3f96] shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100"
                }`}
              >
                {(priority === "Urgent" || priority === "Emergency") && (
                  <Zap
                    size={13}
                    className={
                      isSelected
                        ? "fill-white"
                        : priority === "Emergency"
                        ? "text-rose-500 fill-rose-500"
                        : "text-amber-500 fill-amber-500"
                    }
                  />
                )}
                <span>{priority === "All" ? "All Priorities" : priority}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* --- REFERRALS LISTING --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Loading Doctor Test Requests...
          </p>
        </div>
      ) : referrals.length > 0 ? (
        <div className="space-y-3.5">
          {referrals.map((item) => {
            const targetId = item.appointmentId || item.bookingId;
            const testsList = item.tests || [];
            const totalTestPrice = testsList.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
            const sentDate = item.sentAt
              ? new Date(item.sentAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })
              : "N/A";
            const sentTime = item.sentAt
              ? new Date(item.sentAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })
              : "";

            return (
              <div
                key={targetId}
                onClick={() =>
                  router.push(
                    `/vendors/labvendor/dashboard/manageinhouseorders/orderdetail/${targetId}`
                  )
                }
                className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left: Patient, Token & Doctor Info */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#3d3f96] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] font-black uppercase leading-none text-indigo-400">
                      Token
                    </span>
                    <span className="font-black text-sm leading-tight">
                      {item.formattedToken || "---"}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-extrabold text-sm text-slate-900 group-hover:text-[#3d3f96] transition-colors">
                        {item.bookingId}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${getPriorityBadgeStyle(
                          item.priority
                        )}`}
                      >
                        {(item.priority === "Urgent" || item.priority === "Emergency") && (
                          <Zap size={10} className="fill-current" />
                        )}
                        {item.priority || "Routine"}
                      </span>

                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${getStatusBadgeStyle(
                          item.status
                        )}`}
                      >
                        {item.status || "Sent"}
                      </span>

                      {item.bookingType && (
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 border border-slate-200">
                          {item.bookingType}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-2">
                      <span>
                        Patient:{" "}
                        <strong className="text-slate-800">{item.patient?.name || "N/A"}</strong>{" "}
                        {item.patient?.age ? `(${item.patient.age}Y` : ""}
                        {item.patient?.gender ? `, ${item.patient.gender})` : item.patient?.age ? ")" : ""}
                      </span>
                      {item.patient?.phone && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <Phone size={11} className="text-slate-400" /> {item.patient.phone}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-bold text-slate-500">
                      <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 text-slate-700">
                        <Stethoscope size={12} className="text-[#3d3f96]" />
                        {item.referredByDoctor?.name || "Clinic Doctor"}
                        {item.referredByDoctor?.speciality
                          ? ` (${item.referredByDoctor.speciality})`
                          : ""}
                      </span>

                      {item.referredByDoctor?.cabinNumber && (
                        <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 text-slate-600">
                          <Building2 size={12} className="text-[#3d3f96]" />{" "}
                          {item.referredByDoctor.cabinNumber}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 text-slate-600">
                        <Calendar size={12} className="text-[#3d3f96]" /> {sentDate}
                      </span>

                      {sentTime && (
                        <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 text-slate-600">
                          <Clock size={12} className="text-[#3d3f96]" /> {sentTime}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Middle: Referred Tests & Notes Preview */}
                <div className="lg:max-w-xs flex flex-col justify-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Referred Tests ({testsList.length})
                  </span>
                  <p className="text-xs font-bold text-slate-700 truncate">
                    {testsList.length > 0
                      ? testsList.map((t) => t.name).join(", ")
                      : "No tests listed"}
                  </p>
                  {item.notes && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 mt-1 truncate">
                      <AlertCircle size={12} className="shrink-0" /> {item.notes}
                    </span>
                  )}
                </div>

                {/* Right: Estimated Test Value & View Detail Arrow */}
                <div className="flex items-center justify-between lg:justify-end gap-5 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <span className="text-sm font-black text-slate-900 block">
                      ₹{totalTestPrice}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase inline-flex items-center gap-1">
                      <Hash size={10} /> {testsList.length}{" "}
                      {testsList.length === 1 ? "Item" : "Items"}
                    </span>
                  </div>

                  <div className="p-2 bg-slate-50 group-hover:bg-[#3d3f96] group-hover:text-white rounded-xl border border-slate-200 transition-all text-slate-500">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 px-2">
              <span className="text-xs font-semibold text-slate-500">
                Page {page} of {totalPages} ({totalDocs} requests)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
          <FileText size={44} className="mx-auto text-slate-200 mb-3" />
          <p className="text-slate-500 font-bold text-sm">
            No doctor test requests found
            {activeStatus !== "All" ? ` under "${activeStatus}"` : ""}.
          </p>
        </div>
      )}
    </main>
  );
}