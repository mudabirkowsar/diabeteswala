"use client";

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Pill, X, Search, Plus, Trash2, Building2, RefreshCw } from 'lucide-react';
import ClinicDoctorAPI from '../../../../../../services/ClinicDoctorAPI';

const normalizeMedicine = (m) => ({
    medicineId: m.medicineId || null,
    name: m.name || '',
    isCustomGeneric: Boolean(m.isCustomGeneric || !m.medicineId),
    genericComposition: m.genericComposition || '',
    strength: m.strength || '',
    frequency: m.frequency || m.time || 'b.d. (Twice a day)',
    doseInterval: m.doseInterval || m.dose || '1-0-1',
    duration: m.duration || '5 Days',
    quantity: m.quantity ?? 1,
    dispenseQuantity: m.dispenseQuantity || '10 Tablets',
    administrationTiming: m.administrationTiming || m.instructions || 'p.c. (After meals)',
    timeSchedule: m.timeSchedule || {
        morning: true,
        afternoon: false,
        evening: false,
        night: true,
        mealRelation: 'After Meal',
        customTimes: ['09:00 AM', '09:00 PM']
    }
});

export default function AddMedicines({
    isOpen,
    onClose,
    appointmentId,
    initialPrescription = null,
    isBedsideDoctor = false, // <-- Flag to identify bedside specialist
    onSuccess
}) {
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    // Clinical Summary State
    const [chiefComplaints, setChiefComplaints] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [doctorSuggestions, setDoctorSuggestions] = useState('');
    const [advisedInvestigations, setAdvisedInvestigations] = useState('');
    const [adviceGiven, setAdviceGiven] = useState('');
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [nextAppointment, setNextAppointment] = useState('');
    const [sendToPharmacyImmediately, setSendToPharmacyImmediately] = useState(true);
    const [pharmacyDeliveryNote, setPharmacyDeliveryNote] = useState('Deliver to patient bed in Observation Ward');

    // Selected Medicines Queue
    const [prescribedMedicines, setPrescribedMedicines] = useState([]);

    // Sync/Reset form whenever modal opens
    useEffect(() => {
        if (!isOpen) return;

        setSearchQuery('');
        setSearchResults([]);

        // IF OPENED BY BEDSIDE DOCTOR -> ALWAYS START WITH CLEAN EMPTY SLATE
        if (isBedsideDoctor) {
            setChiefComplaints('');
            setDiagnosis('');
            setDoctorSuggestions('');
            setAdvisedInvestigations('');
            setAdviceGiven('');
            setSpecialInstructions('');
            setNextAppointment('');
            setPrescribedMedicines([]);
            setPharmacyDeliveryNote('Bedside specialist consultation Rx - deliver to patient in Observation Ward');
            return;
        }

        // IF PRIMARY DOCTOR -> Populate existing prescription if available
        if (initialPrescription) {
            setChiefComplaints(initialPrescription.chiefComplaints || '');
            setDiagnosis(
                Array.isArray(initialPrescription.diagnosis)
                    ? initialPrescription.diagnosis.join(', ')
                    : initialPrescription.diagnosis || ''
            );
            setDoctorSuggestions(initialPrescription.doctorSuggestions || '');
            setAdvisedInvestigations(initialPrescription.advisedInvestigations || '');
            setAdviceGiven(initialPrescription.adviceGiven || '');
            setSpecialInstructions(initialPrescription.specialInstructions || '');
            setNextAppointment(initialPrescription.nextAppointment || '');
            setPrescribedMedicines(
                Array.isArray(initialPrescription.medicines)
                    ? initialPrescription.medicines.map(normalizeMedicine)
                    : []
            );
        } else {
            setChiefComplaints('');
            setDiagnosis('');
            setDoctorSuggestions('');
            setAdvisedInvestigations('');
            setAdviceGiven('');
            setSpecialInstructions('');
            setNextAppointment('');
            setPrescribedMedicines([]);
        }
    }, [initialPrescription, isBedsideDoctor, isOpen]);

    // Live Database Catalog Search
    useEffect(() => {
        if (!isOpen || !searchQuery.trim() || searchQuery.length < 2) {
            setSearchResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setSearchLoading(true);
            try {
                const res = await ClinicDoctorAPI.getIpdMedicinesCatalog({
                    search: searchQuery.trim(),
                    limit: 10
                });
                if (res && res.success) {
                    setSearchResults(res.data || []);
                }
            } catch (err) {
                console.error("Error fetching IPD medicine catalog:", err);
            } finally {
                setSearchLoading(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, isOpen]);

    if (!isOpen) return null;

    const handleAddMedicineFromCatalog = (item) => {
        const newMed = {
            medicineId: item._id,
            name: item.name || '',
            genericComposition: item.saltComposition || '',
            strength: item.strength || '',
            frequency: 'b.d. (Twice a day)',
            doseInterval: '1-0-1',
            duration: '5 Days',
            quantity: 1,
            dispenseQuantity: '10 Tablets',
            administrationTiming: 'p.c. (After meals)',
            timeSchedule: {
                morning: true,
                afternoon: false,
                evening: false,
                night: true,
                mealRelation: 'After Meal',
                customTimes: ['09:00 AM', '09:00 PM']
            }
        };
        setPrescribedMedicines((prev) => [...prev, newMed]);
        setSearchQuery('');
        setSearchResults([]);
    };

    const handleAddCustomMedicine = () => {
        const newMed = {
            medicineId: null,
            name: '',
            isCustomGeneric: true,
            genericComposition: '',
            strength: '',
            frequency: 'b.d. (Twice a day)',
            doseInterval: '1-0-1',
            duration: '5 Days',
            quantity: 1,
            dispenseQuantity: '10 Tablets',
            administrationTiming: 'p.c. (After meals)',
            timeSchedule: {
                morning: true,
                afternoon: false,
                evening: false,
                night: true,
                mealRelation: 'After Meal',
                customTimes: ['09:00 AM', '09:00 PM']
            }
        };
        setPrescribedMedicines((prev) => [...prev, newMed]);
    };

    const handleUpdateMedicineField = (index, field, value) => {
        setPrescribedMedicines((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleToggleSchedule = (index, slot) => {
        setPrescribedMedicines((prev) => {
            const updated = [...prev];
            const currentSched = updated[index].timeSchedule || {};
            updated[index] = {
                ...updated[index],
                timeSchedule: {
                    ...currentSched,
                    [slot]: !currentSched[slot]
                }
            };
            return updated;
        });
    };

    const handleRemoveMedicine = (index) => {
        setPrescribedMedicines((prev) => prev.filter((_, i) => i !== index));
    };

    // Submit IPD Prescription & Dispatch to Pharmacy
    const handleSaveAndPrescribe = async (e) => {
        e.preventDefault();
        if (prescribedMedicines.length === 0) {
            toast.error("Please add at least one medication to prescribe");
            return;
        }

        const hasEmptyName = prescribedMedicines.some((m) => !m.name || !m.name.trim());
        if (hasEmptyName) {
            toast.error("Every medication must have a valid medicine name");
            return;
        }

        setSubmitting(true);
        try {
            const cleanedMedicines = prescribedMedicines.map((m) => ({
                ...m,
                name: m.name.trim()
            }));

            const payload = {
                chiefComplaints: chiefComplaints.trim(),
                diagnosis: diagnosis.split(',').map((s) => s.trim()).filter(Boolean),
                doctorSuggestions: doctorSuggestions.trim(),
                advisedInvestigations: advisedInvestigations.trim(),
                adviceGiven: adviceGiven.trim(),
                specialInstructions: specialInstructions.trim(),
                nextAppointment: nextAppointment.trim(),
                medicines: cleanedMedicines
            };

            const rxRes = await ClinicDoctorAPI.prescribeIpdPatient(appointmentId, payload);

            if (rxRes && rxRes.success) {
                toast.success(rxRes.message || "IPD Prescription saved successfully!");

                const createdPrescriptionId =
                    rxRes.prescriptionId || rxRes.data?.prescription?._id || rxRes.data?._id;

                if (sendToPharmacyImmediately && createdPrescriptionId) {
                    try {
                        const pharmacyPayload = {
                            prescriptionId: createdPrescriptionId,
                            notes: pharmacyDeliveryNote.trim() || "Deliver to patient in ward",
                            medicines: cleanedMedicines.map((m) => ({
                                medicineId: m.medicineId,
                                name: m.name,
                                strength: m.strength,
                                doseInterval: m.doseInterval,
                                frequency: m.frequency,
                                duration: m.duration,
                                quantity: Math.max(1, Number(m.quantity) || 1),
                                dispenseQuantity: m.dispenseQuantity,
                                administrationTiming: m.administrationTiming,
                                timeSchedule: m.timeSchedule
                            }))
                        };
                        const pRes = await ClinicDoctorAPI.sendIpdPrescriptionToPharmacy(appointmentId, pharmacyPayload);
                        if (pRes && pRes.success) {
                            toast.success("Medicines forwarded to Clinic Pharmacy for ward delivery!");
                        }
                    } catch (pErr) {
                        console.error("Pharmacy forward failed:", pErr);
                        toast.error("Prescription saved, but pharmacy forwarding had an issue.");
                    }
                }

                if (onSuccess) onSuccess();
                onClose();
            } else {
                toast.error(rxRes?.message || "Failed to save IPD prescription");
            }
        } catch (err) {
            console.error("Error creating IPD prescription:", err);
            toast.error(err?.response?.data?.message || err.message || "Failed to prescribe");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl border border-slate-100 shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
                            <Pill size={20} />
                        </div>
                        <div>
                            <h3 className="text-base font-black text-slate-900">
                                {isBedsideDoctor ? 'Bedside Specialist Posology & Rx' : 'Ward Posology & Inpatient Rx'}
                            </h3>
                            <p className="text-xs text-slate-400 font-medium">
                                {isBedsideDoctor
                                    ? 'Prescribe specialist consultation medicines & send to Clinic Pharmacy'
                                    : 'Prescribe bedside medicines, intake schedules & dispatch to Clinic Pharmacy'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSaveAndPrescribe} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Complaints & Diagnosis */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Chief Complaints {isBedsideDoctor ? '(Specialist Findings)' : ''}
                            </label>
                            <input
                                type="text"
                                placeholder={isBedsideDoctor ? "e.g., Uncontrolled post-op blood sugar spikes" : "e.g., Post-op pain and elevated blood glucose"}
                                value={chiefComplaints}
                                onChange={(e) => setChiefComplaints(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Inpatient Diagnosis (Comma separated)
                            </label>
                            <input
                                type="text"
                                placeholder={isBedsideDoctor ? "e.g., Secondary hyperglycemia, diabetic ketoacidosis risk" : "Post-Operative Care, Type 2 Diabetes"}
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                            />
                        </div>
                    </div>

                    {/* Catalog Search */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                Search Medicine Database Catalog
                            </label>
                            <button
                                type="button"
                                onClick={handleAddCustomMedicine}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                            >
                                <Plus size={13} /> Add Custom Generic
                            </button>
                        </div>

                        <div className="relative">
                            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by brand name, salt (e.g. Paracetamol, Dolo), or manufacturer..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                            />
                            {searchLoading && (
                                <RefreshCw size={14} className="animate-spin text-indigo-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
                            )}
                        </div>

                        {/* Dropdown Results */}
                        {searchResults.length > 0 && (
                            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg p-2 max-h-52 overflow-y-auto space-y-1">
                                {searchResults.map((item) => (
                                    <div
                                        key={item._id}
                                        onClick={() => handleAddMedicineFromCatalog(item)}
                                        className="p-2.5 rounded-xl hover:bg-indigo-50/60 transition cursor-pointer flex items-center justify-between text-xs"
                                    >
                                        <div>
                                            <strong className="text-slate-900 block font-bold">{item.name}</strong>
                                            <span className="text-[11px] text-slate-500 block">
                                                {item.saltComposition} • {item.packaging}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {item.inClinicPharmacy && (
                                                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                                    <Building2 size={10} /> Clinic Stock
                                                </span>
                                            )}
                                            <span className="font-mono font-bold text-slate-800 text-xs">
                                                ₹{item.sellingPrice ?? item.mrp ?? 0}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Prescribed Items Queue */}
                    <div className="space-y-3">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-600 block">
                            Ward Posology Queue ({prescribedMedicines.length})
                        </span>

                        {prescribedMedicines.length === 0 ? (
                            <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400">
                                No medicines added yet. Search the database catalog above or click &quot;Add Custom Generic&quot;.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {prescribedMedicines.map((med, idx) => (
                                    <div key={idx} className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <input
                                                type="text"
                                                required
                                                placeholder="Medicine Name *"
                                                value={med.name}
                                                onChange={(e) => handleUpdateMedicineField(idx, 'name', e.target.value)}
                                                className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Strength (650mg)"
                                                value={med.strength}
                                                onChange={(e) => handleUpdateMedicineField(idx, 'strength', e.target.value)}
                                                className="w-28 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 font-mono"
                                            />
                                            <input
                                                type="number"
                                                min={1}
                                                placeholder="Qty"
                                                title="Units to dispense"
                                                value={med.quantity ?? 1}
                                                onChange={(e) => handleUpdateMedicineField(idx, 'quantity', e.target.value)}
                                                className="w-16 px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveMedicine(idx)}
                                                className="p-1.5 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                            <div>
                                                <span className="block text-[10px] font-bold text-slate-400 uppercase">Dose Interval</span>
                                                <input
                                                    type="text"
                                                    value={med.doseInterval}
                                                    placeholder="1-0-1"
                                                    onChange={(e) => handleUpdateMedicineField(idx, 'doseInterval', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-indigo-700"
                                                />
                                            </div>
                                            <div>
                                                <span className="block text-[10px] font-bold text-slate-400 uppercase">Frequency</span>
                                                <input
                                                    type="text"
                                                    value={med.frequency}
                                                    placeholder="Twice a day"
                                                    onChange={(e) => handleUpdateMedicineField(idx, 'frequency', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
                                                />
                                            </div>
                                            <div>
                                                <span className="block text-[10px] font-bold text-slate-400 uppercase">Duration</span>
                                                <input
                                                    type="text"
                                                    value={med.duration}
                                                    placeholder="5 Days"
                                                    onChange={(e) => handleUpdateMedicineField(idx, 'duration', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
                                                />
                                            </div>
                                            <div>
                                                <span className="block text-[10px] font-bold text-slate-400 uppercase">Admin Timing</span>
                                                <input
                                                    type="text"
                                                    value={med.administrationTiming}
                                                    placeholder="p.c. (After meals)"
                                                    onChange={(e) => handleUpdateMedicineField(idx, 'administrationTiming', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Schedule:</span>
                                            {['morning', 'afternoon', 'evening', 'night'].map((slot) => {
                                                const isChecked = !!med.timeSchedule?.[slot];
                                                return (
                                                    <button
                                                        key={slot}
                                                        type="button"
                                                        onClick={() => handleToggleSchedule(idx, slot)}
                                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition cursor-pointer border ${
                                                            isChecked
                                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        {slot}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Suggestions & Dietary Instructions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Doctor Suggestions &amp; Fluid/Diet Plan
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Continue IV fluids and check random blood sugar every 6 hours..."
                                value={doctorSuggestions}
                                onChange={(e) => setDoctorSuggestions(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 resize-none"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Advised Investigations
                            </label>
                            <textarea
                                rows={2}
                                placeholder="CBC, Serum Electrolytes, RBS..."
                                value={advisedInvestigations}
                                onChange={(e) => setAdvisedInvestigations(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 resize-none"
                            />
                        </div>
                    </div>

                    {/* Additional Advice & Follow-up */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                General Advice Given
                            </label>
                            <input
                                type="text"
                                placeholder="Bed rest, high hydration"
                                value={adviceGiven}
                                onChange={(e) => setAdviceGiven(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Special Nursing Instructions
                            </label>
                            <input
                                type="text"
                                placeholder="Monitor vitals Q4H"
                                value={specialInstructions}
                                onChange={(e) => setSpecialInstructions(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                Next Review / Follow-up
                            </label>
                            <input
                                type="text"
                                placeholder="Morning rounds / 7 Days"
                                value={nextAppointment}
                                onChange={(e) => setNextAppointment(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800"
                            />
                        </div>
                    </div>

                    {/* Immediate Dispatch to Clinic Pharmacy */}
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Building2 size={16} className="text-emerald-700" />
                                <span className="text-xs font-bold text-emerald-950">
                                    Send directly to Clinic Pharmacy for immediate bedside delivery
                                </span>
                            </div>
                            <input
                                type="checkbox"
                                checked={sendToPharmacyImmediately}
                                onChange={(e) => setSendToPharmacyImmediately(e.target.checked)}
                                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                            />
                        </div>

                        {sendToPharmacyImmediately && (
                            <input
                                type="text"
                                placeholder="Pharmacy delivery instruction (e.g., Deliver to Observation Ward Bed S-03)"
                                value={pharmacyDeliveryNote}
                                onChange={(e) => setPharmacyDeliveryNote(e.target.value)}
                                className="w-full px-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs text-slate-800 font-medium"
                            />
                        )}
                    </div>

                    {/* Modal Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition border border-slate-200 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-xs cursor-pointer disabled:opacity-50"
                        >
                            {submitting && <RefreshCw size={13} className="animate-spin" />}
                            <span>{submitting ? "Prescribing..." : "Save & Complete Inpatient Rx"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}