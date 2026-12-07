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
  Phone,
  CheckCircle,
  XCircle,
  Clock3,
  CreditCard
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

// Import API service
import LabVendorAPI from "../../../../services/LabVendorAPI";

export default function ManageInHouseOrdersPage() {
  const router = useRouter();

  // --- TAB & FILTER STATES ---
  const [activeTab, setActiveTab] = useState("All"); // 'All' | 'Pending' | 'Accepted' | 'Sample-Collected' | 'Report-Ready' | 'Rejected'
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

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ==========================================
  // FETCH DOCTOR-REFERRED LAB REQUESTS
  // ==========================================
  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit
      };

      // Map tabs to backend parameters
      if (activeTab === "Pending") {
        params.acceptanceStatus = "Pending";
      } else if (activeTab === "Accepted") {
        params.acceptanceStatus = "Accepted";
      } else if (activeTab === "Rejected") {
        params.acceptanceStatus = "Rejected";
      } else if (activeTab === "Sample-Collected" || activeTab === "Report-Ready" || activeTab === "Sent") {
        params.status = activeTab;
      }

      if (priorityFilter !== "All") {
        params.priority = priorityFilter;
      }

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      // Safe API invocation
      const fetchFn =
        LabVendorAPI.getClinicLabDoctorReferrals ||
        LabVendorAPI.getInHouseReferrals;

      const res = await fetchFn(params);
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
  }, [activeTab, priorityFilter, debouncedSearch, page]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  // Tab definitions
  const tabs = [
    { key: "All", label: "All Requests" },
    { key: "Pending", label: "Pending Approval" },
    { key: "Accepted", label: "Accepted" },
    { key: "Sample-Collected", label: "Sample Collected" },
    { key: "Report-Ready", label: "Report-Ready" },
    { key: "Rejected", label: "Rejected" }
  ];

  const priorityOptions = ["All", "Routine", "Urgent", "Emergency"];

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "Emergency":
        return "bg-rose-50 text-rose-700 border-rose-200 font-extrabold";
      case "Urgent":
        return "bg-amber-50 text-amber-700 border-amber-200 font-bold";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200 font-medium";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Report-Ready":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Sample-Collected":
      case "Sample Collected":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Cancelled":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Sent":
      default:
        return "bg-indigo-50 text-[#3d3f96] border-indigo-200";
    }
  };

  const getAcceptanceBadge = (accStatus) => {
    switch (accStatus) {
      case "Accepted":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle size={11} /> Accepted
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle size={11} /> Rejected
          </span>
        );
      case "Pending":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
            <Clock3 size={11} /> Pending Action
          </span>
        );
    }
  };

  return (
    <main className="min-h-screen py-4 px-4 sm:px-6 lg:px-8 antialiased select-none font-sans bg-slate-50/50">
      <Toaster position="top-right" />

      {/* --- TOP HEADER --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <FlaskConical className="text-[#3d3f96]" /> Doctor Test Requests
          </h1>
          <p className="text-slate-500 font-semibold text-xs mt-1">
            Accept or reject incoming referrals, record sample collection, adjust test availability, and upload reports.
          </p>
        </div>

        <button
          onClick={fetchReferrals}
          className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl text-slate-700 transition-all cursor-pointer shadow-xs flex items-center gap-1.5 text-xs font-bold"
          title="Refresh List"
        >
          <RotateCcw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* --- FILTER TABS --- */}
      <div className="flex items-center gap-2 bg-slate-200/60 p-1.5 rounded-2xl mb-6 overflow-x-auto w-full scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.key
                ? "bg-white text-[#3d3f96] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- SEARCH & PRIORITY BAR --- */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/70 shadow-xs mb-6 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search by Booking ID (e.g. DI-ORD-742794), Token, patient name, or test name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
          />
        </div>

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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? priority === "Emergency"
                      ? "bg-rose-600 text-white border-rose-600"
                      : priority === "Urgent"
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-[#3d3f96] text-white border-[#3d3f96]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {(priority === "Urgent" || priority === "Emergency") && (
                  <Zap
                    size={12}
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

      {/* --- LIST CONTENT --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-200/80 shadow-xs">
          <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={32} />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Loading Lab Referrals...
          </p>
        </div>
      ) : referrals.length > 0 ? (
        <div className="space-y-3.5">
          {referrals.map((item) => {
            const targetId = item.appointmentId || item._id || item.bookingId;
            const testsList = item.tests || [];
            const isTickedCount =
              item.availableTestsCount ??
              testsList.filter((t) => t.isTicked !== false).length;
            const totalTestsCount = item.totalTestsCount ?? testsList.length;
            const labAmount = item.totalLabAmount ?? 0;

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
                className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left Block: Token, Booking ID, Badges & Patient Info */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#3d3f96] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] font-black uppercase text-indigo-400">Token</span>
                    <span className="font-black text-sm">{item.formattedToken || "---"}</span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-extrabold text-sm text-slate-900 group-hover:text-[#3d3f96] transition-colors">
                        {item.bookingId}
                      </span>

                      {getAcceptanceBadge(item.acceptanceStatus)}

                      <span
                        className={`text-[9px] uppercase px-2 py-0.5 rounded-md border ${getStatusBadge(
                          item.status
                        )}`}
                      >
                        {item.status || "Sent"}
                      </span>

                      {item.priority && (
                        <span
                          className={`inline-flex items-center gap-1 text-[9px] uppercase px-2 py-0.5 rounded-md border ${getPriorityBadge(
                            item.priority
                          )}`}
                        >
                          {(item.priority === "Urgent" || item.priority === "Emergency") && (
                            <Zap size={10} className="fill-current" />
                          )}
                          {item.priority}
                        </span>
                      )}

                      {item.bookingType && (
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                          {item.bookingType}
                        </span>
                      )}
                    </div>

                    {/* Patient & Doctor details */}
                    <div className="text-xs text-slate-600 font-semibold flex flex-wrap items-center gap-2">
                      <span>
                        Patient:{" "}
                        <strong className="text-slate-900">{item.patient?.name || "N/A"}</strong>{" "}
                        {item.patient?.age ? `(${item.patient.age}Y` : ""}
                        {item.patient?.gender
                          ? `, ${item.patient.gender})`
                          : item.patient?.age
                          ? ")"
                          : ""}
                      </span>

                      {item.patient?.phone && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Phone size={11} /> {item.patient.phone}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-bold text-slate-500">
                      <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700">
                        <Stethoscope size={12} className="text-[#3d3f96]" />
                        {item.referredByDoctor?.name || "Clinic Doctor"}
                        {item.referredByDoctor?.speciality
                          ? ` (${item.referredByDoctor.speciality})`
                          : ""}
                      </span>

                      {item.referredByDoctor?.cabinNumber && (
                        <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600">
                          <Building2 size={12} className="text-[#3d3f96]" />{" "}
                          {item.referredByDoctor.cabinNumber}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600">
                        <Calendar size={12} className="text-[#3d3f96]" /> {sentDate} {sentTime && `at ${sentTime}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Middle Block: Tests Preview & Availability Notes */}
                <div className="lg:max-w-xs flex flex-col justify-center">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Tests ({isTickedCount}/{totalTestsCount} Active)
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-700 truncate">
                    {testsList.length > 0
                      ? testsList.map((t) => t.name).join(", ")
                      : "No tests specified"}
                  </p>

                  {item.testNote && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 mt-1 truncate">
                      <AlertCircle size={12} className="shrink-0" /> {item.testNote}
                    </span>
                  )}

                  {item.rejectionReason && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 mt-1 truncate">
                      <XCircle size={12} className="shrink-0" /> Reason: {item.rejectionReason}
                    </span>
                  )}
                </div>

                {/* Right Block: Amount & Status */}
                <div className="flex items-center justify-between lg:justify-end gap-5 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <span className="text-sm font-black text-slate-900 block">
                      ₹{Number(labAmount || 0).toLocaleString("en-IN")}
                    </span>

                    <div className="flex items-center gap-1 justify-start lg:justify-end mt-0.5">
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                          item.paymentStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {item.paymentStatus || "Pending"}
                      </span>

                      {item.paymentMode && (
                        <span className="text-[9px] font-semibold text-slate-400 flex items-center gap-0.5">
                          <CreditCard size={9} /> {item.paymentMode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 group-hover:bg-[#3d3f96] group-hover:text-white rounded-xl border border-slate-200 transition-all text-slate-500">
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
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs">
          <FileText size={44} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-600 font-bold text-sm">No doctor test requests found under this filter.</p>
        </div>
      )}
    </main>
  );
}