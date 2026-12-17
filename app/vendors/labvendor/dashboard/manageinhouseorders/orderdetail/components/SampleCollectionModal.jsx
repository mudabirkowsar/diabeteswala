"use client";

import React, { useState, useEffect } from 'react';
import { FlaskConical, Plus, Trash2, RefreshCw, X } from 'lucide-react';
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

export default function SampleCollectionModal({
    isOpen,
    onClose,
    isSampleCollected = false,
    initialRows = [{ nameOfTest: '', Vial: '', sampleQuantity: '' }],
    initialNotes = '',
    submitting = false,
    onConfirm
}) {
    const [rows, setRows] = useState(initialRows);
    const [notes, setNotes] = useState(initialNotes);

    useEffect(() => {
        if (isOpen) {
            setRows(
                initialRows?.length > 0
                    ? initialRows
                    : [{ nameOfTest: '', Vial: '', sampleQuantity: '' }]
            );
            setNotes(initialNotes || '');
        }
    }, [isOpen, initialRows, initialNotes]);

    if (!isOpen) return null;

    const handleRowChange = (index, field, value) => {
        setRows((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });
    };

    const handleAddRow = () => {
        setRows((prev) => [...prev, { nameOfTest: '', Vial: '', sampleQuantity: '' }]);
    };

    const handleRemoveRow = (index) => {
        setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!Array.isArray(rows) || rows.length === 0) {
            toast.error('Please add at least one sample detail.');
            return;
        }

        const cleaned = rows.map((r) => ({
            nameOfTest: (r.nameOfTest || '').trim(),
            Vial: (r.Vial || '').trim(),
            sampleQuantity: (r.sampleQuantity || '').trim()
        }));

        for (let i = 0; i < cleaned.length; i++) {
            const row = cleaned[i];
            if (!row.nameOfTest || !row.Vial || !row.sampleQuantity) {
                toast.error(
                    `Sample #${i + 1}: Test Name, Vial Type, and Sample Quantity are all required before marking collected.`
                );
                return;
            }
        }

        await onConfirm({
            isSampleCollected: true,
            status: 'Sample-Collected',
            nameOfTest: cleaned.map((s) => s.nameOfTest).join(', '),
            Vial: cleaned.map((s) => s.Vial).join(', '),
            sampleQuantity: cleaned.map((s) => s.sampleQuantity).join(', '),
            sampleDetails: cleaned,
            notes: notes.trim() || 'Sample collected at Clinic Lab'
        });
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <datalist id="sample-modal-vial-suggestions">
                {COMMON_VIAL_TYPES.map((v) => (
                    <option key={v} value={v} />
                ))}
            </datalist>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-purple-700">
                        <FlaskConical size={20} />
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                {isSampleCollected
                                    ? 'Update Collected Sample Details'
                                    : 'Complete Sample Collection Details'}
                            </h3>
                            <p className="text-[11px] text-slate-500">
                                Fill in Test Name, Vial / Tube Type, and Sample Quantity before marking collection
                                complete.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Multi-sample rows */}
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                            Specimen / Vial Breakdown *
                        </span>
                        <button
                            type="button"
                            onClick={handleAddRow}
                            className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                            <Plus size={13} />
                            Add Sample / Vial
                        </button>
                    </div>

                    {rows.map((row, idx) => (
                        <div
                            key={idx}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 items-end"
                        >
                            <div className="sm:col-span-5">
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Test / Sample Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Complete Blood Count (CBC)"
                                    value={row.nameOfTest}
                                    onChange={(e) => handleRowChange(idx, 'nameOfTest', e.target.value)}
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                />
                            </div>

                            <div className="sm:col-span-4">
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Vial / Tube Type *
                                </label>
                                <input
                                    type="text"
                                    required
                                    list="sample-modal-vial-suggestions"
                                    placeholder="e.g. EDTA (Lavender Top)"
                                    value={row.Vial}
                                    onChange={(e) => handleRowChange(idx, 'Vial', e.target.value)}
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    Quantity *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. 3 ml"
                                    value={row.sampleQuantity}
                                    onChange={(e) => handleRowChange(idx, 'sampleQuantity', e.target.value)}
                                    className="w-full text-xs font-bold p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-600"
                                />
                            </div>

                            <div className="sm:col-span-1 flex justify-end">
                                <button
                                    type="button"
                                    disabled={rows.length <= 1}
                                    onClick={() => handleRemoveRow(idx)}
                                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Remove sample row"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Notes */}
                <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                        Collection Notes
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. Sample labeled and sent to biochemistry desk"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-600"
                    />
                </div>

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
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-700 text-white hover:bg-purple-800 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                        {submitting && <RefreshCw size={13} className="animate-spin" />}
                        {isSampleCollected ? 'Save Sample Details' : 'Confirm & Mark Sample Collected'}
                    </button>
                </div>
            </form>
        </div>
    );
}