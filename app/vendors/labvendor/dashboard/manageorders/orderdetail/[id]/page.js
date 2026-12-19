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
  MapPin,
  Copy,
  Zap,
  CheckCircle2,
  Loader2,
  AlertCircle,
  FileText,
  Building2,
  Home,
  FlaskConical,
  CreditCard,
  Activity,
  Eye,
  ExternalLink,
  Download,
  X,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

import LabVendorAPI from "../../../../../../services/LabVendorAPI";
import AddDriver from "../components/AddDriver";
import CollectionModel from "../components/CollectionModel";
import GenerateReport from "../components/GenerateReport";

const resolveAssetUrl = (rawPath) => {
  if (!rawPath) return "";
  if (/^(https?:|data:|blob:)/i.test(rawPath)) return rawPath;
  const cleaned = String(rawPath).replace(/^public\//i, "").replace(/^\/+/, "");
  const envUrl =
    typeof process !== "undefined"
      ? process.env?.NEXT_PUBLIC_API_URL ||
        process.env?.NEXT_PUBLIC_BACKEND_URL ||
        process.env?.NEXT_PUBLIC_BASE_URL ||
        ""
      : "";
  let origin = "";
  if (envUrl) {
    try {
      origin = new URL(envUrl).origin;
    } catch {
      origin = envUrl.replace(/\/+$/, "");
    }
  }
  return origin ? `${origin}/${cleaned}` : `/${cleaned}`;
};

const isImageFileUrl = (url) => /\.(png|jpe?g|gif|webp|bmp)(\?.*)?$/i.test(String(url || ""));

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Reject order modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // In-app PDF Viewer modal
  const [pdfViewer, setPdfViewer] = useState(null); // { url, title }

  const openPdfViewer = (rawUrl, title = "Diagnostic Report PDF") => {
    const resolved = resolveAssetUrl(rawUrl);
    if (!resolved) {
      toast.error("No PDF file found to view.");
      return;
    }
    setPdfViewer({ url: resolved, title });
  };

  // ==========================================
  // FETCH ORDER DETAILS (Supports silent background refresh)
  // ==========================================
  const fetchOrderDetails = useCallback(
    async (silent = false) => {
      if (!orderId) return;
      if (!silent) setLoading(true);
      try {
        const res = await LabVendorAPI.getLabOrderDetails(orderId);
        if (res && res.success) {
          setOrder(res.data);
        } else {
          toast.error(res?.message || "Could not retrieve order details.");
        }
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Failed to load order details.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    fetchOrderDetails(false);
  }, [fetchOrderDetails]);

  const handleSilentRefresh = useCallback(() => {
    fetchOrderDetails(true);
  }, [fetchOrderDetails]);

  // ==========================================
  // ACCEPT / REJECT ORDER
  // ==========================================
  const handleAcceptOrder = async () => {
    setActionLoading(true);
    try {
      const res = await LabVendorAPI.acceptLabOrder(orderId);
      if (res && res.success) {
        toast.success("Order confirmed successfully!");
        fetchOrderDetails(true);
      } else {
        toast.error(res?.message || "Action failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectOrder = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return toast.error("Please provide a rejection reason.");
    setActionLoading(true);
    try {
      const res = await LabVendorAPI.rejectLabOrder(orderId, rejectReason);
      if (res && res.success) {
        toast.success("Order rejected.");
        setShowRejectModal(false);
        fetchOrderDetails(true);
      } else {
        toast.error(res?.message || "Action failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return `${d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })} • ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={40} />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Loading Order Details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <AlertCircle size={44} className="text-slate-300 mb-3" />
        <h3 className="text-base font-bold text-slate-700">Order not found</h3>
        <button
          onClick={() => router.push("/vendors/labvendor/dashboard/manageorders")}
          className="mt-3 text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back to Orders
        </button>
      </div>
    );
  }

  const isHomeCollection = order.collectionType?.toLowerCase().includes("home");
  const isVisitLab = order.collectionType?.toLowerCase().includes("visit");
  const isRapidOrder = order.isRapid || (order.billSummary?.rapidDeliveryCharge ?? 0) > 0;
  const isCancelledOrRejected = ["Cancelled", "Rejected"].includes(order.status);

  const isReportReady =
    Boolean(order.reportIsReady) ||
    ["Report Generated", "Report-Ready", "Report Uploaded", "Completed"].includes(order.status);

  const isSampleAlreadyCollected =
    Boolean(order.collectedAt) ||
    Boolean(order.sampleDeliveredToLabAt) ||
    Boolean(order.depositedAt) ||
    isReportReady ||
    [
      "Sample Collected",
      "Sample-Collected",
      "Sample Delivered",
      "Sample Delivered to Lab",
      "Delivered to Lab",
      "Sample Deposited",
      "Sample-Deposited",
      "Testing",
      "In Progress",
      "In-Progress",
    ].includes(order.status);

  const getStatusBadgeStyle = (status) => {
    if (["Cancelled", "Rejected"].includes(status)) {
      return "bg-rose-50 text-rose-700 border-rose-200";
    }
    if (["Report Generated", "Report-Ready", "Report Uploaded", "Completed"].includes(status)) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (
      [
        "Sample Collected",
        "Sample-Collected",
        "Sample Delivered",
        "Sample Delivered to Lab",
        "Delivered to Lab",
        "Sample Deposited",
        "Sample-Deposited",
        "Testing",
        "In Progress",
        "In-Progress",
      ].includes(status)
    ) {
      return "bg-purple-50 text-purple-700 border-purple-200";
    }
    if (status === "Pending") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    return "bg-indigo-50 text-[#3d3f96] border-indigo-100";
  };

  const accountUser =
    typeof order.userId === "object" && order.userId !== null ? order.userId : {};

  const addressParts = [
    order.address?.houseNo,
    order.address?.sector,
    order.address?.landmark,
    order.address?.city,
    order.address?.state,
  ].filter(Boolean);

  const timelineSteps = [
    { label: "Order Booked", time: order.createdAt, show: true },
    { label: "Phlebotomist Dispatched", time: order.startedAt, show: isHomeCollection },
    { label: "Phlebotomist Arrived", time: order.arrivedAt, show: isHomeCollection },
    { label: "Sample / Check-in Completed", time: order.collectedAt, show: true },
    { label: "Transit to Lab Started", time: order.sampleTransitStartedAt, show: isHomeCollection },
    {
      label: "Sample Delivered to Lab",
      time: order.sampleDeliveredToLabAt || order.depositedAt,
      show: isHomeCollection,
    },
    { label: "Report Generated / Ready", time: order.reportReadyAt, show: true },
  ].filter((step) => step.show);

  return (
    <main className="min-h-screen max-w-7xl mx-auto p-4 sm:p-6 bg-slate-50 font-sans">
      <Toaster position="top-right" />

      {/* --- TOP NAV BAR --- */}
      <div className="mx-auto mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/vendors/labvendor/dashboard/manageorders")}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-2xl text-slate-600 transition-all cursor-pointer shadow-sm"
            title="Back to Orders"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{order.bookingId}</h1>

              <span
                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${getStatusBadgeStyle(
                  order.status
                )}`}
              >
                {order.status}
              </span>

              {order.collectionType && (
                <span
                  className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${
                    isHomeCollection
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-sky-50 text-sky-700 border-sky-200"
                  }`}
                >
                  {isHomeCollection ? <Home size={11} /> : <Building2 size={11} />}
                  {order.collectionType}
                </span>
              )}

              {order.bookingType && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  {order.bookingType}
                </span>
              )}

              {isRapidOrder && (
                <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Zap size={11} className="fill-amber-600" /> Rapid
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">
              Booked on {formatDateTime(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {order.reportFile && (
            <button
              type="button"
              onClick={() => openPdfViewer(order.reportFile, `Report PDF — #${order.bookingId}`)}
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Eye size={14} /> View PDF
            </button>
          )}

          {order.status === "Pending" && (
            <>
              <button
                onClick={() => setShowRejectModal(true)}
                className="flex-1 sm:flex-initial px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Reject Inquiry
              </button>
              <button
                onClick={handleAcceptOrder}
                disabled={actionLoading}
                className="flex-1 sm:flex-initial px-5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {actionLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <span>Confirm Order</span>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* --- MAIN GRID --- */}
      <div className="mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ===================================================
            LEFT COLUMN: DRIVER DISPATCH, COLLECTION/STICKERS, REPORT GENERATOR, TESTS, PATIENTS & TIMELINE
        =================================================== */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1A. HOME COLLECTION: PHLEBOTOMIST FLEET DISPATCH */}
          {isHomeCollection && (
            <AddDriver
              order={order}
              orderId={orderId}
              isSampleAlreadyCollected={isSampleAlreadyCollected}
              isCancelledOrRejected={isCancelledOrRejected}
              onRefresh={handleSilentRefresh}
            />
          )}

          {/* 1B. VISIT LAB COLLECTION & VIAL STICKER PRINTING */}
          <CollectionModel
            order={order}
            orderId={orderId}
            isVisitLab={isVisitLab}
            isSampleAlreadyCollected={isSampleAlreadyCollected}
            isCancelledOrRejected={isCancelledOrRejected}
            onRefresh={handleSilentRefresh}
          />

          {/* 1C. LIMS REPORT BUILDER, SMART PDF GENERATION & REPORT COMPLETION */}
          <GenerateReport
            order={order}
            orderId={orderId}
            isSampleAlreadyCollected={isSampleAlreadyCollected}
            isReportReady={isReportReady}
            isCancelledOrRejected={isCancelledOrRejected}
            onRefresh={handleSilentRefresh}
          />

          {/* 2. INCLUDED TESTS & SPECIMEN LINE ITEMS */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <FileText size={16} className="text-[#3d3f96]" /> Included Diagnostic Tests & Bundles
            </h2>

            <div className="divide-y divide-slate-100">
              {order.items?.tests?.map((item, idx) => {
                const testObj =
                  typeof item.testId === "object" && item.testId !== null ? item.testId : null;
                return (
                  <div
                    key={item._id || idx}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          {item.name || item.nameOfTest || testObj?.testName}
                        </p>
                        {testObj?.mainCategory && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            {testObj.mainCategory}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-semibold">
                        <span>
                          Sample Type:{" "}
                          <strong className="text-slate-700">
                            {testObj?.sampleType || "Standard Specimen"}
                          </strong>
                        </span>
                        {testObj?.reportTime && (
                          <span>
                            Report Time:{" "}
                            <strong className="text-slate-700">{testObj.reportTime}</strong>
                          </span>
                        )}
                        {item.Vial && (
                          <span>
                            Vial: <strong className="text-slate-700">{item.Vial}</strong>
                          </span>
                        )}
                        {item.sampleQuantity && (
                          <span>
                            Qty: <strong className="text-slate-700">{item.sampleQuantity}</strong>
                          </span>
                        )}
                      </div>

                      {item.precaution && (
                        <p className="text-[10px] text-amber-700 bg-amber-50 px-2 py-1 rounded-lg inline-block mt-1">
                          Precaution: {item.precaution}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-slate-900 block">₹{item.price}</span>
                      {testObj?.amount > item.price && (
                        <span className="text-[10px] text-slate-400 line-through">
                          ₹{testObj.amount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {order.items?.packages?.map((pkg, idx) => (
                <div key={pkg._id || idx} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{pkg.name}</p>
                    <span className="text-[10px] font-bold text-[#3d3f96]">
                      Health Package Bundle
                    </span>
                  </div>
                  <span className="text-xs font-black text-slate-900">₹{pkg.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. PATIENTS INFORMATION */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Users size={16} className="text-[#3d3f96]" /> Patient Profiles (
              {order.patients?.length || 0})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {order.patients?.map((patient, idx) => {
                const patientReport =
                  patient.medicalReport ||
                  (order.patientReports || []).find(
                    (pr) => pr.patientId === (patient.patientId || patient._id)
                  )?.reportFile;

                return (
                  <div
                    key={patient._id || idx}
                    className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80"
                  >
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#3d3f96] font-black text-xs flex items-center justify-center">
                        {patient.name?.trim()?.charAt(0) || "P"}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {patient.name?.trim()}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-semibold">
                          {patient.age ? `${patient.age} Yrs • ` : ""}
                          {patient.gender} {patient.relation ? `(${patient.relation})` : ""}
                        </p>
                      </div>
                    </div>
                    {patientReport && (
                      <button
                        type="button"
                        onClick={() =>
                          openPdfViewer(
                            patientReport,
                            `${patient.name?.trim() || "Patient"} — Report PDF`
                          )
                        }
                        className="text-[11px] font-bold text-emerald-700 hover:underline inline-flex items-center gap-1 mt-1 cursor-pointer"
                      >
                        <Eye size={12} /> View Uploaded Lab Report
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. SAMPLE TRACKING TIMELINE & REPORTS */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Activity size={16} className="text-[#3d3f96]" /> Order & Sample Timeline
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {timelineSteps.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex items-center gap-3 ${
                    step.time
                      ? "bg-emerald-50/50 border-emerald-200/70"
                      : "bg-slate-50 border-slate-200/60"
                  }`}
                >
                  <CheckCircle2
                    size={16}
                    className={step.time ? "text-emerald-600 shrink-0" : "text-slate-300 shrink-0"}
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">{step.label}</p>
                    <p className="text-[10px] font-semibold text-slate-500">
                      {step.time ? formatDateTime(step.time) : "Pending"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {(order.reportFile || order.labDepositName || order.noShowComments) && (
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                {order.labDepositName && (
                  <p>
                    <strong className="text-slate-800">Deposited By/At:</strong>{" "}
                    {order.labDepositName}
                  </p>
                )}
                {order.noShowComments && (
                  <p className="text-rose-600">
                    <strong>No-Show Notes:</strong> {order.noShowComments}
                  </p>
                )}
                {order.reportFile && (
                  <button
                    type="button"
                    onClick={() =>
                      openPdfViewer(order.reportFile, `Lab Report — #${order.bookingId}`)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3d3f96] hover:underline cursor-pointer"
                  >
                    <FlaskConical size={14} /> View Uploaded Lab Report PDF
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ===================================================
            RIGHT COLUMN: OTP, CUSTOMER, ADDRESS, BILLING & PAYMENT
        =================================================== */}
        <div className="lg:col-span-4 space-y-6">
          {order.tracking?.otp && (
            <div className="bg-indigo-50 border-2 border-dashed border-[#3d3f96]/30 p-5 rounded-3xl text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96] block mb-1">
                {isVisitLab ? "Lab Check-in Verification OTP" : "Specimen Collection Pickup OTP"}
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl font-black text-slate-900 tracking-widest">
                  {order.tracking.otp}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(order.tracking.otp);
                    toast.success("OTP Copied!");
                  }}
                  className="p-1 hover:bg-white rounded-lg text-slate-500 cursor-pointer"
                  title="Copy OTP"
                >
                  <Copy size={16} />
                </button>
              </div>
              <p className="text-[10px] text-slate-500 font-medium mt-1">
                {isVisitLab
                  ? "Optional walk-in verification OTP for patient check-in at your lab."
                  : "Phlebotomist must enter this verification OTP upon sample collection at patient premises."}
              </p>
            </div>
          )}

          {(accountUser.name || accountUser.phone || accountUser.email) && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Booked By (Account)
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center shrink-0">
                  {accountUser.name?.charAt(0) || <User size={16} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {accountUser.name}
                  </p>
                  {accountUser.gender && (
                    <p className="text-[10px] text-slate-400 font-semibold">
                      {accountUser.gender}
                      {accountUser.age ? ` • ${accountUser.age} Yrs` : ""}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-xs space-y-1.5 text-slate-600 pt-2 border-t border-slate-100">
                {accountUser.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-[#3d3f96]" />
                    <span>{accountUser.phone}</span>
                  </div>
                )}
                {accountUser.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-[#3d3f96]" />
                    <span className="truncate">{accountUser.email}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Appointment & Location
              </h3>
              {order.collectionType && (
                <span className="text-[10px] font-bold text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded-md">
                  {order.collectionType}
                </span>
              )}
            </div>

            <div className="text-xs space-y-2 text-slate-700">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-[#3d3f96]" />
                <span>
                  {new Date(order.appointmentDate).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-[#3d3f96]" />
                <span>{order.appointmentTime}</span>
              </div>
              <div className="flex items-start gap-2 pt-2 border-t border-slate-100">
                <MapPin size={14} className="text-[#3d3f96] shrink-0 mt-0.5" />
                <div className="text-slate-600 leading-snug">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">
                    {isVisitLab ? "Patient Address" : "Pickup Address"}
                  </span>
                  <p>
                    {addressParts.join(", ")}
                    {order.address?.pincode ? ` - ${order.address.pincode}` : ""}
                  </p>
                  <span className="text-slate-500 font-semibold block mt-1">
                    Contact: {order.address?.phone || accountUser.phone || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Billing & Payment Breakdown
            </h3>

            <div className="text-xs space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Items Total</span>
                <span className="font-bold text-slate-800">
                  ₹{order.billSummary?.itemTotal ?? 0}
                </span>
              </div>

              {(order.billSummary?.itemDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Item Discount</span>
                  <span>-₹{order.billSummary.itemDiscount}</span>
                </div>
              )}

              {(order.billSummary?.homeVisitCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Home Visit Fee</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.homeVisitCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.distanceCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Distance Charge</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.distanceCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.rapidDeliveryCharge ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span>Express Rapid Fee</span>
                  <span className="font-bold text-slate-800">
                    ₹{order.billSummary.rapidDeliveryCharge}
                  </span>
                </div>
              )}

              {(order.billSummary?.couponDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>
                    Coupon Discount{" "}
                    {order.billSummary?.appliedCoupon ? `(${order.billSummary.appliedCoupon})` : ""}
                  </span>
                  <span>-₹{order.billSummary.couponDiscount}</span>
                </div>
              )}

              {(order.billSummary?.cancellationFeeApplied ?? 0) > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Cancellation Fee</span>
                  <span>₹{order.billSummary.cancellationFeeApplied}</span>
                </div>
              )}

              {(order.billSummary?.noShowFeeApplied ?? 0) > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>No-Show Fee</span>
                  <span>₹{order.billSummary.noShowFeeApplied}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-[#3d3f96]">₹{order.billSummary?.totalAmount ?? 0}</span>
              </div>

              <span className="text-[10px] text-slate-400 font-bold block text-right uppercase">
                {order.paymentMethod} •{" "}
                <strong
                  className={order.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}
                >
                  {order.paymentStatus}
                </strong>
              </span>
            </div>

            {order.paymentDetails?.razorpayPaymentId && (
              <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5 text-slate-700 font-bold mb-1">
                  <CreditCard size={13} className="text-[#3d3f96]" />
                  <span>Transaction Details</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment ID:</span>
                  <span className="font-mono text-slate-700">
                    {order.paymentDetails.razorpayPaymentId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Order ID:</span>
                  <span className="font-mono text-slate-700">
                    {order.paymentDetails.razorpayOrderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Method / Bank:</span>
                  <span className="uppercase font-semibold text-slate-700">
                    {order.paymentDetails.method}
                    {order.paymentDetails.bank ? ` (${order.paymentDetails.bank})` : ""}
                  </span>
                </div>
                {order.paymentDetails.paidAt && (
                  <div className="flex justify-between">
                    <span>Paid At:</span>
                    <span className="text-slate-700">
                      {formatDateTime(order.paymentDetails.paidAt)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================
          MODAL: IN-APP PDF / REPORT VIEWER
      =================================================== */}
      {pdfViewer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
            onClick={() => setPdfViewer(null)}
          />

          <div className="bg-white rounded-[2rem] max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl border border-slate-200 relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText size={18} className="text-[#3d3f96] shrink-0" />
                <h3 className="text-sm font-black text-slate-900 truncate">{pdfViewer.title}</h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pdfViewer.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <ExternalLink size={13} /> Open Tab
                </a>
                <a
                  href={pdfViewer.url}
                  download
                  className="px-3 py-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Download size={13} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPdfViewer(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto flex items-center justify-center p-2">
              {isImageFileUrl(pdfViewer.url) ? (
                <img
                  src={pdfViewer.url}
                  alt={pdfViewer.title}
                  className="max-w-full max-h-full object-contain rounded-xl shadow"
                />
              ) : (
                <iframe
                  src={pdfViewer.url}
                  title={pdfViewer.title}
                  className="w-full h-full rounded-xl bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: REJECT ORDER INQUIRY
      =================================================== */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowRejectModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-sm w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-black text-slate-900 mb-1">Reject Booking Inquiry</h3>
            <p className="text-xs text-slate-500 mb-4">
              Please specify a mandatory reason for cancelling this booking:
            </p>

            <form onSubmit={handleRejectOrder} className="space-y-4">
              <textarea
                required
                rows={3}
                placeholder="e.g. Inadequate specimen collection capacity at this time..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white resize-none"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="py-2.5 bg-slate-100 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="py-2.5 bg-rose-600 hover:bg-rose-700 font-bold rounded-xl text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {actionLoading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <span>Confirm Reject</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}