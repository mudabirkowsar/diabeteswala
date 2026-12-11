"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  Bike,
  Package,
  MapPin,
  CreditCard,
  User,
  Phone,
  Mail,
  Loader2,
  CheckCircle,
  QrCode,
  Send,
  MessageSquare,
  Copy,
  ExternalLink,
  CheckCheck
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import PharmacyVendorAPI from '../../../../../services/PharmacyVendorAPI';

export default function CreateOrder({ isOpen, onClose, onSuccess }) {
  // --- Data Dependencies ---
  const [inventoryList, setInventoryList] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [fetchingData, setFetchingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // --- Form States ---
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [collectionType, setCollectionType] = useState('Home Delivery'); // 'Home Delivery' | 'Self Pickup'
  
  // Delivery Address Fields
  const [houseNo, setHouseNo] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressType, setAddressType] = useState('Home');

  // Order Logistics & Notes
  const [deliveryCharge, setDeliveryCharge] = useState(40);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'Online'
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [anyInstruction, setAnyInstruction] = useState('');

  // Items / Medicines Cart
  const [items, setItems] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState('');

  // --- Online Payment QR Confirmation Modal State ---
  const [paymentSuccessModal, setPaymentSuccessModal] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // --- Load Initial Inventory and Available Couriers ---
  useEffect(() => {
    if (!isOpen) return;

    const loadFormData = async () => {
      setFetchingData(true);
      try {
        const [invRes, driversRes] = await Promise.all([
          PharmacyVendorAPI.getStoreMedicineInventory(),
          PharmacyVendorAPI.getAvailableDrivers(),
        ]);

        if (invRes && invRes.success) {
          setInventoryList((invRes.data || []).filter(item => item.stock_quantity > 0));
        }

        if (driversRes && driversRes.success) {
          setAvailableDrivers(driversRes.data || []);
        }
      } catch (err) {
        console.error('Error loading inventory/drivers:', err);
        toast.error('Failed to load store stock or couriers');
      } finally {
        setFetchingData(false);
      }
    };

    loadFormData();
    resetForm();
  }, [isOpen]);

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCollectionType('Home Delivery');
    setHouseNo('');
    setCity('');
    setPincode('');
    setAddressType('Home');
    setDeliveryCharge(40);
    setPaymentMethod('COD');
    setSelectedDriverId('');
    setAnyInstruction('');
    setItems([]);
    setSelectedBatchId('');
    setPaymentSuccessModal(null);
    setCopiedLink(false);
  };

  // --- Add Medicine from Stock ---
  const handleAddMedicine = () => {
    if (!selectedBatchId) {
      toast.error('Select a medicine from the store inventory');
      return;
    }

    const inventoryItem = inventoryList.find(b => b._id === selectedBatchId);
    if (!inventoryItem) return;

    if (items.some(i => i.inventoryId === inventoryItem._id)) {
      toast.error('Item already added to order. Update quantity instead.');
      return;
    }

    const newItem = {
      inventoryId: inventoryItem._id,
      medicineId: inventoryItem.medicineId?._id || '',
      name: inventoryItem.medicineId?.name || 'Unknown Drug',
      price: Number(inventoryItem.vendor_price || inventoryItem.mrp || 0),
      mrp: Number(inventoryItem.mrp || 0),
      hsn_number: inventoryItem.hsn_number || '30049099',
      batch_number: inventoryItem.batch_number,
      maxStock: inventoryItem.stock_quantity,
      quantity: 1,
    };

    setItems(prev => [...prev, newItem]);
    setSelectedBatchId('');
  };

  // --- Quantity Adjustment ---
  const handleQuantityChange = (index, newQty) => {
    const qty = parseInt(newQty, 10);
    if (isNaN(qty) || qty < 1) return;

    setItems(prev => {
      const copy = [...prev];
      if (qty > copy[index].maxStock) {
        toast.error(`Only ${copy[index].maxStock} units physically available`);
        copy[index].quantity = copy[index].maxStock;
      } else {
        copy[index].quantity = qty;
      }
      return copy;
    });
  };

  // --- Price Adjustment ---
  const handlePriceChange = (index, newPrice) => {
    const price = parseFloat(newPrice);
    if (isNaN(price) || price < 0) return;
    setItems(prev => {
      const copy = [...prev];
      copy[index].price = price;
      return copy;
    });
  };

  // --- Remove Item ---
  const handleRemoveItem = (index) => {
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  // --- Live Calculations ---
  const calculatedSummary = useMemo(() => {
    const itemTotal = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const delCharge = collectionType === 'Home Delivery' ? Number(deliveryCharge || 0) : 0;
    const grandTotal = itemTotal + delCharge;
    return { itemTotal, delCharge, grandTotal };
  }, [items, deliveryCharge, collectionType]);

  // --- Submit Order ---
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim()) {
      toast.error('Customer name is required');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      toast.error('Enter a valid 10-digit customer phone number');
      return;
    }
    if (items.length === 0) {
      toast.error('Add at least 1 medicine to complete booking');
      return;
    }

    if (collectionType === 'Home Delivery') {
      if (!houseNo.trim() || !city.trim() || !pincode.trim()) {
        toast.error('Please enter the drop location (House No, City, Pincode)');
        return;
      }
    }

    const payload = {
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerEmail: customerEmail.trim() || undefined,
      collectionType,
      deliveryCharge: collectionType === 'Home Delivery' ? Number(deliveryCharge || 0) : 0,
      paymentMethod,
      sendWhatsAppPaymentQr: paymentMethod === 'Online', // Signal backend to trigger automated WhatsApp gateway QR
      driverId: selectedDriverId || undefined,
      anyInstruction: anyInstruction.trim() || undefined,
      address: collectionType === 'Home Delivery' ? {
        houseNo: houseNo.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        addressType,
      } : undefined,
      medicines: items.map(item => ({
        inventoryId: item.inventoryId,
        medicineId: item.medicineId || undefined,
        name: item.name,
        price: Number(item.price),
        mrp: Number(item.mrp),
        quantity: Number(item.quantity),
        hsn_number: item.hsn_number,
      })),
    };

    setSubmitting(true);
    try {
      const res = await PharmacyVendorAPI.createDirectPharmacyOrder(payload);
      if (res && res.success) {
        toast.success(res.message || 'Direct order created successfully!');

        // If payment method is Online, construct WhatsApp QR Dialog
        if (paymentMethod === 'Online') {
          const finalAmount = res.data?.billSummary?.totalAmount || calculatedSummary.grandTotal;
          const trackingOrderId = res.data?.orderId || res.data?._id;
          
          // Payment URL provided by backend or fallback link
          const paymentUrl = res.data?.paymentLink || res.data?.paymentUrl || `${window.location.origin}/pay/${trackingOrderId}`;
          
          // Gateway QR Code URL (from backend or generated via dynamic QR code service)
          const qrCodeUrl = res.data?.paymentQrUrl || res.data?.qrCode || 
            `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(
              res.data?.paymentLink || `upi://pay?pa=pharmacy@upi&pn=PharmacyStore&am=${finalAmount}&tr=${trackingOrderId}&cu=INR`
            )}`;

          setPaymentSuccessModal({
            orderId: trackingOrderId,
            amount: finalAmount,
            phone: cleanPhone,
            customerName: customerName.trim(),
            paymentUrl,
            qrCodeUrl,
          });

          onSuccess?.();
        } else {
          onSuccess?.();
          onClose();
        }
      } else {
        toast.error(res?.message || 'Failed to create direct order');
      }
    } catch (err) {
      console.error('Order creation error:', err);
      toast.error(err.response?.data?.message || 'Error occurred while creating direct order');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper: Open WhatsApp Directly
  const handleOpenWhatsAppManual = () => {
    if (!paymentSuccessModal) return;
    const phone = paymentSuccessModal.phone.replace(/^91/, '');
    const message = `Hello ${paymentSuccessModal.customerName},\n\nYour order (${paymentSuccessModal.orderId}) has been registered with our Pharmacy Store.\n\n*Amount Due: ₹${paymentSuccessModal.amount}*\n\nPlease complete your payment securely using this link:\n${paymentSuccessModal.paymentUrl}\n\nOr scan the QR code sent to your chat. Thank you!`;
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCopyLink = () => {
    if (!paymentSuccessModal?.paymentUrl) return;
    navigator.clipboard.writeText(paymentSuccessModal.paymentUrl);
    setCopiedLink(true);
    toast.success('Payment link copied to clipboard');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden my-auto relative">
        
        {/* --- MODAL HEADER --- */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100">
              <Package size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Create Direct Pharmacy Order</h2>
              <p className="text-xs text-slate-500 font-medium">Counter, phone booking & automated WhatsApp dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* --- MODAL BODY --- */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {fetchingData ? (
            <div className="py-24 text-center text-slate-400">
              <Loader2 className="animate-spin text-[#3d3f96] mx-auto mb-2" size={30} />
              <p className="font-bold uppercase tracking-wider text-[11px]">Loading Store Inventory & Couriers...</p>
            </div>
          ) : (
            <form id="direct-order-form" onSubmit={handleSubmitOrder} className="space-y-6">

              {/* 1. CUSTOMER INFORMATION */}
              <div className="space-y-3">
                <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                  <User size={13} className="text-[#3d3f96]" /> Customer Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Suresh Raina"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] focus:bg-white outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      WhatsApp Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9812345678"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] focus:bg-white outline-none transition-all font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="optional@gmail.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* 2. COLLECTION MODE & DROP LOCATION */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#3d3f96]" /> Fulfillment Mode
                  </span>
                  <div className="flex items-center gap-2">
                    {['Home Delivery', 'Self Pickup'].map((mode) => (
                      <button
                        type="button"
                        key={mode}
                        onClick={() => setCollectionType(mode)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                          collectionType === mode
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {collectionType === 'Home Delivery' && (
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          House / Flat / Street <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Plot 12, Phase 3B2"
                          value={houseNo}
                          onChange={(e) => setHouseNo(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          City <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Mohali"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Pincode <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="160055"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. MEDICINE SELECTION & DEDUCTION TABLE */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                    <Package size={13} className="text-[#3d3f96]" /> Medicines from Store Stock
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {inventoryList.length} Active Batches In Stock
                  </span>
                </div>

                {/* Stock Picker */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                    className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#3d3f96] focus:bg-white"
                  >
                    <option value="">-- Choose Medicine from Live Store Stock --</option>
                    {inventoryList.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.medicineId?.name || 'Item'} (Batch: {item.batch_number}) — Stock: {item.stock_quantity} — MRP: ₹{item.mrp} — Price: ₹{item.vendor_price}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAddMedicine}
                    className="px-4 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold rounded-xl active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus size={14} /> Add Item
                  </button>
                </div>

                {/* Selected Medicines Table */}
                {items.length > 0 ? (
                  <div className="border border-slate-200 rounded-2xl overflow-hidden mt-3">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-400">
                          <th className="py-2.5 px-3">Medicine</th>
                          <th className="py-2.5 px-3 w-28">Batch & HSN</th>
                          <th className="py-2.5 px-3 w-24">Unit Price (₹)</th>
                          <th className="py-2.5 px-3 w-24">Qty</th>
                          <th className="py-2.5 px-3 w-24 text-right">Subtotal</th>
                          <th className="py-2.5 px-2 w-10 text-center"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {items.map((item, idx) => (
                          <tr key={item.inventoryId} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-800">{item.name}</div>
                              <div className="text-[10px] text-slate-400">MRP: ₹{item.mrp}</div>
                            </td>
                            <td className="py-2.5 px-3 text-[11px] font-mono text-slate-500">
                              <div>{item.batch_number || '--'}</div>
                              <div className="text-[10px] text-slate-400">HSN: {item.hsn_number}</div>
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.price}
                                onChange={(e) => handlePriceChange(idx, e.target.value)}
                                className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono focus:border-[#3d3f96] outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                min="1"
                                max={item.maxStock}
                                value={item.quantity}
                                onChange={(e) => handleQuantityChange(idx, e.target.value)}
                                className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono focus:border-[#3d3f96] outline-none"
                              />
                              <span className="text-[9px] text-slate-400 block mt-0.5">Max {item.maxStock}</span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-black text-slate-900 font-mono">
                              ₹{(Number(item.price) * Number(item.quantity)).toFixed(2)}
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl p-6 text-center text-slate-400 text-xs">
                    No medicines selected yet. Choose an inventory batch above.
                  </div>
                )}
              </div>

              {/* 4. PAYMENT METHOD & WHATSAPP LOGIC */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {/* Payment Option */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Payment Collection Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        paymentMethod === 'COD'
                          ? 'border-[#3d3f96] bg-indigo-50/40 text-slate-900 ring-2 ring-[#3d3f96]/20'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-black text-xs">Cash on Delivery</div>
                      <div className="text-[10px] text-slate-400 mt-1">Collect cash at doorstep</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Online')}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        paymentMethod === 'Online'
                          ? 'border-[#3d3f96] bg-indigo-50/40 text-slate-900 ring-2 ring-[#3d3f96]/20'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-xs">Online / UPI QR</span>
                        <QrCode size={14} className="text-[#3d3f96]" />
                      </div>
                      <div className="text-[10px] text-emerald-600 font-bold mt-1">
                        Dispatches to WhatsApp
                      </div>
                    </button>
                  </div>
                </div>

                {/* Delivery Charge & Optional Driver */}
                <div className="grid grid-cols-2 gap-2">
                  {collectionType === 'Home Delivery' ? (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Delivery Charge (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={deliveryCharge}
                        onChange={(e) => setDeliveryCharge(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono focus:border-[#3d3f96] outline-none"
                      />
                    </div>
                  ) : null}

                  <div className={collectionType === 'Home Delivery' ? '' : 'col-span-2'}>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Assigned Driver (Optional)
                    </label>
                    <select
                      value={selectedDriverId}
                      onChange={(e) => setSelectedDriverId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] focus:bg-white outline-none"
                    >
                      <option value="">-- Dispatch Later --</option>
                      {availableDrivers.map((driver) => (
                        <option key={driver._id} value={driver._id}>
                          {driver.name} ({driver.vehicleType || 'Bike'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* LIVE WHATSAPP PAYMENT CALLOUT (IF ONLINE SELECTED) */}
              {paymentMethod === 'Online' && (
                <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex items-start gap-3 animate-in fade-in duration-150">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-200">
                    <MessageSquare size={16} />
                  </div>
                  <div className="text-xs">
                    <div className="font-black text-emerald-950 flex items-center gap-1.5">
                      <span>Automated WhatsApp Payment QR Gateway</span>
                      <span className="px-1.5 py-0.2 text-[9px] font-bold bg-emerald-200 text-emerald-900 rounded-md uppercase">
                        Active
                      </span>
                    </div>
                    <p className="text-emerald-800 text-[11px] mt-0.5">
                      Upon confirmation, a dynamic UPI/Gateway payment QR code and instant checkout link will be sent to WhatsApp number{' '}
                      <strong className="font-mono font-bold text-emerald-950">
                        {customerPhone ? `+91 ${customerPhone}` : '[Customer Phone Required]'}
                      </strong>
                      . The customer can scan or tap the link to pay immediately.
                    </p>
                  </div>
                </div>
              )}

              {/* 5. DISPATCH INSTRUCTIONS */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Packaging / Special Dispatch Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Call before delivery, handle cold storage medicine with gel pack..."
                  value={anyInstruction}
                  onChange={(e) => setAnyInstruction(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:border-[#3d3f96] focus:bg-white outline-none transition-all resize-none"
                />
              </div>

            </form>
          )}
        </div>

        {/* --- MODAL FOOTER & TOTALS --- */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/90 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Items Subtotal</span>
              <span className="font-bold text-slate-800">₹{calculatedSummary.itemTotal.toFixed(2)}</span>
            </div>
            {collectionType === 'Home Delivery' && (
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Logistics Fee</span>
                <span className="font-bold text-slate-800">₹{calculatedSummary.delCharge.toFixed(2)}</span>
              </div>
            )}
            <div className="border-l border-slate-200 pl-4">
              <span className="text-[10px] uppercase font-black text-indigo-600 block">Grand Total</span>
              <span className="font-black text-slate-900 text-base font-mono">
                ₹{calculatedSummary.grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 text-xs transition-all active:scale-95 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="direct-order-form"
              disabled={submitting || fetchingData || items.length === 0}
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : paymentMethod === 'Online' ? (
                <>
                  <Send size={14} />
                  <span>Send WhatsApp QR & Dispatch</span>
                </>
              ) : (
                <>
                  <CheckCircle size={14} />
                  <span>Confirm & Dispatch</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* --- POST-ORDER WHATSAPP QR OVERLAY POPUP --- */}
        {paymentSuccessModal && (
          <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-4 shadow-md shadow-emerald-100">
              <CheckCheck size={32} />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Payment Gateway QR Dispatched!
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              The invoice QR code and payment link have been dispatched to WhatsApp number{' '}
              <strong className="text-slate-800 font-mono">+91 {paymentSuccessModal.phone}</strong>
            </p>

            {/* Dynamic QR Code Box for On-Screen Display */}
            <div className="mt-5 p-4 bg-white border-2 border-dashed border-indigo-200 rounded-3xl shadow-lg shadow-indigo-50 flex flex-col items-center">
              <div className="w-48 h-48 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  src={paymentSuccessModal.qrCodeUrl}
                  alt="Payment Gateway QR"
                  className="w-full h-full object-contain p-2"
                />
              </div>
              <div className="mt-2.5 font-mono font-black text-base text-slate-900">
                ₹{paymentSuccessModal.amount}
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Scan to pay via any UPI App / GPay / Paytm
              </span>
            </div>

            {/* Interactive Fallback Buttons */}
            <div className="flex items-center gap-2 mt-6">
              <button
                type="button"
                onClick={handleOpenWhatsAppManual}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-200 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare size={14} />
                <span>Open in WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <CheckCircle size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copiedLink ? 'Copied' : 'Copy Pay Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentSuccessModal(null);
                  onClose();
                }}
                className="px-5 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-100 active:scale-95 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}