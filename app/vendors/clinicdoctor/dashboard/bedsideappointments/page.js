"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import {
    Stethoscope,
    BedDouble,
    HeartPulse,
    Activity,
    Clock,
    Calendar,
    Search,
    RefreshCw,
    Users,
    CheckCircle2,
    Clock3,
    XCircle,
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    Building2,
    Video,
    Home,
    Siren,
    AlertTriangle,
    DoorOpen,
    UserCheck,
    Check,
    ShieldAlert
} from 'lucide-react';

import ClinicDoctorAPI from '../../../../services/ClinicDoctorAPI';

export default function ClinicDoctorBedsideAppointmentsPage() {
    const router = useRouter();

    // Data & Pagination
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalDocs, setTotalDocs] = useState(0);

    // Filters & Tabs
    // Tabs: 'all' | 'pending' | 'accepted' | 'opd' | 'ipd' | 'emergency' | 'completed'
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [bedsideStatusFilter, setBedsideStatusFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('all');

    // Fetch paginated bedside appointments
    const fetchBedsideAppointments = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                limit: 15
            };

            // Map active tab to backend queries
            if (activeTab === 'pending') {
                params.bedsideStatus = 'Pending';
            } else if (activeTab === 'accepted') {
                params.bedsideStatus = 'Accepted';
            } else if (activeTab === 'opd') {
                params.category = 'OPD';
            } else if (activeTab === 'ipd') {
                params.category = 'IPD';
            } else if (activeTab === 'emergency') {
                params.category = 'EMERGENCY';
            } else if (activeTab === 'completed') {
                params.bedsideStatus = 'Completed';
            }

            // Dropdown overrides
            if (categoryFilter) params.category = categoryFilter;
            if (bedsideStatusFilter) params.bedsideStatus = bedsideStatusFilter;
            if (dateFilter && dateFilter !== 'all') params.date = dateFilter;
            if (searchQuery.trim()) params.search = searchQuery.trim();

            const response = await ClinicDoctorAPI.getClinicDoctorBedsideAppointments(params);

            if (response && response.success) {
                setAppointments(response.data || []);
                setTotalPages(response.totalPages || 1);
                setTotalDocs(response.totalDocs || 0);
            } else {
                setAppointments([]);
                toast.error(response?.message || 'Failed to load bedside appointments');
            }
        } catch (err) {
            console.error('Error retrieving bedside appointments:', err);
            toast.error(err?.response?.data?.message || err.message || 'Failed to fetch bedside appointments');
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab, categoryFilter, bedsideStatusFilter, dateFilter, searchQuery, currentPage]);

    useEffect(() => {
        fetchBedsideAppointments();
    }, [fetchBedsideAppointments]);

    // Handle Tab Switch
    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        setCurrentPage(1);
    };

    // Category-Based Navigation
    const handleNavigateToDetail = (item) => {
        if (!item?._id) {
            toast.error('Appointment ID not found');
            return;
        }

        const category = (item.categoryTag || item.bookingType || '').toUpperCase();

        if (category === 'IPD' || category === 'EMERGENCY' || category === 'ADMISSION') {
            router.push(`/vendors/clinicdoctor/dashboard/IPDAppointments/casedetail/${item._id}`);
        } else {
            router.push(`/vendors/clinicdoctor/dashboard/OPDAppointments/casedetail/${item._id}`);
        }
    };

    // Helper: Category Badges
    const getCategoryBadge = (tag = '') => {
        const upper = tag.toUpperCase();
        if (upper === 'EMERGENCY') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                    <Siren size={11} className="text-rose-600 animate-pulse" /> Emergency
                </span>
            );
        }
        if (upper === 'IPD' || upper === 'ADMISSION') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                    <BedDouble size={11} className="text-purple-600" /> IPD Ward
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                <Activity size={11} className="text-blue-600" /> OPD Visit
            </span>
        );
    };

    // Helper: Bedside Status Badge
    const getBedsideStatusBadge = (status = '') => {
        const lower = status.toLowerCase();
        if (lower === 'pending') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    <Clock3 size={11} /> Invitation Pending
                </span>
            );
        }
        if (lower === 'accepted' || lower === 'in-progress') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                    <CheckCircle2 size={11} /> Attending Bedside
                </span>
            );
        }
        if (lower === 'completed') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <Check size={11} /> Opinion Completed
                </span>
            );
        }
        if (lower === 'rejected') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                    <XCircle size={11} /> Invitation Declined
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                {status || 'Invited'}
            </span>
        );
    };

    // Helper: Priority Badge
    const getPriorityBadge = (priority = '') => {
        if (!priority) return null;
        const upper = priority.toUpperCase();
        if (upper === 'EMERGENCY') {
            return (
                <span className="text-[9px] font-black uppercase text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded">
                    Emergency
                </span>
            );
        }
        if (upper === 'URGENT') {
            return (
                <span className="text-[9px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                    Urgent
                </span>
            );
        }
        return (
            <span className="text-[9px] font-bold uppercase text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                Routine
            </span>
        );
    };

    return (
        <div className="min-h-screen text-slate-800 pb-16">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-7xl mx-auto space-y-5">
                {/* 1. Header Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div>
                        <span className="text-xs font-black uppercase tracking-wider text-teal-600">
                            Clinic Doctor Panel
                        </span>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5 mt-0.5">
                            <Users className="text-teal-600" size={26} />
                            Bedside &amp; Cross-Consultation Encounters
                        </h1>
                        <p className="text-xs text-slate-500 font-medium mt-1">
                            Inpatient, outpatient &amp; emergency cases where clinic colleagues have summoned your secondary bedside expertise
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchBedsideAppointments}
                        disabled={loading}
                        className="inline-flex items-center gap-2 self-start sm:self-auto text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-2xl transition border border-slate-200 cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin text-teal-600' : ''} />
                        <span>Sync Bedside</span>
                    </button>
                </div>

                {/* 2. Top Filter Pills */}
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none sm:flex-wrap">
                    {[
                        { id: 'all', label: 'All Bedside Calls', icon: Users, color: 'text-teal-600' },
                        { id: 'pending', label: 'Pending Invites', icon: Clock3, color: 'text-amber-600' },
                        { id: 'accepted', label: 'Attending / Active', icon: CheckCircle2, color: 'text-emerald-600' },
                        { id: 'ipd', label: 'IPD Ward Stays', icon: BedDouble, color: 'text-purple-600' },
                        { id: 'opd', label: 'OPD Encounters', icon: Stethoscope, color: 'text-blue-600' },
                        { id: 'emergency', label: 'Code Red Emergencies', icon: Siren, color: 'text-rose-600' },
                        { id: 'completed', label: 'Past Completed', icon: Check, color: 'text-slate-600' }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const isSelected = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => handleTabChange(tab.id)}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-bold transition whitespace-nowrap cursor-pointer shadow-xs ${isSelected
                                    ? 'bg-teal-600 text-white border-teal-600 shadow-teal-100 ring-2 ring-teal-500/20'
                                    : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
                                    }`}
                            >
                                <Icon size={14} className={isSelected ? 'text-white' : tab.color} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 3. Filter & Search Bar */}
                <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
                    <div className="sm:col-span-5 relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by patient, phone, booking ID, ward/bed, clinical request..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                        />
                    </div>

                    <div className="sm:col-span-3">
                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition cursor-pointer"
                        >
                            <option value="">All Categories</option>
                            <option value="OPD">OPD Consultations</option>
                            <option value="IPD">IPD Inpatient Admissions</option>
                            <option value="EMERGENCY">Emergency Triage</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <select
                            value={bedsideStatusFilter}
                            onChange={(e) => {
                                setBedsideStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition cursor-pointer"
                        >
                            <option value="">All Bedside Statuses</option>
                            <option value="Pending">Pending Invitation</option>
                            <option value="Accepted">Accepted / Active</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <select
                            value={dateFilter}
                            onChange={(e) => {
                                setDateFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition cursor-pointer"
                        >
                            <option value="all">All Dates</option>
                            <option value="today">Today Only</option>
                        </select>
                    </div>
                </div>

                {/* 4. Bedside Appointments Table */}
                {loading ? (
                    <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center flex flex-col items-center justify-center shadow-sm">
                        <RefreshCw className="animate-spin text-teal-600 mb-3" size={32} />
                        <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                            Retrieving Bedside Care Roster...
                        </span>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center flex flex-col items-center justify-center shadow-sm space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                            <Users size={26} />
                        </div>
                        <h3 className="text-sm font-black text-slate-800">No Bedside Consultations Found</h3>
                        <p className="text-xs text-slate-400 max-w-sm">
                            You have no pending or active bedside specialist invitations matching this criteria.
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-black uppercase tracking-wider text-slate-400">
                                        <th className="py-3.5 px-5">Case Ref &amp; Dept</th>
                                        <th className="py-3.5 px-5">Bedside Status &amp; Priority</th>
                                        <th className="py-3.5 px-5">Invited By (Primary Doctor)</th>
                                        <th className="py-3.5 px-5">Patient Dossier</th>
                                        <th className="py-3.5 px-5">Bed Location &amp; Request Reason</th>
                                        <th className="py-3.5 px-5 text-right">Dossier</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs font-medium">
                                    {appointments.map((item) => {
                                        const patient = item?.patient || {};
                                        const bedside = item?.bedsideDetails || {};
                                        const primaryDoc = item?.primaryDoctor || {};
                                        const category = (item.categoryTag || item.bookingType || '').toUpperCase();
                                        const isIpdOrEmergency = category === 'IPD' || category === 'EMERGENCY' || category === 'ADMISSION';

                                        return (
                                            <tr
                                                key={item._id}
                                                onClick={() => handleNavigateToDetail(item)}
                                                className="hover:bg-teal-50/30 transition cursor-pointer group"
                                            >
                                                {/* Booking Ref & Category */}
                                                <td className="py-4 px-5 align-top">
                                                    <div className="space-y-1.5">
                                                        <span className="font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg text-[11px] block w-fit">
                                                            {item.bookingId}
                                                        </span>
                                                        <div>{getCategoryBadge(item.categoryTag || item.bookingType)}</div>
                                                        {item.isReferredCase && (
                                                            <span className="text-[9px] font-bold text-slate-400 block">
                                                                Referred Case
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Bedside Invitation Status & Priority */}
                                                <td className="py-4 px-5 align-top">
                                                    <div className="space-y-1.5">
                                                        <div>{getBedsideStatusBadge(bedside.status)}</div>
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            {getPriorityBadge(bedside.priority)}
                                                            <span className="text-[10px] text-slate-500 font-bold">
                                                                {bedside.roleType || 'Secondary Doctor'}
                                                            </span>
                                                        </div>
                                                        {bedside.patientConditionAtRequest && (
                                                            <span className="text-[10px] text-slate-400 block">
                                                                Condition: <strong className="text-slate-600">{bedside.patientConditionAtRequest}</strong>
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Primary Inviting Doctor */}
                                                <td className="py-4 px-5 align-top">
                                                    {primaryDoc._id ? (
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center font-bold text-teal-800 text-xs shrink-0 overflow-hidden">
                                                                {primaryDoc.profileImage ? (
                                                                    <img
                                                                        src={primaryDoc.profileImage}
                                                                        alt=""
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <span>Dr</span>
                                                                )}
                                                            </div>
                                                            <div className="truncate max-w-[150px]">
                                                                <strong className="text-slate-900 block font-bold text-xs truncate">
                                                                    {primaryDoc.name}
                                                                </strong>
                                                                <span className="text-[10px] text-slate-500 font-semibold block truncate">
                                                                    {primaryDoc.speciality || 'Primary Attending'}
                                                                </span>
                                                                {primaryDoc.cabinNumber && (
                                                                    <span className="text-[9px] text-slate-400 font-mono block">
                                                                        {primaryDoc.cabinNumber}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-slate-400 italic">Primary Attending</span>
                                                    )}
                                                </td>

                                                {/* Patient Dossier */}
                                                <td className="py-4 px-5 align-top">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs shrink-0 overflow-hidden">
                                                            {patient.profilePic ? (
                                                                <img
                                                                    src={patient.profilePic}
                                                                    alt=""
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                patient.name?.charAt(0) || 'P'
                                                            )}
                                                        </div>
                                                        <div>
                                                            <strong className="text-slate-900 block font-bold text-xs">
                                                                {patient.name || 'Anonymous Patient'}
                                                            </strong>
                                                            <span className="text-[11px] text-slate-400 font-semibold block">
                                                                {patient.gender ? `${patient.gender}, ` : ''}
                                                                {patient.age ? `${patient.age} Yrs` : ''}
                                                            </span>
                                                            <span className="text-[10px] text-slate-500 font-mono">
                                                                {patient.phone}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Ward/Bed Location & Request Reason */}
                                                <td className="py-4 px-5 max-w-xs align-top">
                                                    <div className="space-y-1.5">
                                                        {item.wardName ? (
                                                            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-purple-50/70 border border-purple-200/70 text-purple-900 font-bold text-[11px]">
                                                                <BedDouble size={13} className="text-purple-600 shrink-0" />
                                                                <span className="truncate">{item.wardName}</span>
                                                                <span className="font-mono text-purple-700">({item.bedNumber || 'Bed TBD'})</span>
                                                            </div>
                                                        ) : (
                                                            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-800 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
                                                                <Calendar size={11} className="text-indigo-600" />
                                                                <span>{item.appointmentDate || 'Today'}</span>
                                                                <span className="text-slate-300">•</span>
                                                                <span>{item.appointmentTime || 'N/A'}</span>
                                                            </div>
                                                        )}

                                                        <p
                                                            className="text-[11px] text-slate-600 font-medium line-clamp-2"
                                                            title={bedside.requestReason || item.reasonForVisit}
                                                        >
                                                            {bedside.requestReason ? (
                                                                <span>
                                                                    <strong className="text-teal-950 font-bold">Call Reason:</strong> {bedside.requestReason}
                                                                </span>
                                                            ) : (
                                                                item.reasonForVisit || 'Bedside evaluation requested'
                                                            )}
                                                        </p>
                                                    </div>
                                                </td>

                                                {/* Action View */}
                                                <td className="py-4 px-5 text-right align-top">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleNavigateToDetail(item);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 group-hover:bg-teal-600 text-slate-700 group-hover:text-white transition shadow-2xs border border-slate-200/80 group-hover:border-teal-600 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                                    >
                                                        <span>{isIpdOrEmergency ? 'Ward Case' : 'OPD Case'}</span>
                                                        <ArrowUpRight size={13} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Strip */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-100 text-xs">
                                <span className="text-slate-500 font-medium">
                                    Page <strong className="text-slate-900 font-bold">{currentPage}</strong> of{' '}
                                    <strong className="text-slate-900 font-bold">{totalPages}</strong> ({totalDocs} Total)
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                                    >
                                        <ChevronLeft size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={currentPage >= totalPages}
                                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                        className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}