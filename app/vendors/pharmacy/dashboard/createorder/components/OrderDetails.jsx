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
    MessageSquare,
    Copy,
    ExternalLink
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import PharmacyVendorAPI from '../../../../../services/PharmacyVendorAPI';
import { getImageUrl } from '../page';

export default function OrderDetails({ orderId, isOpen, onClose, onOrderUpdated }) {
    const [loading, setLoading] = useState(true);
    const [order, setOrder] = useState(null);

    // Driver Assignment / Reassignment Action States
    const [availableDrivers, setAvailableDrivers] = useState([]);
    const [loadingDrivers, setLoadingDrivers] = useState(false);
    const [selectedDriverId, setSelectedDriverId] = useState('');
    const [dispatching, setDispatching] = useState(false);
    const [showDriverPicker, setShowDriverPicker] = useState(false);

    // WhatsApp Payment QR Drawer
    const [showQrModal, setShowQrModal] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    // --- Fetch Single Order Details ---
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
            toast.error(err.response?.data?.message || 'Error loading order breakdown');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && orderId) {
            fetchOrderDetails();
            setShowDriverPicker(false);
            setShowQrModal(false);
            setSelectedDriverId('');
        }
    }, [isOpen, orderId]);

    // --- Load Available Couriers on Demand ---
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

    // --- 1. Manual Assign Driver ---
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
            console.error(err);
            toast.error(err.response?.data?.message || 'Failed to assign driver');
        } finally {
            setDispatching(false);
        }
    };

    // --- 2. Reassign Driver ---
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
            console.error(err);
            toast.error(err.response?.data?.message || 'Cannot reassign driver. Transit may be locked.');
        } finally {
            setDispatching(false);
        }
    };

    if (!isOpen) return null;

    const assignedDriver = order?.assignedDriver;
    const isDriverAssigned = !!assignedDriver && !!assignedDriver.id;
    const canReassign = !['OutForDelivery', 'Delivered', 'Cancelled'].includes(order?.status);

    // Dynamic Payment URL & QR calculation for inspection
    const totalAmount = order?.billSummary?.totalAmount ?? order?.totalAmount ?? 0;
    const paymentLink = order?.paymentLink || (typeof window !== 'undefined' ? `${window.location.origin}/pay/${order?.orderId || order?._id}` : '');
    const qrCodeUrl = order?.paymentQrUrl || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
        paymentLink || `upi://pay?pa=pharmacy@upi&pn=PharmacyStore&am=${totalAmount}&tr=${order?.orderId}&cu=INR`
    )}`;

    const handleManualWhatsAppSend = () => {
        const rawPhone = order?.customer?.phone || '';
        const phone = rawPhone.replace(/\D/g, '').replace(/^91/, '');
        const message = `Hello ${order?.customer?.name || 'Customer'},\n\nPayment request for your Pharmacy Order (${order?.orderId}):\n*Amount: ₹${totalAmount}*\n\nPay securely here:\n${paymentLink}\n\nThank you!`;
        window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`, '_blank');
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(paymentLink);
        setCopiedLink(true);
        toast.success('Payment link copied');
        setTimeout(() => setCopiedLink(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden my-auto relative">

                {/* --- HEADER --- */}
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100">
                            <Package size={20} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight font-mono">
                                    {order?.orderId || 'Order Audit'}
                                </h2>
                                {order?.deliveryOTP && (
                                    <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-lg">
                                        OTP: {order.deliveryOTP}
                                    </span>
                                )}
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">
                                {order?.timestamps?.formattedDate || order?.createdAt || 'Pharmacy Direct Booking'}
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

                {/* --- BODY --- */}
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
                            {/* TOP SUMMARY CARDS */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                                        Booking Status
                                    </span>
                                    <div className="font-black text-slate-800 text-sm">{order.status || 'Placed'}</div>
                                    <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                                        Transit: {order.deliveryStatus || 'Pending'}
                                    </div>
                                </div>

                                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                                        Payment & Mode
                                    </span>
                                    <div className="font-black text-slate-800 text-sm flex items-center justify-between">
                                        <span>{order.paymentInfo?.method || order.paymentMethod || 'COD'}</span>
                                        {(order.paymentInfo?.method === 'Online' || order.paymentMethod === 'Online') && (
                                            <button
                                                onClick={() => setShowQrModal(true)}
                                                title="View WhatsApp Payment QR"
                                                className="text-[#3d3f96] hover:text-[#2d2f75] p-1 bg-indigo-50 rounded-lg cursor-pointer transition-all"
                                            >
                                                <QrCode size={14} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="text-[10px] font-bold mt-0.5 flex items-center gap-1.5">
                                        <span className={order.paymentInfo?.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}>
                                            ● {order.paymentInfo?.status || 'Pending'}
                                        </span>
                                        {(order.paymentInfo?.method === 'Online' || order.paymentMethod === 'Online') && (
                                            <span className="text-slate-400 font-medium">(WhatsApp QR)</span>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                                        Final Invoice Amount
                                    </span>
                                    <div className="font-black text-slate-900 text-base font-mono">
                                        ₹{totalAmount}
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                        {order.items?.length || 1} Items Sold
                                    </div>
                                </div>
                            </div>

                            {/* CUSTOMER & DROP LOCATION */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
                                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
                                        <User size={12} className="text-[#3d3f96]" /> Patient / Customer
                                    </span>
                                    <div className="font-bold text-slate-900 text-sm">{order.customer?.name || 'Walk-in Customer'}</div>
                                    <div className="text-slate-600 font-mono text-[11px] flex items-center gap-1">
                                        <Phone size={11} className="text-slate-400" /> {order.customer?.phone || '--'}
                                    </div>
                                    {order.customer?.email && (
                                        <div className="text-slate-500 text-[11px]">{order.customer?.email}</div>
                                    )}
                                </div>

                                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
                                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
                                        <MapPin size={12} className="text-[#3d3f96]" /> Drop Address
                                    </span>
                                    {order.deliveryAddress ? (
                                        <>
                                            <div className="font-bold text-slate-800">
                                                {order.deliveryAddress.houseNo || '--'}
                                            </div>
                                            <div className="text-slate-500 text-[11px]">
                                                {order.deliveryAddress.city}, PIN: {order.deliveryAddress.pincode}
                                            </div>
                                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                                                {order.deliveryAddress.addressType || 'Home'}
                                            </span>
                                        </>
                                    ) : (
                                        <div className="text-slate-400 text-xs italic">In-Store Self Pickup</div>
                                    )}
                                </div>
                            </div>

                            {/* COURIER DISPATCH CARD */}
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
                                            Reassign Partner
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
                                    <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <AlertCircle size={16} className="text-amber-600 shrink-0" />
                                            <span className="text-xs font-bold text-amber-900">
                                                No delivery partner currently assigned to this order.
                                            </span>
                                        </div>
                                        <button
                                            onClick={handleOpenDriverAllocation}
                                            className="px-3.5 py-1.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold active:scale-95 transition-all shadow-sm cursor-pointer shrink-0"
                                        >
                                            Assign Courier
                                        </button>
                                    </div>
                                )}

                                {/* Inline Assignment / Reassignment Box */}
                                {showDriverPicker && (
                                    <div className="mt-3 p-3.5 bg-white border border-indigo-100 rounded-xl shadow-sm space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-slate-700">
                                                Select Available Courier:
                                            </span>
                                            <button
                                                onClick={() => setShowDriverPicker(false)}
                                                className="text-slate-400 hover:text-slate-600"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>

                                        {loadingDrivers ? (
                                            <div className="py-4 text-center text-slate-400">
                                                <Loader2 size={16} className="animate-spin mx-auto mb-1" />
                                                <span className="text-[10px] font-bold">Querying available drivers...</span>
                                            </div>
                                        ) : availableDrivers.length === 0 ? (
                                            <div className="text-xs text-slate-500 py-2">
                                                No delivery partners are currently in <strong>Available</strong> status.
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <select
                                                    value={selectedDriverId}
                                                    onChange={(e) => setSelectedDriverId(e.target.value)}
                                                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] outline-none"
                                                >
                                                    <option value="">-- Choose Partner --</option>
                                                    {availableDrivers.map((d) => (
                                                        <option key={d._id} value={d._id}>
                                                            {d.name} ({d.vehicleType || 'Vehicle'} - {d.vehicleNumber})
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    onClick={isDriverAssigned ? handleReassignDriver : handleAssignDriver}
                                                    disabled={dispatching || !selectedDriverId}
                                                    className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] disabled:opacity-40 text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1 shrink-0"
                                                >
                                                    {dispatching ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
                                                    <span>Confirm</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* MEDICINE LINE ITEMS AUDIT */}
                            <div className="space-y-2">
                                <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                                    Prescription & OTC Line Items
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

                            {/* TAX & GST BREAKDOWN */}
                            <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2">
                                <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                                    Bill Summary & Tax Breakdown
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
                                        <span>Final Invoiced Total:</span>
                                        <span className="font-mono text-base text-[#3d3f96]">
                                            ₹{totalAmount}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* --- FOOTER --- */}
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                    {(order?.paymentInfo?.method === 'Online' || order?.paymentMethod === 'Online') && (
                        <button
                            onClick={() => setShowQrModal(true)}
                            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                        >
                            <QrCode size={14} className="text-emerald-600" />
                            <span>WhatsApp Payment QR</span>
                        </button>
                    )}

                    <button
                        onClick={onClose}
                        className="ml-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all active:scale-95 cursor-pointer shadow-sm"
                    >
                        Close Audit
                    </button>
                </div>

                {/* --- POPUP: AUDIT PAYMENT QR & WHATSAPP SENDER --- */}
                {showQrModal && (
                    <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
                        <button
                            onClick={() => setShowQrModal(false)}
                            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-xl"
                        >
                            <X size={18} />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center mb-3">
                            <QrCode size={24} />
                        </div>

                        <h3 className="text-base font-black text-slate-900">
                            Payment Gateway QR Code
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Customer: <strong className="text-slate-800">{order?.customer?.name}</strong> (+91 {order?.customer?.phone})
                        </p>

                        <div className="mt-4 p-4 bg-white border border-slate-200 rounded-3xl shadow-md flex flex-col items-center">
                            <div className="w-44 h-44 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 overflow-hidden">
                                <img
                                    src={qrCodeUrl}
                                    alt="Order QR Code"
                                    className="w-full h-full object-contain p-2"
                                />
                            </div>
                            <div className="mt-2 font-mono font-black text-slate-900 text-sm">
                                ₹{totalAmount}
                            </div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase">
                                Payable via UPI / Cards / NetBanking
                            </span>
                        </div>

                        <div className="flex items-center gap-2 mt-5">
                            <button
                                type="button"
                                onClick={handleManualWhatsAppSend}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-100 flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                            >
                                <MessageSquare size={14} />
                                <span>Resend to WhatsApp</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleCopyLink}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                            >
                                <Copy size={14} />
                                <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}