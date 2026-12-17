"use client";

import React, { useState, useEffect } from 'react';
import {
    Calendar,
    Building2,
    Home,
    FlaskConical,
    Droplet,
    Plus,
    Trash2,
    MapPin,
    RefreshCw,
    X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const COMMON_VIAL_TYPES = [
    'EDTA (Lavender Top)',
    'SST (Yellow Top)',
    'Plain (Red Top)',
    'Sodium Fluoride (Grey Top)',
    'Sodium Citrate (Blue Top)',
    'Heparin (Green Top)',
    'Sterile Urine Container',
    'Sterile Swab / Container'
];

const DEFAULT_FORM = {
    collectionMode: 'Scheduled-Later',
    collectionType: 'clinicVisit',
    scheduledDate: '',
    scheduledTime: '09:00 AM - 10:00 AM',
    sampleAtHomeCharge: 0,
    rapidReportCharge: 0,
    isRapidReport: false,
    phlebotomistId: '',
    notes: '',
    sampleDetails: [{ nameOfTest: '', Vial: '', sampleQuantity: '' }],
    address: {
        name: '',
        phone: '',
        houseNo: '',
        sector: '',
        landmark: '',
        city: '',
        state: '',
        country: 'India',
        pincode: '',
        addressType: 'Home'
    }
};

export default function ScheduleCollectionModal({
    isOpen,
    onClose,
    initialData,
    phlebotomistsList = [],
    submitting = false,
    onConfirm
}) {
    const [form, setForm] = useState(DEFAULT_FORM);

    useEffect(() => {
        if (isOpen && initialData) {
            setForm({
                ...DEFAULT_FORM,
                ...initialData,
                sampleDetails:
                    initialData.sampleDetails?.length > 0
                        ? initialData.sampleDetails
                        : [{ nameOfTest: '', Vial: '', sampleQuantity: '' }],
                address: {
                    ...DEFAULT_FORM.address,
                    ...(initialData.address || {})
                }
            });
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSampleRowChange = (index, field, value) => {
        setForm((prev) => {
            const nextRows = [...prev.sampleDetails];
            nextRows[index] = { ...nextRows[index], [field]: value };
            return { ...prev, sampleDetails: nextRows };
        });
    };

    const handleAddSampleRow = () => {
        setForm((prev) => ({
            ...prev,
            sampleDetails: [...prev.sampleDetails, { nameOfTest: '', Vial: '', sampleQuantity: '' }]
        }));
    };

    const handleRemoveSampleRow = (index) => {
        setForm((prev) => ({
            ...prev,
            sampleDetails:
                prev.sampleDetails.length > 1
                    ? prev.sampleDetails.filter((_, i) => i !== index)
                    : prev.sampleDetails
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const isImmediate = form.collectionMode === 'Sample-Collected';
        const isHome = !isImmediate && form.collectionType === 'homeCollection';

        if (isHome && (!form.address.houseNo || !form.address.city || !form.address.phone)) {
            toast.error('House No, City, and Phone Number are required for Home Sample Collection.');
            return;
        }

        const payload = {
            collectionMode: form.collectionMode,
            notes: form.notes,
            rapidReportCharge: form.isRapidReport ? Number(form.rapidReportCharge) || 0 : 0,
            isRapidReport: Boolean(form.isRapidReport)
        };

        if (isImmediate) {
            if (!Array.isArray(form.sampleDetails) || form.sampleDetails.length === 0) {
                toast.error('Please add at least one sample detail.');
                return;
            }

            const cleaned = form.sampleDetails.map((r) => ({
                nameOfTest: (r.nameOfTest || '').trim(),
                Vial: (r.Vial || '').trim(),
                sampleQuantity: (r.sampleQuantity || '').trim()
            }));

            for (let i = 0; i < cleaned.length; i++) {
                if (!cleaned[i].nameOfTest || !cleaned[i].Vial || !cleaned[i].sampleQuantity) {
                    toast.error(
                        `Sample #${i + 1}: Test Name, Vial Type, and Sample Quantity are all required before marking collected.`
                    );
                    return;
                }
            }

            payload.collectionType = 'clinicVisit';
            payload.sampleAtHomeCharge = 0;
            payload.sampleDetails = cleaned;
            payload.nameOfTest = cleaned.map((s) => s.nameOfTest).join(', ');
            payload.Vial = cleaned.map((s) => s.Vial).join(', ');
            payload.sampleQuantity = cleaned.map((s) => s.sampleQuantity).join(', ');
        } else {
            payload.collectionType = form.collectionType;
            payload.scheduledDate = form.scheduledDate;
            payload.scheduledTime = form.scheduledTime;

            if (form.collectionType === 'homeCollection') {
                payload.sampleAtHomeCharge = Number(form.sampleAtHomeCharge) || 0;
                if (form.phlebotomistId) {
                    payload.phlebotomistId = form.phlebotomistId;
                }
                payload.collectionAddress = {
                    name: form.address.name,
                    phone: form.address.phone,
                    houseNo: form.address.houseNo,
                    sector: form.address.sector,
                    landmark: form.address.landmark,
                    city: form.address.city,
                    state: form.address.state,
                    country: form.address.country || 'India',
                    pincode: form.address.pincode,
                    addressType: form.address.addressType || 'Home'
                };
            } else {
                payload.sampleAtHomeCharge = 0;
            }
        }

        await onConfirm(payload);
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <datalist id="schedule-modal-vial-suggestions">
                {COMMON_VIAL_TYPES.map((v) => (
                    <option key={v} value={v} />
                ))}
            </datalist>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#3d3f96]">
                        <Calendar size={20} />
                        <h3 className="text-base font-black text-slate-900">Schedule Sample Collection</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Mode & Type Selection */}
                <div className="grid grid-cols-3 gap-2.5">
                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({
                                ...prev,
                                collectionMode: 'Scheduled-Later',
                                collectionType: 'clinicVisit',
                                sampleAtHomeCharge: 0
                            }))
                        }
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${form.collectionMode === 'Scheduled-Later' && form.collectionType === 'clinicVisit'
                                ? 'border-[#3d3f96] bg-indigo-50 text-[#3d3f96]'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <Building2 size={16} />
                        Clinic Lab Visit
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({
                                ...prev,
                                collectionMode: 'Scheduled-Later',
                                collectionType: 'homeCollection',
                                sampleAtHomeCharge: prev.sampleAtHomeCharge || 150
                            }))
                        }
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${form.collectionMode === 'Scheduled-Later' && form.collectionType === 'homeCollection'
                                ? 'border-[#3d3f96] bg-indigo-50 text-[#3d3f96]'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <Home size={16} />
                        Home Collection
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({
                                ...prev,
                                collectionMode: 'Sample-Collected',
                                collectionType: 'clinicVisit',
                                sampleAtHomeCharge: 0
                            }))
                        }
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${form.collectionMode === 'Sample-Collected'
                                ? 'border-purple-600 bg-purple-50 text-purple-700'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <FlaskConical size={16} />
                        Collected Now
                    </button>
                </div>

                {/* Date & Time Slot (Only when Scheduled-Later) */}
                {form.collectionMode === 'Scheduled-Later' && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <div>
                            <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                Scheduled Date
                            </label>
                            <input
                                type="date"
                                required
                                value={form.scheduledDate}
                                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                                className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                            />
                        </div>

                        <div>
                            <label className="text-[11px] font-bold text-slate-500 block mb-1">Time Slot</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. 09:00 AM - 10:00 AM"
                                value={form.scheduledTime}
                                onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                                className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                            />
                        </div>
                    </div>
                )}

                {/* SAMPLE / VIAL / QUANTITY DETAILS (Only when Collected Now / Sample-Collected) */}
                {form.collectionMode === 'Sample-Collected' && (
                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                                <Droplet size={14} className="text-purple-700" />
                                Sample, Vial & Quantity (Required *)
                            </span>
                            <button
                                type="button"
                                onClick={handleAddSampleRow}
                                className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                                <Plus size={13} />
                                Add Row
                            </button>
                        </div>

                        {form.sampleDetails.map((row, idx) => (
                            <div
                                key={idx}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 items-end"
                            >
                                <div className="sm:col-span-5">
                                    <label className="text-[10px] font-bold text-slate-500 block mb-1">
                                        Test Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Complete Blood Count (CBC)"
                                        value={row.nameOfTest}
                                        onChange={(e) => handleSampleRowChange(idx, 'nameOfTest', e.target.value)}
                                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                    />
                                </div>

                                <div className="sm:col-span-4">
                                    <label className="text-[10px] font-bold text-slate-500 block mb-1">
                                        Vial Type *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        list="schedule-modal-vial-suggestions"
                                        placeholder="e.g. EDTA (Lavender Top)"
                                        value={row.Vial}
                                        onChange={(e) => handleSampleRowChange(idx, 'Vial', e.target.value)}
                                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Qty *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="3 ml"
                                        value={row.sampleQuantity}
                                        onChange={(e) => handleSampleRowChange(idx, 'sampleQuantity', e.target.value)}
                                        className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                    />
                                </div>

                                <div className="sm:col-span-1 flex justify-end">
                                    <button
                                        type="button"
                                        disabled={form.sampleDetails.length <= 1}
                                        onClick={() => handleRemoveSampleRow(idx)}
                                        className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* PATIENT ADDRESS SECTION (Required for homeCollection) */}
                {form.collectionMode === 'Scheduled-Later' && form.collectionType === 'homeCollection' && (
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-600">
                            <MapPin size={14} className="text-[#3d3f96]" />
                            Patient Home Collection Address
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Contact Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.address.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, name: e.target.value }
                                        })
                                    }
                                    placeholder="Patient or Contact Name"
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Phone Number
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.address.phone}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, phone: e.target.value }
                                        })
                                    }
                                    placeholder="10-digit phone"
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    House / Flat No.
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.address.houseNo}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, houseNo: e.target.value }
                                        })
                                    }
                                    placeholder="e.g. Flat 402, Building A"
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Sector / Area / Locality
                                </label>
                                <input
                                    type="text"
                                    value={form.address.sector}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, sector: e.target.value }
                                        })
                                    }
                                    placeholder="e.g. Sector 70"
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">Landmark</label>
                                <input
                                    type="text"
                                    value={form.address.landmark}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, landmark: e.target.value }
                                        })
                                    }
                                    placeholder="Near Park"
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">City</label>
                                <input
                                    type="text"
                                    required
                                    value={form.address.city}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, city: e.target.value }
                                        })
                                    }
                                    placeholder="City"
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">State</label>
                                <input
                                    type="text"
                                    value={form.address.state}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, state: e.target.value }
                                        })
                                    }
                                    placeholder="State"
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">Pincode</label>
                                <input
                                    type="text"
                                    required
                                    value={form.address.pincode}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: { ...form.address, pincode: e.target.value }
                                        })
                                    }
                                    placeholder="6 digits"
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>
                        </div>

                        {/* Home Visit Charge & Phlebotomist */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Home Collection Fee (₹)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={form.sampleAtHomeCharge}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            sampleAtHomeCharge: Number(e.target.value) || 0
                                        })
                                    }
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Assign Phlebotomist
                                </label>
                                <select
                                    value={form.phlebotomistId}
                                    onChange={(e) => setForm({ ...form, phlebotomistId: e.target.value })}
                                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                                >
                                    <option value="">-- Assign Later --</option>
                                    {phlebotomistsList.map((phleb) => (
                                        <option key={phleb._id} value={phleb._id}>
                                            {phleb.name} ({phleb.vehicleNumber || 'Bike'})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Rapid Report Option */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.isRapidReport}
                            onChange={(e) => setForm({ ...form, isRapidReport: e.target.checked })}
                            className="w-4 h-4 text-[#3d3f96] rounded"
                        />
                        <span>Apply Rapid Report Surcharge</span>
                    </label>

                    {form.isRapidReport && (
                        <input
                            type="number"
                            min="0"
                            placeholder="Fee (₹)"
                            value={form.rapidReportCharge}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    rapidReportCharge: Number(e.target.value) || 0
                                })
                            }
                            className="w-24 text-xs font-bold p-1.5 rounded-lg border border-slate-200 text-right"
                        />
                    )}
                </div>

                {/* Scheduling Remarks */}
                <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Scheduling Remarks
                    </label>
                    <input
                        type="text"
                        placeholder="Remarks for patient or phlebotomist..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3d3f96]"
                    />
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-[#3d3f96] text-white hover:bg-[#343580] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        {submitting && <RefreshCw size={13} className="animate-spin" />}
                        {form.collectionMode === 'Sample-Collected'
                            ? 'Confirm & Mark Collected'
                            : 'Confirm & Save'}
                    </button>
                </div>
            </form>
        </div>
    );
}