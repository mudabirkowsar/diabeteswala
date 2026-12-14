"use client";

import React, { useState, useEffect, useCallback } from 'react';
import {
    Truck,
    Search,
    RefreshCw,
    UserCheck,
    Clock,
    MapPin,
    Phone,
    Zap,
    X,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Bike,
    User,
    AlertCircle,
    CheckCircle2,
    Radio,
    IndianRupee,
    Navigation,
    ShieldAlert,
    ExternalLink,
    Activity,
    Layers
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Import Provider API functions (adjust path to match your folder structure)
import PharmacyVendorAPI from '../../../../services/PharmacyVendorAPI';

export default function PharmacyFleetManagementPage() {
    // --- Top View Mode: 'orders' (Screen 1) | 'drivers' (Screen 2) ---
    const [viewMode, setViewMode] = useState('orders'); // 'orders' | 'drivers'

    // ==========================================
    // SCREEN 1 STATES (Unassigned Orders & Fleet Tabs)
    // ==========================================
    const [fleetTab, setFleetTab] = useState('assign_delivery'); // 'assign_delivery' | 'assigned_drivers' | 'unassigned_drivers'
    const [orderSearch, setOrderSearch] = useState('');
    const [orderPage, setOrderPage] = useState(1);
    const orderLimit = 20;

    const [ordersData, setOrdersData] = useState([]);
    const [tabCounts, setTabCounts] = useState({
        assignDeliveryCount: 0,
        assignedDriversCount: 0,
        unassignedDriversCount: 0,
    });
    const [ordersLoading, setOrdersLoading] = useState(true);

    // ==========================================
    // ASSIGN AGENT MODAL STATES (Action 1 -> POST)
    // ==========================================
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedOrderToAssign, setSelectedOrderToAssign] = useState(null);
    const [standbyDrivers, setStandbyDrivers] = useState([]);
    const [selectedDriverId, setSelectedDriverId] = useState('');
    const [standbyLoading, setStandbyLoading] = useState(false);
    const [assignSubmitting, setAssignSubmitting] = useState(false);

    // ==========================================
    // SCREEN 2 STATES (Driver Fleet Stats & Table)
    // ==========================================
    const [driverStats, setDriverStats] = useState({
        totalActiveDrivers: 0,
        availableDrivers: 0,
        busyDrivers: 0,
    });
    const [driverTableData, setDriverTableData] = useState([]);
    const [driverSearch, setDriverSearch] = useState('');
    const [driversLoading, setDriversLoading] = useState(false);

    // ==========================================
    // SCREEN 3 STATES (Live Driver Tracker Modal)
    // ==========================================
    const [isTrackerModalOpen, setIsTrackerModalOpen] = useState(false);
    const [trackingLoading, setTrackingLoading] = useState(false);
    const [liveTrackingData, setLiveTrackingData] = useState(null);

    // =========================================================================
    // API CALL 1: Fetch Screen 1 (Unassigned Orders & Fleet Tabs)
    // =========================================================================
    const fetchOrdersData = useCallback(async () => {
        setOrdersLoading(true);
        try {
            const params = {
                tab: fleetTab,
                page: orderPage,
                limit: orderLimit,
                search: fleetTab === 'assign_delivery' ? orderSearch.trim() : undefined,
            };

            const response = await PharmacyVendorAPI.getPharmacyUnassignedOrders(params);

            if (response && response.success !== false) {
                setOrdersData(response.data || []);
                if (response.tabCounts) {
                    setTabCounts({
                        assignDeliveryCount: response.tabCounts.assignDeliveryCount || 0,
                        assignedDriversCount: response.tabCounts.assignedDriversCount || 0,
                        unassignedDriversCount: response.tabCounts.unassignedDriversCount || 0,
                    });
                }
            } else {
                toast.error(response?.message || "Failed to load orders.");
            }
        } catch (err) {
            console.error("Orders Fetch Error:", err);
            toast.error(err.response?.data?.message || "Error reading order assignments.");
        } finally {
            setOrdersLoading(false);
        }
    }, [fleetTab, orderPage, orderSearch]);

    // =========================================================================
    // API CALL 2: Fetch Screen 2 (Track All Pharmacy Drivers + Stats)
    // =========================================================================
    const fetchDriversFleetTracking = useCallback(async () => {
        setDriversLoading(true);
        try {
            const response = await PharmacyVendorAPI.getPharmacyDriverFleetTracking();
            if (response && response.success !== false) {
                if (response.stats) {
                    setDriverStats({
                        totalActiveDrivers: response.stats.totalActiveDrivers || 0,
                        availableDrivers: response.stats.availableDrivers || 0,
                        busyDrivers: response.stats.busyDrivers || 0,
                    });
                }
                setDriverTableData(response.data || []);
            } else {
                toast.error(response?.message || "Failed to load driver tracking stats.");
            }
        } catch (err) {
            console.error("Driver Fleet Fetch Error:", err);
            toast.error(err.response?.data?.message || "Error reading driver tracking records.");
        } finally {
            setDriversLoading(false);
        }
    }, []);

    // Initial and View Switching Fetch
    useEffect(() => {
        if (viewMode === 'orders') {
            fetchOrdersData();
        } else {
            fetchDriversFleetTracking();
        }
    }, [viewMode, fetchOrdersData, fetchDriversFleetTracking]);

    // =========================================================================
    // MODAL ACTION 1: Assign Agent Modal Flow
    // =========================================================================
    const openAssignAgentModal = async (order) => {
        setSelectedOrderToAssign(order);
        setSelectedDriverId('');
        setIsAssignModalOpen(true);
        setStandbyLoading(true);

        try {
            // Load available drivers from unassigned_drivers tab
            const response = await PharmacyVendorAPI.getPharmacyUnassignedOrders({
                tab: 'unassigned_drivers',
                page: 1,
                limit: 100,
            });

            if (response && response.success !== false) {
                setStandbyDrivers(response.data || []);
            }
        } catch (err) {
            console.error("Failed to load standby riders:", err);
            toast.error("Could not load available standby riders.");
        } finally {
            setStandbyLoading(false);
        }
    };

    const handleAssignAgentSubmit = async (e) => {
        e.preventDefault();
        if (!selectedDriverId) {
            toast.error("Please pick an available delivery driver.");
            return;
        }

        setAssignSubmitting(true);
        try {
            const payload = {
                orderId: selectedOrderToAssign.orderId || selectedOrderToAssign._id,
                driverId: selectedDriverId,
            };

            const response = await PharmacyVendorAPI.assignDriverManual(payload);

            if (response && response.success !== false) {
                toast.success(response.message || "Driver assigned successfully to order!");
                setIsAssignModalOpen(false);
                setSelectedOrderToAssign(null);
                setSelectedDriverId('');
                fetchOrdersData(); // Refresh orders queue
            } else {
                toast.error(response?.message || "Failed to assign driver.");
            }
        } catch (err) {
            console.error("Manual assign error:", err);
            toast.error(err.response?.data?.message || "Could not complete driver assignment.");
        } finally {
            setAssignSubmitting(false);
        }
    };

    // =========================================================================
    // MODAL ACTION 2: Screen 3 (Live Driver Tracker Modal)
    // =========================================================================
    const openLiveDriverTracker = async (driverId) => {
        if (!driverId) {
            toast.error("No valid Driver ID provided for live tracking.");
            return;
        }

        setIsTrackerModalOpen(true);
        setTrackingLoading(true);
        setLiveTrackingData(null);

        try {
            const response = await PharmacyVendorAPI.getPharmacyDriverLiveTracking(driverId);
            if (response && response.success !== false) {
                setLiveTrackingData(response);
            } else {
                toast.error(response?.message || "Unable to fetch live tracking details.");
            }
        } catch (err) {
            console.error("Tracker fetch error:", err);
            toast.error(err.response?.data?.message || "Error reading live telemetry.");
        } finally {
            setTrackingLoading(false);
        }
    };

    // Filter drivers in Screen 2 driver table
    const filteredDriverRows = driverTableData.filter(driver => {
        const query = driverSearch.toLowerCase();
        const name = (driver.name || driver.driverName || '').toLowerCase();
        const phone = (driver.phone || '').toLowerCase();
        const orderId = (driver.currentOrderSummary?.orderId || '').toLowerCase();
        const customer = (driver.currentOrderSummary?.customerName || '').toLowerCase();
        return name.includes(query) || phone.includes(query) || orderId.includes(query) || customer.includes(query);
    });

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 py-6 pb-20 antialiased select-none text-left">
            <Toaster position="top-right" />

            {/* --- TOP HEADER SECTION --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center border border-[#3d3f96]/10 shrink-0 shadow-sm">
                        <Truck className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Pharmacy Fleet &amp; Live Tracking
                        </h1>
                        <p className="text-xs text-slate-500 font-bold mt-1">
                            Dispatch home delivery orders, manage courier operations, and monitor 5-step live fulfillment routes.
                        </p>
                    </div>
                </div>

                {/* View Switcher & Global Refresh */}
                <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
                    <div className="bg-slate-100 p-1 rounded-2xl flex items-center border border-slate-200">
                        <button
                            onClick={() => setViewMode('orders')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                                viewMode === 'orders'
                                    ? 'bg-[#3d3f96] text-white shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <Layers size={14} /> Orders Dispatch
                        </button>
                        <button
                            onClick={() => setViewMode('drivers')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                                viewMode === 'drivers'
                                    ? 'bg-[#3d3f96] text-white shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <Radio size={14} /> Drivers &amp; Tracking
                        </button>
                    </div>

                    <button
                        onClick={viewMode === 'orders' ? fetchOrdersData : fetchDriversFleetTracking}
                        disabled={ordersLoading || driversLoading}
                        className="p-3 rounded-2xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-50"
                        title="Refresh Current View"
                    >
                        <RefreshCw size={16} className={(ordersLoading || driversLoading) ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {/* ========================================================================= */}
            {/* VIEW MODE 1: ORDERS DISPATCH (SCREEN 1) */}
            {/* ========================================================================= */}
            {viewMode === 'orders' && (
                <div className="space-y-6">
                    {/* Tab Navigation & Search */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 pb-5">
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                            <button
                                onClick={() => { setFleetTab('assign_delivery'); setOrderPage(1); }}
                                className={`px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap ${
                                    fleetTab === 'assign_delivery'
                                        ? 'bg-[#3d3f96] text-white shadow-md shadow-indigo-950/15'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <Clock size={15} />
                                <span>Assign Delivery</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    fleetTab === 'assign_delivery' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                                }`}>
                                    {tabCounts.assignDeliveryCount}
                                </span>
                            </button>

                            <button
                                onClick={() => { setFleetTab('assigned_drivers'); setOrderPage(1); }}
                                className={`px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap ${
                                    fleetTab === 'assigned_drivers'
                                        ? 'bg-[#3d3f96] text-white shadow-md shadow-indigo-950/15'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <Bike size={15} />
                                <span>Assigned Drivers (Busy)</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    fleetTab === 'assigned_drivers' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                                }`}>
                                    {tabCounts.assignedDriversCount}
                                </span>
                            </button>

                            <button
                                onClick={() => { setFleetTab('unassigned_drivers'); setOrderPage(1); }}
                                className={`px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap ${
                                    fleetTab === 'unassigned_drivers'
                                        ? 'bg-[#3d3f96] text-white shadow-md shadow-indigo-950/15'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <UserCheck size={15} />
                                <span>Unassigned Drivers (Available)</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    fleetTab === 'unassigned_drivers' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                                }`}>
                                    {tabCounts.unassignedDriversCount}
                                </span>
                            </button>
                        </div>

                        {/* Search Field */}
                        {fleetTab === 'assign_delivery' && (
                            <div className="relative min-w-[280px] sm:min-w-[340px]">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input
                                    type="text"
                                    value={orderSearch}
                                    onChange={(e) => {
                                        setOrderSearch(e.target.value);
                                        setOrderPage(1);
                                    }}
                                    placeholder="Search by Order ID, customer, or phone..."
                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#3d3f96] shadow-sm transition-all"
                                />
                            </div>
                        )}
                    </div>

                    {/* Content Grid */}
                    {ordersLoading ? (
                        <div className="flex flex-col items-center justify-center py-28 bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                Loading dispatch orders...
                            </p>
                        </div>
                    ) : ordersData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-24 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm border-dashed">
                            <Truck size={44} className="text-slate-300 mb-3" />
                            <p className="font-extrabold text-slate-700 text-base">No Records Found</p>
                            <p className="text-xs text-slate-400 mt-1 max-w-sm">
                                {fleetTab === 'assign_delivery'
                                    ? "All home delivery orders have been assigned to active couriers!"
                                    : fleetTab === 'assigned_drivers'
                                    ? "There are currently no drivers out on delivery."
                                    : "No standby drivers are registered as Available right now."}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* TAB 1: ASSIGN DELIVERY (ORDERS) */}
                            {fleetTab === 'assign_delivery' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {ordersData.map((order) => {
                                        const isRapid = Boolean(order.isRapid);
                                        return (
                                            <div
                                                key={order._id || order.orderId}
                                                className={`bg-white rounded-3xl border ${
                                                    isRapid ? 'border-amber-300 shadow-amber-500/5' : 'border-slate-200/80'
                                                } flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden text-left relative`}
                                            >
                                                {isRapid && (
                                                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 flex items-center justify-between">
                                                        <span className="flex items-center gap-1">
                                                            <Zap size={11} className="fill-white" /> 1-HOUR EXPRESS ORDER
                                                        </span>
                                                        <span className="text-[9px] opacity-90 font-mono">PRIORITY</span>
                                                    </div>
                                                )}

                                                <div className="p-5 space-y-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h3 className="text-base font-black text-slate-900 tracking-tight font-mono">
                                                            {order.displayOrderId || `#${order.orderId}`}
                                                        </h3>
                                                        <span className={`text-[10px] font-black border px-2.5 py-0.5 rounded-lg uppercase tracking-wider ${
                                                            order.orderType === 'Prescription'
                                                                ? 'bg-purple-50 border-purple-200 text-purple-700'
                                                                : 'bg-indigo-50 border-indigo-100 text-[#3d3f96]'
                                                        }`}>
                                                            {order.orderType || 'General'}
                                                        </span>
                                                    </div>

                                                    <div className="space-y-2 pt-1 text-xs">
                                                        <div className="flex items-center gap-2 text-slate-700 font-bold">
                                                            <User size={14} className="text-slate-400 shrink-0" />
                                                            <span>{order.customerName || 'Customer'}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-slate-500 font-medium">
                                                            <Phone size={14} className="text-slate-400 shrink-0" />
                                                            <span className="font-mono">{order.phone || '--'}</span>
                                                        </div>
                                                        <div className="flex items-start gap-2 text-slate-500 text-[11px] font-medium leading-relaxed">
                                                            <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
                                                            <span className="line-clamp-2">{order.deliveryAddress || 'Address not specified'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                                                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                                        Needs Driver
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => openAssignAgentModal(order)}
                                                        className="px-4 py-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-950/10 flex items-center gap-1.5 transition cursor-pointer"
                                                    >
                                                        <UserCheck size={14} />
                                                        <span>ASSIGN AGENT</span>
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* TAB 2 & 3: DRIVER CARDS */}
                            {fleetTab !== 'assign_delivery' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {ordersData.map((driver) => {
                                        const currentOrder = driver.currentActiveOrder || {};
                                        const isBusy = driver.status === 'Busy' || fleetTab === 'assigned_drivers';

                                        return (
                                            <div
                                                key={driver._id}
                                                className="bg-white rounded-3xl border border-slate-200/80 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200 space-y-4"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                                                                isBusy ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                            }`}>
                                                                <Bike size={20} />
                                                            </div>
                                                            <div>
                                                                <h4 className="font-extrabold text-slate-800 text-sm">
                                                                    {driver.name || driver.driverName || 'Courier Rider'}
                                                                </h4>
                                                                <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                                                                    <Phone size={11} /> {driver.phone || driver.contactNumber || '--'}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border flex items-center gap-1 ${
                                                            isBusy
                                                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                        }`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${isBusy ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                            {isBusy ? 'Busy' : 'Available'}
                                                        </span>
                                                    </div>

                                                    {/* Active Assignment Preview if Busy */}
                                                    {isBusy && currentOrder && (currentOrder.orderId || currentOrder._id) && (
                                                        <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                                                            <div className="flex justify-between items-center text-[10px] font-black text-slate-400">
                                                                <span>CURRENT TRIP</span>
                                                                <span className="font-mono text-slate-700">{currentOrder.displayOrderId || currentOrder.orderId}</span>
                                                            </div>
                                                            {currentOrder.customerName && (
                                                                <p className="font-bold text-slate-700 text-xs">Patient: {currentOrder.customerName}</p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                                                    <span className="text-slate-500 font-semibold">
                                                        Vehicle: <strong className="text-slate-700">{driver.vehicleType || driver.vehicleNumber || 'Bike'}</strong>
                                                    </span>

                                                    {/* Quick Live Track if Busy */}
                                                    {isBusy && (
                                                        <button
                                                            onClick={() => openLiveDriverTracker(driver._id)}
                                                            className="text-xs font-black text-[#3d3f96] hover:underline flex items-center gap-1 cursor-pointer"
                                                        >
                                                            <Navigation size={12} /> View &amp; Track
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Pagination */}
                            <div className="flex items-center justify-between pt-6 border-t border-slate-200 text-xs font-bold text-slate-500">
                                <div>
                                    Showing page <span className="font-mono text-slate-900">{orderPage}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setOrderPage(p => Math.max(1, p - 1))}
                                        disabled={orderPage === 1 || ordersLoading}
                                        className="px-3.5 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1 cursor-pointer"
                                    >
                                        <ChevronLeft size={14} /> Previous
                                    </button>
                                    <button
                                        onClick={() => setOrderPage(p => p + 1)}
                                        disabled={ordersData.length < orderLimit || ordersLoading}
                                        className="px-3.5 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1 cursor-pointer"
                                    >
                                        Next <ChevronRight size={14} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* ========================================================================= */}
            {/* VIEW MODE 2: DRIVER FLEET MANAGEMENT & TRACKING TABLE (SCREEN 2) */}
            {/* ========================================================================= */}
            {viewMode === 'drivers' && (
                <div className="space-y-8">
                    {/* Top 3 Summary Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">Total Active Drivers</p>
                                <h3 className="text-3xl font-black text-slate-900 mt-1 font-mono">{driverStats.totalActiveDrivers}</h3>
                                <p className="text-xs text-slate-500 font-bold mt-1">Registered pharmacy couriers</p>
                            </div>
                            <div className="w-13 h-13 rounded-2xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center shrink-0">
                                <Bike size={26} />
                            </div>
                        </div>

                        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-wider text-emerald-600">Available Status</p>
                                <h3 className="text-3xl font-black text-emerald-700 mt-1 font-mono">{driverStats.availableDrivers}</h3>
                                <p className="text-xs text-slate-500 font-bold mt-1">Standby riders ready for assignment</p>
                            </div>
                            <div className="w-13 h-13 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                                <UserCheck size={26} />
                            </div>
                        </div>

                        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-wider text-amber-600">Currently Busy</p>
                                <h3 className="text-3xl font-black text-amber-600 mt-1 font-mono">{driverStats.busyDrivers}</h3>
                                <p className="text-xs text-slate-500 font-bold mt-1">Active deliveries on the road</p>
                            </div>
                            <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                                <Activity size={26} />
                            </div>
                        </div>
                    </div>

                    {/* Driver Table Section */}
                    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h3 className="text-base font-black text-slate-800">Couriers &amp; Current Order Assignment</h3>
                                <p className="text-xs text-slate-400 font-semibold mt-0.5">Click "View &amp; Track" on any driver to inspect their live 5-step status timeline.</p>
                            </div>

                            <div className="relative min-w-[260px]">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                                <input
                                    type="text"
                                    value={driverSearch}
                                    onChange={(e) => setDriverSearch(e.target.value)}
                                    placeholder="Filter courier, order, or patient..."
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>
                        </div>

                        {driversLoading ? (
                            <div className="py-24 flex flex-col items-center justify-center">
                                <Loader2 className="animate-spin text-[#3d3f96] mb-2" size={32} />
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Driver Fleet...</p>
                            </div>
                        ) : filteredDriverRows.length === 0 ? (
                            <div className="p-16 text-center text-slate-400 text-xs font-bold">
                                No drivers matched the search criteria.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50/70 border-b border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="py-3.5 px-6">Driver Info</th>
                                            <th className="py-3.5 px-6">Vehicle</th>
                                            <th className="py-3.5 px-6">Rider Status</th>
                                            <th className="py-3.5 px-6">Current Order Assignment</th>
                                            <th className="py-3.5 px-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                                        {filteredDriverRows.map((driver) => {
                                            const summary = driver.currentOrderSummary || {};
                                            const isBusy = driver.status === 'Busy';

                                            return (
                                                <tr key={driver._id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="py-4 px-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center font-bold">
                                                                <User size={16} />
                                                            </div>
                                                            <div>
                                                                <div className="font-black text-slate-900">{driver.name || driver.driverName || 'Courier Rider'}</div>
                                                                <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                                                                    <Phone size={10} /> {driver.phone || '--'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-4 px-6">
                                                        <div className="text-slate-800 font-bold">{driver.vehicleType || 'Bike'}</div>
                                                        <div className="text-[10px] text-slate-400 font-mono">{driver.vehicleNumber || 'Unregistered'}</div>
                                                    </td>

                                                    <td className="py-4 px-6">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                                                            isBusy
                                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        }`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${isBusy ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                                                            {driver.status || 'Available'}
                                                        </span>
                                                    </td>

                                                    <td className="py-4 px-6">
                                                        {summary.orderId ? (
                                                            <div className="space-y-0.5">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-mono font-black text-slate-900 text-xs">
                                                                        #{summary.orderId}
                                                                    </span>
                                                                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                                                                        {summary.assignmentLabel || 'In Transit'}
                                                                    </span>
                                                                </div>
                                                                {summary.customerName && (
                                                                    <div className="text-[11px] text-slate-500">
                                                                        Patient: <strong className="text-slate-700">{summary.customerName}</strong>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 italic">Standing By / No active order</span>
                                                        )}
                                                    </td>

                                                    <td className="py-4 px-6 text-right">
                                                        <button
                                                            onClick={() => openLiveDriverTracker(driver._id)}
                                                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-[#3d3f96] text-slate-700 hover:text-white font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                                                        >
                                                            <Navigation size={13} />
                                                            <span>View &amp; Track</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* ACTION MODAL 1: ASSIGN AGENT MODAL */}
            {/* ========================================================================= */}
            {isAssignModalOpen && selectedOrderToAssign && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full p-6 sm:p-8 shadow-2xl relative flex flex-col text-left">
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center border border-[#3d3f96]/10 shrink-0">
                                    <Bike size={20} />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-slate-900 text-base sm:text-lg uppercase tracking-tight">
                                        Assign Delivery Driver
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-0.5">
                                        Select an available standby rider for order dispatch
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsAssignModalOpen(false)}
                                disabled={assignSubmitting}
                                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Order Summary */}
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-5 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-sm font-black text-slate-900">
                                    {selectedOrderToAssign.displayOrderId || `#${selectedOrderToAssign.orderId}`}
                                </span>
                                {selectedOrderToAssign.isRapid && (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-black uppercase flex items-center gap-1">
                                        <Zap size={10} className="fill-amber-700" /> Express
                                    </span>
                                )}
                            </div>
                            <div className="text-xs space-y-1">
                                <p className="font-bold text-slate-700 flex items-center gap-1.5">
                                    <User size={12} className="text-slate-400" />
                                    {selectedOrderToAssign.customerName} ({selectedOrderToAssign.phone || 'No phone'})
                                </p>
                                <p className="text-[11px] text-slate-500 flex items-start gap-1.5 leading-relaxed">
                                    <MapPin size={12} className="text-slate-400 mt-0.5 shrink-0" />
                                    <span>{selectedOrderToAssign.deliveryAddress}</span>
                                </p>
                            </div>
                        </div>

                        {/* Available Standby Driver Radio List */}
                        <form onSubmit={handleAssignAgentSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">
                                    Available Riders (Standby) *
                                </label>

                                {standbyLoading ? (
                                    <div className="py-8 flex flex-col items-center justify-center text-slate-400 text-xs">
                                        <Loader2 size={24} className="animate-spin text-[#3d3f96] mb-2" />
                                        <span>Fetching standby riders...</span>
                                    </div>
                                ) : standbyDrivers.length === 0 ? (
                                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 text-xs flex items-center gap-2">
                                        <AlertCircle size={16} className="shrink-0" />
                                        <span>No standby drivers available right now. Please wait for an active rider to become free.</span>
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                        {standbyDrivers.map((driver) => (
                                            <label
                                                key={driver._id}
                                                className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                                                    selectedDriverId === driver._id
                                                        ? 'border-[#3d3f96] bg-indigo-50/50 shadow-sm ring-1 ring-[#3d3f96]'
                                                        : 'border-slate-200 hover:bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        name="assignDriver"
                                                        value={driver._id}
                                                        checked={selectedDriverId === driver._id}
                                                        onChange={() => setSelectedDriverId(driver._id)}
                                                        className="text-[#3d3f96] focus:ring-[#3d3f96] h-4 w-4"
                                                    />
                                                    <div>
                                                        <p className="text-xs font-black text-slate-800">
                                                            {driver.name || driver.driverName || 'Delivery Rider'}
                                                        </p>
                                                        <p className="text-[10px] font-semibold text-slate-400 font-mono">
                                                            {driver.phone || driver.contactNumber || 'No phone'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 uppercase">
                                                    Available
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAssignModalOpen(false)}
                                    disabled={assignSubmitting}
                                    className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={assignSubmitting || standbyLoading || !selectedDriverId || standbyDrivers.length === 0}
                                    className="px-6 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/10 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                >
                                    {assignSubmitting && <Loader2 size={13} className="animate-spin" />}
                                    <span>Confirm Assignment</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* ACTION MODAL 2: LIVE DRIVER TRACKER MODAL (SCREEN 3) */}
            {/* ========================================================================= */}
            {isTrackerModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative flex flex-col text-left">
                        {/* Tracker Header */}
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-[#3d3f96]/10 text-[#3d3f96] flex items-center justify-center border border-[#3d3f96]/10 shrink-0">
                                    <Navigation size={22} />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-slate-900 text-lg uppercase tracking-tight">
                                        Live Courier Tracking
                                    </h3>
                                    <p className="text-xs text-slate-400 font-semibold mt-0.5">
                                        Real-time delivery progress, route telemetry &amp; recipient details
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsTrackerModalOpen(false)}
                                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {trackingLoading ? (
                            <div className="py-24 flex flex-col items-center justify-center text-center">
                                <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    Acquiring Live Courier Telemetry...
                                </p>
                            </div>
                        ) : !liveTrackingData ? (
                            <div className="py-16 text-center text-slate-400 text-xs font-bold">
                                No tracking information could be retrieved.
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Courier Profile & Vehicle Banner */}
                                {liveTrackingData.data?.driver && (
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between flex-wrap gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#3d3f96] font-black text-lg">
                                                {liveTrackingData.data.driver.name?.charAt(0) || 'D'}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-slate-900 text-sm">
                                                    {liveTrackingData.data.driver.name}
                                                </h4>
                                                <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                                                    <Phone size={12} /> {liveTrackingData.data.driver.phone || '--'}
                                                </p>
                                                <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                                                    Vehicle: {liveTrackingData.data.driver.vehicleType || 'Bike'} ({liveTrackingData.data.driver.vehicleNumber || 'Registered'})
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 border border-indigo-100 text-[#3d3f96] inline-block mb-1">
                                                {liveTrackingData.data.driver.badgeStatus || 'IN TRANSIT'}
                                            </span>
                                            {liveTrackingData.data.driver.currentLocation?.lat ? (
                                                <p className="text-[10px] text-slate-400 font-mono">
                                                    GPS: {liveTrackingData.data.driver.currentLocation.lat.toFixed(4)}, {liveTrackingData.data.driver.currentLocation.lng.toFixed(4)}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>
                                )}

                                {/* If Driver Has No Order Assigned */}
                                {liveTrackingData.hasOrder === false ? (
                                    <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-3xl space-y-2">
                                        <AlertCircle size={32} className="mx-auto text-slate-300" />
                                        <p className="font-extrabold text-slate-700 text-sm">No Active Delivery Assigned</p>
                                        <p className="text-xs text-slate-400 max-w-xs mx-auto">
                                            This courier is currently available or standing by with no ongoing dispatch routes.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        {/* 5-Step Route Status Timeline */}
                                        {Array.isArray(liveTrackingData.data?.routeStatusTimeline) && liveTrackingData.data.routeStatusTimeline.length > 0 && (
                                            <div className="space-y-3">
                                                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                    Route Status Timeline
                                                </h4>
                                                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 space-y-5">
                                                    {liveTrackingData.data.routeStatusTimeline.map((stepItem, index) => {
                                                        const isCompleted = Boolean(stepItem.isCompleted);
                                                        const isCurrent = Boolean(stepItem.isCurrent);

                                                        return (
                                                            <div key={stepItem.key || index} className="flex gap-4 relative">
                                                                {/* Connecting Line */}
                                                                {index !== liveTrackingData.data.routeStatusTimeline.length - 1 && (
                                                                    <div className={`absolute left-[13px] top-[26px] bottom-[-20px] w-0.5 ${
                                                                        isCompleted ? 'bg-[#3d3f96]' : 'bg-slate-200'
                                                                    }`} />
                                                                )}

                                                                {/* Step Indicator Pin */}
                                                                <div className="shrink-0 z-10">
                                                                    {isCompleted ? (
                                                                        <div className="w-7 h-7 rounded-full bg-[#3d3f96] text-white flex items-center justify-center shadow-sm">
                                                                            <CheckCircle2 size={16} />
                                                                        </div>
                                                                    ) : isCurrent ? (
                                                                        <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center animate-pulse shadow-md shadow-amber-500/20">
                                                                            <span className="w-2.5 h-2.5 rounded-full bg-white" />
                                                                        </div>
                                                                    ) : (
                                                                        <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-xs font-bold font-mono">
                                                                            {stepItem.step || index + 1}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Step Info */}
                                                                <div className="flex-1 pb-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <h5 className={`text-xs font-black ${
                                                                            isCurrent ? 'text-amber-600' : isCompleted ? 'text-slate-900' : 'text-slate-400'
                                                                        }`}>
                                                                            {stepItem.title}
                                                                        </h5>
                                                                        {stepItem.formattedTime && (
                                                                            <span className="text-[10px] font-mono font-bold text-slate-400">
                                                                                {stepItem.formattedTime}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                                                                        {stepItem.description}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Order Specifications & Recipient Details Side-by-Side */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Order Specifications */}
                                            {liveTrackingData.data?.orderSpecifications && (
                                                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2">
                                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Order Specs</span>
                                                        <span className="text-xs font-mono font-black text-slate-900">
                                                            {liveTrackingData.data.orderSpecifications.formattedOrderId}
                                                        </span>
                                                    </div>

                                                    <div className="text-xs space-y-1.5 pt-1">
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-400 font-semibold">Total Amount:</span>
                                                            <span className="font-mono font-bold text-slate-800">
                                                                ₹{liveTrackingData.data.orderSpecifications.totalBillAmount || 0}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-400 font-semibold">Payment:</span>
                                                            <span className="font-bold text-slate-700">
                                                                {liveTrackingData.data.orderSpecifications.paymentMethod || 'COD'} ({liveTrackingData.data.orderSpecifications.paymentStatus || 'Pending'})
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-400 font-semibold">Date Placed:</span>
                                                            <span className="font-mono text-slate-600">
                                                                {liveTrackingData.data.orderSpecifications.formattedCreatedDate || '--'}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-400 font-semibold">Status:</span>
                                                            <span className="font-bold text-[#3d3f96] uppercase text-[10px] bg-indigo-50 px-2 py-0.5 rounded">
                                                                {liveTrackingData.data.orderSpecifications.deliveryStatus || 'In Delivery'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Recipient Details */}
                                            {liveTrackingData.data?.recipientDetails && (
                                                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2">
                                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Recipient</span>
                                                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 uppercase text-slate-600">
                                                            {liveTrackingData.data.recipientDetails.addressType || 'HOME'}
                                                        </span>
                                                    </div>

                                                    <div className="text-xs space-y-1.5 pt-1">
                                                        <p className="font-bold text-slate-800 flex items-center gap-1.5">
                                                            <User size={13} className="text-slate-400" />
                                                            {liveTrackingData.data.recipientDetails.name}
                                                        </p>
                                                        <p className="text-slate-600 font-mono flex items-center gap-1.5">
                                                            <Phone size={13} className="text-slate-400" />
                                                            {liveTrackingData.data.recipientDetails.phone}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500 flex items-start gap-1.5 leading-relaxed">
                                                            <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5" />
                                                            <span>{liveTrackingData.data.recipientDetails.fullAddress}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Reassign Lock Warning Banner */}
                                        {liveTrackingData.data?.reassignControl && !liveTrackingData.data.reassignControl.canReassign && (
                                            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-amber-800 text-xs">
                                                <ShieldAlert size={18} className="shrink-0 text-amber-600" />
                                                <span className="font-bold">
                                                    {liveTrackingData.data.reassignControl.warningMessage ||
                                                        "The order is in transit or completed; reassigning this driver is locked."}
                                                </span>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Close Button */}
                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setIsTrackerModalOpen(false)}
                                        className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                                    >
                                        Close Tracker
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}