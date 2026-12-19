"use client";

import React, { useState } from "react";
import { Truck, AlertCircle, Loader2, X } from "lucide-react";
import { toast } from "react-hot-toast";
import LabVendorAPI from "../../../../../../services/LabVendorAPI";

export default function AddDriver({
  order,
  orderId,
  isSampleAlreadyCollected,
  isCancelledOrRejected,
  onRefresh,
}) {
  const [phlebotomists, setPhlebotomists] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [isReassigning, setIsReassigning] = useState(false);
  const [loadingPhlebotomists, setLoadingPhlebotomists] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [inspectedPhlebotomist, setInspectedPhlebotomist] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  // ==========================================
  // FETCH AVAILABLE PHLEBOTOMISTS
  // ==========================================
  const openAssignModal = async (isReassign = false) => {
    setIsReassigning(isReassign);
    setShowAssignModal(true);
    setLoadingPhlebotomists(true);
    try {
      const res = await LabVendorAPI.getAvailablePhlebotomists();
      if (res && res.success) {
        setPhlebotomists(res.data || []);
      } else {
        toast.error("Could not load phlebotomist fleet.");
      }
    } catch (err) {
      toast.error("Error fetching phlebotomists.");
    } finally {
      setLoadingPhlebotomists(false);
    }
  };

  // ==========================================
  // ASSIGN OR REASSIGN DRIVER
  // ==========================================
  const handleAssignDriver = async (phlebotomistId) => {
    setActionLoading(true);
    try {
      let res;
      if (isReassigning) {
        res = await LabVendorAPI.reassignPhlebotomist(orderId, {
          newPhlebotomistId: phlebotomistId,
        });
      } else {
        res = await LabVendorAPI.assignPhlebotomist(orderId, { phlebotomistId });
      }

      if (res && res.success) {
        toast.success(res.message || "Phlebotomist updated successfully!");
        setShowAssignModal(false);
        if (onRefresh) onRefresh();
      } else {
        toast.error(res?.message || "Failed to assign phlebotomist.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Assignment error.");
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // INSPECT PHLEBOTOMIST PROFILE
  // ==========================================
  const inspectDriver = async (phlebotomistId) => {
    setInspectLoading(true);
    try {
      const res = await LabVendorAPI.getPhlebotomistDetails(phlebotomistId);
      if (res && res.success) {
        setInspectedPhlebotomist(res.data);
      } else {
        toast.error("Failed to load driver details.");
      }
    } catch (err) {
      toast.error("Could not load driver profile.");
    } finally {
      setInspectLoading(false);
    }
  };

  return (
    <>
      {/* HOME COLLECTION: PHLEBOTOMIST FLEET DISPATCH CARD */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Truck size={16} className="text-[#3d3f96]" /> Phlebotomist Fleet Dispatch
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Assign a driver for home collection. Sample collection will be marked by the assigned
              driver.
            </p>
          </div>

          {!isSampleAlreadyCollected &&
            !isCancelledOrRejected &&
            (order.phlebotomistId ? (
              <button
                onClick={() => openAssignModal(true)}
                className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-200 rounded-xl text-xs font-extrabold transition-all shrink-0 cursor-pointer"
              >
                Reassign Driver
              </button>
            ) : (
              <button
                onClick={() => openAssignModal(false)}
                className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-extrabold transition-all shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Truck size={14} /> Assign Driver
              </button>
            ))}
        </div>

        {order.phlebotomistId ? (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center">
                <Truck size={18} />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Driver Assigned: {order.phlebotomistId?.name || "Active Field Staff"}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Phone: {order.phlebotomistId?.phone || "N/A"}
                </span>
              </div>
            </div>

            <button
              disabled={inspectLoading}
              onClick={() => inspectDriver(order.phlebotomistId?._id || order.phlebotomistId)}
              className="text-xs font-bold text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {inspectLoading && <Loader2 size={12} className="animate-spin" />}
              View Driver Profile & Route
            </button>
          </div>
        ) : (
          <div className="p-4 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle size={16} className="text-amber-600 shrink-0" />
            <span>
              No phlebotomist assigned yet. Assign a team member so they can collect the sample and
              mark collection from their driver app.
            </span>
          </div>
        )}
      </div>

      {/* ===================================================
          MODAL: PHLEBOTOMIST DISPATCH SELECTOR
      =================================================== */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowAssignModal(false)}
          />

          <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {isReassigning ? "Reassign Phlebotomist" : "Assign Phlebotomist"}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Select an online staff member for sample collection
                </p>
              </div>
              <button
                onClick={() => setShowAssignModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {loadingPhlebotomists ? (
                <div className="py-8 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 size={20} className="animate-spin text-[#3d3f96] mb-1" />
                  <span className="text-xs font-semibold">Checking fleet availability...</span>
                </div>
              ) : phlebotomists.length > 0 ? (
                phlebotomists.map((phlebo) => {
                  const isAvailable = phlebo.status === "Available";
                  return (
                    <div
                      key={phlebo._id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-[#3d3f96] font-bold text-xs flex items-center justify-center">
                          {phlebo.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{phlebo.name}</p>
                          <span className="text-[10px] text-slate-500">Ph: {phlebo.phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                            isAvailable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {phlebo.status}
                        </span>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleAssignDriver(phlebo._id)}
                          className="px-3 py-1 bg-[#3d3f96] hover:bg-[#2d2f75] text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center py-6 text-xs text-slate-400">
                  No registered phlebotomists found online.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          MODAL: INSPECT PHLEBOTOMIST PROFILE & ACTIVE TASK
      =================================================== */}
      {inspectedPhlebotomist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setInspectedPhlebotomist(null)}
          />

          <div className="bg-white rounded-[2rem] max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-black text-slate-900">Phlebotomist Profile & Status</h3>
              <button
                onClick={() => setInspectedPhlebotomist(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-[#3d3f96] font-black text-sm flex items-center justify-center">
                {inspectedPhlebotomist.phlebotomist?.name?.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {inspectedPhlebotomist.phlebotomist?.name}
                </h4>
                <p className="text-xs text-slate-500">
                  Ph: {inspectedPhlebotomist.phlebotomist?.phone}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold mt-0.5">
                  <span>
                    Vehicle: {inspectedPhlebotomist.phlebotomist?.vehicleType || "Bike"} (
                    {inspectedPhlebotomist.phlebotomist?.vehicleNumber || "N/A"})
                  </span>
                  <span>•</span>
                  <span>
                    Status:{" "}
                    <strong className="text-indigo-600">
                      {inspectedPhlebotomist.phlebotomist?.status}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {inspectedPhlebotomist.activeBooking ? (
              <div className="space-y-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                  Active Dispatched Task
                </span>
                <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs text-slate-700 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Booking ID:</span>
                    <span>{inspectedPhlebotomist.activeBooking.bookingId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Patient:</span>
                    <span>{inspectedPhlebotomist.activeBooking.patientDetails?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Destination:</span>
                    <span className="truncate max-w-[200px]">
                      {inspectedPhlebotomist.activeBooking.patientDetails?.address}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-3">
                No other active bookings currently assigned.
              </p>
            )}

            <button
              onClick={() => setInspectedPhlebotomist(null)}
              className="w-full mt-4 py-2.5 bg-slate-100 font-bold rounded-xl text-xs text-slate-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}