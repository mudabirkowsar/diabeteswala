"use client";

import React, { useState, useEffect } from 'react';
import {
  X,
  Package,
  Bike,
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  AlertCircle,
  Loader2,
  ShieldCheck,
  QrCode,
  RefreshCw,
  Copy
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import PharmacyVendorAPI from '../../../../../services/PharmacyVendorAPI';
import { getImageUrl } from '../page';

export default function OrderDetails({ orderId, isOpen, onClose, onOrderUpdated }) {
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);

  // Driver Assignment / Reassignment
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [dispatching, setDispatching] = useState(false);
  const [showDriverPicker, setShowDriverPicker] = useState(false);

  // Manual QR Check
  const [checkingPayment, setCheckingPayment] = useState(false);

  const fetchOrderDetails = async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await PharmacyVendorAPI.getPharmacyCreatedOrderDetails(orderId);
      if (res && res.success) {
        setOrder(res.data);
      } else {
        toast.error(res?.message || 'Failed to load order dossier');
      }
    } catch (err) {
      console.error('Order details error:', err);
      toast.error(err.response?.data?.message || 'Error loading order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderDetails();
      setShowDriverPicker(false);
      setSelectedDriverId('');
    }
  }, [isOpen, orderId]);

  // Load available couriers
  const handleOpenDriverAllocation = async () => {
    setShowDriverPicker(true);
    setLoadingDrivers(true);
    try {
      const res = await PharmacyVendorAPI.getAvailableDrivers();
      if (res && res.success) {
        setAvailableDrivers(res.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to query available couriers');
    } finally {
      setLoadingDrivers(false);
    }
  };

  // Manual Check Payment Status
  const handleCheckPaymentStatus = async () => {
    if (!order) return;
    setCheckingPayment(true);
    try {
      const res = await PharmacyVendorAPI.checkPharmacyQRPaymentStatus(order.orderId || order._id);
      if (res && res.success) {
        if (res.isPaid) {
          toast.success(res.message || 'Payment verified! Order Placed.');
          fetchOrderDetails();
          onOrderUpdated?.();
        } else {
          toast(res.message || 'Customer has not completed payment yet.', { icon: '⏳' });
        }
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to check status');
    } finally {
      setCheckingPayment(false);
    }
  };

  const handleAssignDriver = async () => {
    if (!selectedDriverId) {
      toast.error('Select an available driver');
      return;
    }
    setDispatching(true);
    try {
      const res = await PharmacyVendorAPI.assignDriverManual({
        orderId: order._id || order.orderId,
        driverId: selectedDriverId,
      });
      if (res && res.success) {
        toast.success(res.message || 'Driver assigned successfully!');
        setShowDriverPicker(false);
        fetchOrderDetails();
        onOrderUpdated?.();
      } else {
        toast.error(res?.message || 'Assignment failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign driver');
    } finally {
      setDispatching(false);
    }
  };

  const handleReassignDriver = async () => {
    if (!selectedDriverId) {
      toast.error('Select a replacement driver');
      return;
    }
    setDispatching(true);
    try {
      const res = await PharmacyVendorAPI.reassignDriverManual({
        orderId: order._id || order.orderId,
        newDriverId: selectedDriverId,
      });
      if (res && res.success) {
        toast.success(res.message || 'Driver reassigned successfully!');
        setShowDriverPicker(false);
        fetchOrderDetails();
        onOrderUpdated?.();
      } else {
        toast.error(res?.message || 'Reassignment failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot reassign. Order may already be in transit.');
    } finally {
      setDispatching(false);
    }
  };

  if (!isOpen) return null;

  const assignedDriver = order?.assignedDriver;
  const isDriverAssigned = !!assignedDriver && !!assignedDriver.id;
  const canReassign = !['OutForDelivery', 'Delivered', 'Cancelled'].includes(order?.status);
  const isOnlinePending = order?.paymentMethod === 'Online' && (order?.paymentStatus === 'Pending' || order?.status === 'Pending');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100">
              <Package size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight font-mono">
                  {order?.orderId || 'Order Dossier'}
                </h2>
                {order?.deliveryOTP && (
                  <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-lg">
                    OTP: {order.deliveryOTP}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {order?.timestamps?.formattedDate || order?.createdAt || 'Store Direct Booking'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {loading ? (
            <div className="py-24 text-center text-slate-400">
              <Loader2 className="animate-spin text-[#3d3f96] mx-auto mb-2" size={30} />
              <p className="font-bold uppercase tracking-wider text-[11px]">Loading Order Dossier...</p>
            </div>
          ) : !order ? (
            <div className="py-16 text-center text-slate-400">Order not found.</div>
          ) : (
            <>
              {/* STATUS SUMMARY */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Order Status
                  </span>
                  <div className="font-black text-slate-800 text-sm">{order.status || 'Placed'}</div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    Delivery: {order.deliveryStatus || 'PendingAssignment'}
                  </div>
                </div>

                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Payment Method
                  </span>
                  <div className="font-black text-slate-800 text-sm flex items-center justify-between">
                    <span>{order.paymentMethod || order.paymentInfo?.method || 'Online'}</span>
                    {isOnlinePending && (
                      <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                        Pending
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    Settlement: {order.paymentStatus || order.paymentInfo?.status || 'Pending'}
                  </div>
                </div>

                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Invoice Amount
                  </span>
                  <div className="font-black text-slate-900 text-base font-mono">
                    ₹{order.billSummary?.totalAmount ?? order.totalAmount ?? 0}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {order.items?.length || 1} Items Sold
                  </div>
                </div>
              </div>

              {/* ONLINE PAYMENT RECONCILIATION NOTICE */}
              {isOnlinePending && (
                <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <QrCode size={18} className="text-amber-700 shrink-0" />
                    <div>
                      <div className="font-black text-amber-900 text-xs">Awaiting Customer UPI Scan & Pay</div>
                      <div className="text-[11px] text-amber-800">
                        Stock will be reserved and confirmed once Razorpay receives the transaction.
                      </div>
                    </div>
                  </div>
                  <button
                    disabled={checkingPayment}
                    onClick={handleCheckPaymentStatus}
                    className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RefreshCw size={12} className={checkingPayment ? 'animate-spin' : ''} />
                    <span>Check Status</span>
                  </button>
                </div>
              )}

              {/* CUSTOMER & DROP LOCATION */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <User size={12} className="text-[#3d3f96]" /> Patient / Customer
                  </span>
                  <div className="font-bold text-slate-900 text-sm">{order.customer?.name || order.customerName || 'Walk-in'}</div>
                  <div className="text-slate-600 font-mono text-[11px] flex items-center gap-1">
                    <Phone size={11} className="text-slate-400" /> {order.customer?.phone || order.customerPhone || '--'}
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <MapPin size={12} className="text-[#3d3f96]" /> Drop Address
                  </span>
                  {order.deliveryAddress || order.address ? (
                    <>
                      <div className="font-bold text-slate-800">
                        {order.deliveryAddress?.houseNo || order.address?.houseNo}
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        {order.deliveryAddress?.city || order.address?.city}, PIN: {order.deliveryAddress?.pincode || order.address?.pincode}
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-400 text-xs italic">Store Counter / Self Pickup</div>
                  )}
                </div>
              </div>

              {/* DRIVER ALLOCATION */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                    <Bike size={14} className="text-[#3d3f96]" /> Delivery Driver Allocation
                  </span>
                  {isDriverAssigned && canReassign && (
                    <button
                      onClick={handleOpenDriverAllocation}
                      className="text-[11px] font-bold text-[#3d3f96] hover:underline cursor-pointer"
                    >
                      Reassign Driver
                    </button>
                  )}
                </div>

                {isDriverAssigned ? (
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {assignedDriver.profilePic ? (
                          <img
                            src={getImageUrl(assignedDriver.profilePic)}
                            alt={assignedDriver.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Bike size={20} className="text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-black text-slate-900">{assignedDriver.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {assignedDriver.phone} • {assignedDriver.vehicleType || 'Bike'} ({assignedDriver.vehicleNumber || 'No plate'})
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {assignedDriver.status || 'Busy'}
                    </span>
                  </div>
                ) : (
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900">
                      No delivery partner assigned yet.
                    </span>
                    <button
                      onClick={handleOpenDriverAllocation}
                      className="px-3 py-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer"
                    >
                      Assign Courier
                    </button>
                  </div>
                )}

                {showDriverPicker && (
                  <div className="mt-3 p-3 bg-white border border-indigo-100 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>Select Available Driver:</span>
                      <button onClick={() => setShowDriverPicker(false)} className="text-slate-400">
                        <X size={14} />
                      </button>
                    </div>
                    {loadingDrivers ? (
                      <Loader2 size={16} className="animate-spin text-[#3d3f96] mx-auto py-2" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedDriverId}
                          onChange={(e) => setSelectedDriverId(e.target.value)}
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
                        >
                          <option value="">-- Choose Courier --</option>
                          {availableDrivers.map(d => (
                            <option key={d._id} value={d._id}>
                              {d.name} ({d.vehicleType || 'Bike'} - {d.vehicleNumber})
                            </option>
                          ))}
                        </select>
                        <button
                          disabled={dispatching || !selectedDriverId}
                          onClick={isDriverAssigned ? handleReassignDriver : handleAssignDriver}
                          className="px-4 py-2 bg-[#3d3f96] text-white font-bold text-xs rounded-xl active:scale-95 cursor-pointer"
                        >
                          {dispatching ? 'Saving...' : 'Confirm'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* LINE ITEMS */}
              <div className="space-y-2">
                <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                  Medicine Line Items
                </span>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-400">
                        <th className="py-2.5 px-3">Item Details</th>
                        <th className="py-2.5 px-3 text-center">Qty</th>
                        <th className="py-2.5 px-3 text-right">Price</th>
                        <th className="py-2.5 px-3 text-right">Taxable</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {(order.items || []).map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-800">{item.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              HSN: {item.hsn_number || '30049099'}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold font-mono">
                            {item.quantity}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                            ₹{item.price}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-500">
                            ₹{item.taxableAmount || (item.price * item.quantity).toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
                            ₹{(item.lineTotal || item.price * item.quantity).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* BILL SUMMARY */}
              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2">
                <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Financial Breakdown
                </div>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Items Subtotal:</span>
                    <span className="font-mono font-bold text-slate-800">
                      ₹{order.billSummary?.itemTotal || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Logistics / Delivery Fee:</span>
                    <span className="font-mono font-bold text-slate-800">
                      ₹{order.billSummary?.deliveryCharge ?? 0}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-black text-slate-900">
                    <span>Final Invoice Amount:</span>
                    <span className="font-mono text-base text-[#3d3f96]">
                      ₹{order.billSummary?.totalAmount ?? order.totalAmount ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            Close Audit
          </button>
        </div>

      </div>
    </div>
  );
}