"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Package,
    Plus,
    Search,
    Filter,
    Eye,
    Loader2,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Bike,
    Clock,
    CheckCircle2,
    XCircle,
    Truck,
    MapPin,
    Calendar,
    AlertCircle
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Import Modals
import CreateOrder from './components/CreateOrder';
import OrderDetails from './components/OrderDetails';

// Import API Service
import PharmacyVendorAPI from '../../../../services/PharmacyVendorAPI';

// Image URL Resolver
export const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('blob:') || path.startsWith('http://') || path.startsWith('https://')) return path;
    const base = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://192.168.1.10:5002').replace(/\/+$/, '');
    const clean = path.replace(/^public\//, '').replace(/^\/+/, '');
    return `${base}/${clean}`;
};

export default function PharmacyDirectOrdersPage() {
    // --- Data States ---
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    // --- Search & Filters ---
    const [searchQuery, setSearchQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Placed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled'

    // --- Modals Control ---
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [viewOrderId, setViewOrderId] = useState(null);

    // --- 1. Fetch Paginated Direct Orders ---
    const fetchOrders = useCallback(async (pageNumber = 1, search = searchQuery, status = statusFilter) => {
        setLoading(true);
        try {
            const params = {
                page: pageNumber,
                limit: 15,
            };

            if (status && status !== 'All') {
                params.status = status;
            }
            if (search && search.trim()) {
                params.search = search.trim();
            }

            const res = await PharmacyVendorAPI.getPharmacyCreatedOrdersList(params);
            if (res && res.success) {
                setOrders(res.data || []);
                setPage(res.page || pageNumber);
                setTotalPages(res.pages || res.totalPages || 1);
                setTotalOrders(res.total || res.totalOrders || (res.data ? res.data.length : 0));
            } else {
                toast.error(res?.message || 'Failed to fetch direct orders');
            }
        } catch (err) {
            console.error('Fetch orders error:', err);
            toast.error(err.response?.data?.message || 'Error fetching store orders');
        } finally {
            setLoading(false);
            setSearching(false);
        }
    }, [searchQuery, statusFilter]);

    useEffect(() => {
        fetchOrders(1, searchQuery, statusFilter);
    }, [statusFilter]);

    // --- 2. Search Handler ---
    const handleSearchSubmit = (e) => {
        e?.preventDefault();
        setSearching(true);
        fetchOrders(1, searchQuery, statusFilter);
    };

    // Helper: Status Badges
    const renderStatusBadge = (status) => {
        switch (status) {
            case 'Placed':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-blue-50 text-blue-700 border border-blue-200">
                        <Clock size={12} /> Placed
                    </span>
                );
            case 'Packed':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-amber-50 text-amber-700 border border-amber-200">
                        <Package size={12} /> Packed
                    </span>
                );
            case 'Shipped':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                        <Truck size={12} /> Shipped
                    </span>
                );
            case 'Delivered':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 size={12} /> Delivered
                    </span>
                );
            case 'Cancelled':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle size={12} /> Cancelled
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {status || 'Unknown'}
                    </span>
                );
        }
    };

    return (
        <div className="min-h-screen text-slate-800 antialiased ">
            <Toaster position="top-right" />

            <div className="max-w-7xl mx-auto space-y-6">

                {/* --- HEADER SECTION --- */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100 shrink-0">
                            <Package size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                Store Direct Dispatch & Orders
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium">
                                Create walk-in/counter bookings, deduce live batch inventory, and assign dispatch couriers.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setStatusFilter('All');
                                fetchOrders(1, '', 'All');
                            }}
                            title="Refresh Orders"
                            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center shadow-sm active:scale-95 transition-all cursor-pointer"
                        >
                            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                        </button>

                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="px-4 py-2.5 rounded-xl bg-[#3d3f96] hover:bg-[#2d2f75] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-200 active:scale-95 transition-all cursor-pointer"
                        >
                            <Plus size={15} />
                            <span>Create Direct Order</span>
                        </button>
                    </div>
                </div>

                {/* --- TOOLBAR: SEARCH & STATUS PILLS --- */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col lg:flex-row items-center justify-between gap-4">

                    {/* Search Box */}
                    <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-96 flex items-center gap-2">
                        <div className="relative w-full">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search order ID, customer name, phone..."
                                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={searching}
                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer shrink-0"
                        >
                            {searching ? '...' : 'Search'}
                        </button>
                    </form>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
                        <span className="text-[10px] font-black uppercase text-slate-400 mr-1 flex items-center gap-1 shrink-0">
                            <Filter size={12} /> Status:
                        </span>
                        {['All', 'Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                            <button
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap active:scale-95 cursor-pointer ${statusFilter === st
                                        ? 'bg-[#3d3f96] text-white shadow-md shadow-indigo-100'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- ORDERS TABLE --- */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                                    <th className="py-3.5 px-5 min-w-[170px]">Order Info</th>
                                    <th className="py-3.5 px-5 min-w-[180px]">Customer</th>
                                    <th className="py-3.5 px-5 min-w-[130px]">Mode & Bill</th>
                                    <th className="py-3.5 px-5 min-w-[130px]">Order Status</th>
                                    <th className="py-3.5 px-5 min-w-[150px]">Driver Allocation</th>
                                    <th className="py-3.5 px-5 w-24 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center text-slate-400">
                                            <Loader2 className="animate-spin text-[#3d3f96] mx-auto mb-2" size={26} />
                                            <span className="font-black text-[11px] uppercase tracking-wider">
                                                Fetching Direct Orders...
                                            </span>
                                        </td>
                                    </tr>
                                ) : orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center text-slate-400">
                                            <Package size={36} className="mx-auto mb-2 text-slate-300" />
                                            <div className="font-bold text-slate-600 text-sm">No direct orders found</div>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                Create your first counter booking using the "Create Direct Order" button.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => {
                                        const orderTrackingId = order.orderId || order._id?.slice(-8).toUpperCase();
                                        const formattedDate = order.createdAt
                                            ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })
                                            : '--';

                                        const isAssigned = !!order.driverId || !!order.assignedDriver;

                                        return (
                                            <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">

                                                {/* 1. Order Code & Date */}
                                                <td className="py-3.5 px-5 align-top">
                                                    <div className="font-mono font-black text-slate-900 tracking-tight text-[13px]">
                                                        {orderTrackingId}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                                                        <Calendar size={12} />
                                                        {formattedDate}
                                                    </div>
                                                    {order.deliveryOTP && (
                                                        <span className="inline-block mt-1 font-mono text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-md">
                                                            OTP: {order.deliveryOTP}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 2. Customer Profile */}
                                                <td className="py-3.5 px-5 align-top">
                                                    <div className="font-bold text-slate-900">
                                                        {order.customerName || order.customer?.name || 'Walk-in Customer'}
                                                    </div>
                                                    <div className="text-[11px] font-mono text-slate-500 font-semibold mt-0.5">
                                                        {order.customerPhone || order.customer?.phone || '--'}
                                                    </div>
                                                    {order.collectionType === 'Home Delivery' && (
                                                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate max-w-[200px]">
                                                            <MapPin size={11} className="shrink-0" />
                                                            {order.deliveryAddress?.city || order.address?.city || 'Drop Location'}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 3. Collection Mode & Bill Amount */}
                                                <td className="py-3.5 px-5 align-top">
                                                    <div className="font-black text-slate-900 text-sm">
                                                        ₹{order.billSummary?.totalAmount ?? order.totalAmount ?? 0}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold mt-0.5">
                                                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-bold uppercase">
                                                            {order.paymentMethod || order.paymentInfo?.method || 'COD'}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="text-[11px] text-slate-600 font-medium">
                                                            {order.collectionType || 'Home Delivery'}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 4. Order Status Badge */}
                                                <td className="py-3.5 px-5 align-top">
                                                    {renderStatusBadge(order.status)}
                                                    <div className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                                                        {order.deliveryStatus || 'Pending'}
                                                    </div>
                                                </td>

                                                {/* 5. Driver Dispatch Status */}
                                                <td className="py-3.5 px-5 align-top">
                                                    {isAssigned ? (
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                                                                <Bike size={14} />
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-xs text-slate-800 line-clamp-1">
                                                                    {order.assignedDriver?.name || 'Driver Allocated'}
                                                                </span>
                                                                <span className="text-[10px] font-mono text-slate-400 font-semibold block">
                                                                    {order.assignedDriver?.vehicleNumber || 'Assigned'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase bg-amber-50 text-amber-700 border border-amber-200">
                                                            <AlertCircle size={11} /> Unassigned
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 6. Action */}
                                                <td className="py-3.5 px-5 align-top text-center">
                                                    <button
                                                        onClick={() => setViewOrderId(order._id || order.orderId)}
                                                        title="Inspect Order Details"
                                                        className="p-2 bg-slate-50 hover:bg-[#3d3f96]/10 text-slate-600 hover:text-[#3d3f96] border border-slate-200 rounded-xl transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
                                                    >
                                                        <Eye size={14} />
                                                        <span>View</span>
                                                    </button>
                                                </td>

                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer */}
                    {!loading && totalPages > 1 && (
                        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
                            <span>
                                Total <strong className="text-slate-800 font-bold">{totalOrders}</strong> direct orders
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => fetchOrders(page - 1)}
                                    className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="font-black text-slate-700">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    disabled={page >= totalPages}
                                    onClick={() => fetchOrders(page + 1)}
                                    className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* --- MOUNTED MODALS --- */}
                <CreateOrder
                    isOpen={isCreateOpen}
                    onClose={() => setIsCreateOpen(false)}
                    onSuccess={() => {
                        fetchOrders(1, '', 'All');
                    }}
                />

                <OrderDetails
                    orderId={viewOrderId}
                    isOpen={!!viewOrderId}
                    onClose={() => setViewOrderId(null)}
                    onOrderUpdated={() => {
                        fetchOrders(page, searchQuery, statusFilter);
                    }}
                />

            </div>
        </div>
    );
}