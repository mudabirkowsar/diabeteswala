"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  CheckCheck,
  RefreshCw,
  Clock,
  ShieldCheck,
  Calendar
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
  
  // Delivery Drop Location
  const [houseNo, setHouseNo] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressType, setAddressType] = useState('Home');

  // Logistics & Delivery Scheduling
  const [deliveryCharge, setDeliveryCharge] = useState(50);
  const [paymentMethod, setPaymentMethod] = useState('Online'); // Default: 'Online' per documentation
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('Standard Delivery (3 Hours)');
  const [anyInstruction, setAnyInstruction] = useState('');

  // Cart / Items
  const [items, setItems] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState('');

  // --- Dynamic Razorpay UPI QR & Polling States ---
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [activeQrData, setActiveQrData] = useState(null); // { orderId, qrImageUrl, amountPayable, customerPhone, customerName, isPaid }
  const [manualChecking, setManualChecking] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const pollingTimerRef = useRef(null);

  // --- 1. Load Initial Inventory & Available Couriers ---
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
          // Filter only items physically in stock
          setInventoryList((invRes.data || []).filter(item => item.stock_quantity > 0));
        }

        if (driversRes && driversRes.success) {
          setAvailableDrivers(driversRes.data || []);
        }
      } catch (err) {
        console.error('Error fetching inventory/drivers:', err);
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
    setDeliveryCharge(50);
    setPaymentMethod('Online');
    setSelectedDriverId('');
    setAppointmentTime('Standard Delivery (3 Hours)');
    setAnyInstruction('');
    setItems([]);
    setSelectedBatchId('');
    stopPolling();
    setIsQrModalOpen(false);
    setActiveQrData(null);
    setCopiedLink(false);
  };

  // --- 2. Automated 3-Second Status Poller ---
  useEffect(() => {
    if (isQrModalOpen && activeQrData?.orderId && !activeQrData.isPaid) {
      pollingTimerRef.current = setInterval(async () => {
        await checkPaymentHeartbeat(activeQrData.orderId, true);
      }, 3000); // 3-second heartbeat specified in documentation
    }

    return () => {
      stopPolling();
    };
  }, [isQrModalOpen, activeQrData?.orderId, activeQrData?.isPaid]);

  const stopPolling = () => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  };

  // --- 3. Heartbeat Function to Check Payment Status ---
  const checkPaymentHeartbeat = async (orderId, isSilent = false) => {
    if (!isSilent) setManualChecking(true);
    try {
      const res = await PharmacyVendorAPI.checkPharmacyQRPaymentStatus(orderId);
      
      if (res && res.success && res.isPaid) {
        stopPolling();
        setActiveQrData(prev => (prev ? { ...prev, isPaid: true } : prev));
        toast.success(res.message || 'Payment verified! Order Placed Successfully.');
      } else if (!isSilent) {
        toast('Awaiting customer scan & pay on UPI app...', { icon: '⏳' });
      }
    } catch (err) {
      if (!isSilent) {
        console.error('Polling check error:', err);
        toast.error(err?.response?.data?.message || 'Could not verify payment status with gateway');
      }
    } finally {
      if (!isSilent) setManualChecking(false);
    }
  };

  // --- Add Medicine from Store Inventory ---
  const handleAddMedicine = () => {
    if (!selectedBatchId) {
      toast.error('Select a medicine from the store inventory');
      return;
    }

    const inventoryItem = inventoryList.find(b => b._id === selectedBatchId);
    if (!inventoryItem) return;

    if (items.some(i => i.inventoryId === inventoryItem._id)) {
      toast.error('Medicine already added. Please update its quantity.');
      return;
    }

    const newItem = {
      inventoryId: inventoryItem._id,
      medicineId: inventoryItem.medicineId?._id || undefined,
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

  const handlePriceChange = (index, newPrice) => {
    const price = parseFloat(newPrice);
    if (isNaN(price) || price < 0) return;
    setItems(prev => {
      const copy = [...prev];
      copy[index].price = price;
      return copy;
    });
  };

  const handleRemoveItem = (index) => {
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  // Financial Calculations
  const calculatedSummary = useMemo(() => {
    const itemTotal = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const delCharge = collectionType === 'Home Delivery' ? Number(deliveryCharge || 0) : 0;
    const grandTotal = itemTotal + delCharge;
    return { itemTotal, delCharge, grandTotal };
  }, [items, deliveryCharge, collectionType]);

  // --- Form Submission Handler ---
  const handleFormSubmit = async (e) => {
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
      toast.error('Add at least 1 medicine to create an order');
      return;
    }

    if (collectionType === 'Home Delivery') {
      if (!houseNo.trim() || !city.trim() || !pincode.trim()) {
        toast.error('Please enter the delivery address (House No, City, Pincode)');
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
      driverId: selectedDriverId || undefined,
      appointmentTime: appointmentTime || undefined,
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
      // Direct API invocation
      const createApiMethod = PharmacyVendorAPI.createDirectPharmacyOrder || PharmacyVendorAPI.pharmacyCreateOrder;
      const res = await createApiMethod(payload);

      if (res && res.success) {
        // SCENARIO 1: Online Payment -> Display Razorpay Dynamic UPI QR and start polling
        if (res.requiresPayment && res.qrCode) {
          setActiveQrData({
            orderId: res.orderId,
            qrImageUrl: res.qrCode.qrImageUrl,
            amountPayable: res.qrCode.amountPayable || calculatedSummary.grandTotal,
            customerPhone: cleanPhone,
            customerName: customerName.trim(),
            isPaid: false
          });
          setIsQrModalOpen(true);
        }
        // SCENARIO 2: Cash on Delivery -> Instant confirmation & stock deduction
        else if (res.isPlaced) {
          toast.success(res.message || 'Order Placed Successfully via COD!');
          resetForm();
          onSuccess?.();
          onClose();
        }
      } else {
        toast.error(res?.message || 'Order creation failed');
      }
    } catch (err) {
      console.error('Order creation error:', err);
      toast.error(err?.response?.data?.message || 'Error occurred while creating direct order');
    } finally {
      setSubmitting(false);
    }
  };

  // WhatsApp Fallback helper
  const handleOpenWhatsApp = () => {
    if (!activeQrData) return;
    const phone = activeQrData.customerPhone.replace(/^91/, '');
    const message = `Hello ${activeQrData.customerName},\n\nYour pharmacy order *#${activeQrData.orderId}* has been registered.\n\n*Total Payable: ₹${activeQrData.amountPayable}*\n\nPlease scan the Razorpay UPI QR code sent to your chat or ask the chemist to display it to complete your payment.\n\nThank you!`;
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCopyOrderId = () => {
    if (!activeQrData?.orderId) return;
    navigator.clipboard.writeText(activeQrData.orderId);
    setCopiedLink(true);
    toast.success('Order ID copied to clipboard');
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
              <p className="text-xs text-slate-500 font-medium">Walk-in counter booking, live stock deduction & UPI QR settlement</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopPolling();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* --- MODAL BODY (SCROLLABLE FORM) --- */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          {fetchingData ? (
            <div className="py-24 text-center text-slate-400">
              <Loader2 className="animate-spin text-[#3d3f96] mx-auto mb-2" size={30} />
              <p className="font-bold uppercase tracking-wider text-[11px]">Loading Store Inventory & Couriers...</p>
            </div>
          ) : (
            <form id="direct-order-form" onSubmit={handleFormSubmit} className="space-y-6">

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
                      Phone Number (WhatsApp) <span className="text-rose-500">*</span>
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

              {/* 2. FULFILLMENT MODE & ADDRESS */}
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

              {/* 3. MEDICINE SELECTION TABLE */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                    <Package size={13} className="text-[#3d3f96]" /> Medicines from Store Inventory
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {inventoryList.length} Active Batches In Stock
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                    className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#3d3f96] focus:bg-white"
                  >
                    <option value="">-- Choose Medicine from Live Stock --</option>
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

              {/* 4. PAYMENT METHOD TOGGLE (ONLINE DYNAMIC QR VS COD) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Payment Collection Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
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
                        <span className="font-black text-xs">Online (UPI QR)</span>
                        <QrCode size={14} className="text-[#3d3f96]" />
                      </div>
                      <div className="text-[10px] text-indigo-600 font-bold mt-1">
                        Razorpay Dynamic QR
                      </div>
                    </button>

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
                      <div className="text-[10px] text-slate-400 mt-1">Instant stock deduction</div>
                    </button>
                  </div>
                </div>

                {/* Logistics Fee & Courier Driver */}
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

              {/* Informational Callout based on Business Rules */}
              {paymentMethod === 'Online' ? (
                <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-2xl flex items-start gap-2.5">
                  <QrCode size={16} className="text-[#3d3f96] shrink-0 mt-0.5" />
                  <p className="text-[11px] text-indigo-900 leading-relaxed">
                    <strong>Online Mode Policy:</strong> Order will be created in reserved state (<span className="font-mono">Pending</span>). A single-use Razorpay UPI QR code will be generated. Inventory will be automatically deducted and courier allocated once the customer completes payment.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-emerald-900 leading-relaxed">
                    <strong>COD Mode Policy:</strong> Order will be confirmed immediately (<span className="font-mono">Placed / Shipped</span>) and inventory stock will be deducted from active batches via FEFO immediately.
                  </p>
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
                  <span>Processing...</span>
                </>
              ) : paymentMethod === 'Online' ? (
                <>
                  <QrCode size={14} />
                  <span>Generate QR & Bill</span>
                </>
              ) : (
                <>
                  <CheckCircle size={14} />
                  <span>Confirm Cash Order</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* --- DYNAMIC RAZORPAY UPI QR CODE POPUP MODAL --- */}
        {isQrModalOpen && activeQrData && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl border border-slate-100 relative">
              
              {/* Header */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <h3 className="font-bold text-slate-800 text-sm">Scan UPI QR to Pay</h3>
                </div>
                <button
                  onClick={() => {
                    stopPolling();
                    setIsQrModalOpen(false);
                    onSuccess?.();
                    onClose();
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              {activeQrData.isPaid ? (
                /* Celebration State when isPaid === true */
                <div className="py-6 space-y-3 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto shadow-md shadow-emerald-100">
                    <CheckCheck size={32} />
                  </div>
                  <h4 className="text-xl font-black text-slate-900">Payment Verified!</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Order <strong className="font-mono text-slate-800">#{activeQrData.orderId}</strong> is officially <span className="font-bold text-emerald-700">PLACED</span>. Stock decremented and courier locked!
                  </p>
                  <button
                    onClick={() => {
                      stopPolling();
                      setIsQrModalOpen(false);
                      onSuccess?.();
                      onClose();
                    }}
                    className="w-full py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-100 transition-all cursor-pointer"
                  >
                    Done & View In Table
                  </button>
                </div>
              ) : (
                /* Active Polling & QR Display */
                <>
                  <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                      Grand Total Payable
                    </span>
                    <p className="text-2xl font-black text-[#3d3f96] font-mono mt-0.5">
                      ₹{activeQrData.amountPayable}
                    </p>
                    <span className="text-[11px] text-slate-500 font-mono font-bold block mt-0.5">
                      Order #{activeQrData.orderId}
                    </span>
                  </div>

                  {/* Public Razorpay UPI Scannable Image */}
                  <div className="flex justify-center p-3 border-2 border-dashed border-indigo-200 rounded-2xl bg-white shadow-sm">
                    <img
                      src={activeQrData.qrImageUrl}
                      alt="UPI QR Code"
                      className="w-52 h-52 object-contain"
                    />
                  </div>

                  {/* Polling Heartbeat Indicator */}
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="font-medium text-[11px]">Listening for payment confirmation (3s heartbeat)...</span>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={manualChecking}
                      onClick={() => checkPaymentHeartbeat(activeQrData.orderId, false)}
                      className="py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] font-bold text-xs rounded-xl flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <RefreshCw size={13} className={manualChecking ? 'animate-spin' : ''} />
                      <span>{manualChecking ? 'Verifying...' : 'Verify Now'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenWhatsApp}
                      className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer shadow-sm shadow-emerald-200"
                    >
                      <MessageSquare size={13} />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      stopPolling();
                      setIsQrModalOpen(false);
                      onSuccess?.();
                      onClose();
                    }}
                    className="w-full py-2 text-xs text-slate-400 hover:text-slate-600 transition-colors font-medium cursor-pointer"
                  >
                    Close & Keep Pending in Background
                  </button>
                </>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}