"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Upload,
  Sparkles,
  Search,
  Trash2,
  Calendar,
  User,
  Users,
  MapPin,
  Home,
  Briefcase,
  Star,
  Loader2,
  Check,
  ArrowRight,
  FlaskConical,
  Bot,
  Clock,
  CheckCircle2,
  Building2,
  Plus
} from 'lucide-react';

import UserAPI from '../../../services/UserAPI';
import { useNotification } from '../../../context/NotificationContext';

const BASE_SERVER_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://192.168.1.3:5002";
const PLACEHOLDER_LAB = "https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=300";

const getMediaUrl = (path) => {
  if (!path) return PLACEHOLDER_LAB;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const cleanBase = BASE_SERVER_URL.replace(/\/+$/, '');
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};

const formatToInputDate = (dateStr) => {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  if (typeof dateStr === 'string' && dateStr.includes('-')) {
    const parts = dateStr.trim().split('-');
    if (parts[0].length <= 2 && parts[2]?.length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    if (parts[0].length === 4) return dateStr.split('T')[0];
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date().toISOString().split('T')[0] : d.toISOString().split('T')[0];
};

export default function LabUploadPrescriptionPage() {
  const router = useRouter();
  const { showNotification } = useNotification();

  // Location retrieval
  const getInitialCoords = () => {
    let lat = 30.7046;
    let lng = 76.7179;
    if (typeof window !== "undefined") {
      const savedCoords = localStorage.getItem("userCoords");
      if (savedCoords) {
        try {
          const parsed = JSON.parse(savedCoords);
          if (parsed.lat && parsed.lng) {
            lat = Number(parsed.lat);
            lng = Number(parsed.lng);
          }
        } catch (e) {
          console.error("Coords parse error", e);
        }
      }
    }
    return { lat, lng };
  };

  // --- 1. RX & OCR State ---
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [aiScanResult, setAiScanResult] = useState(null);
  const [doctorName, setDoctorName] = useState("");
  const [prescriptionDate, setPrescriptionDate] = useState(new Date().toISOString().split('T')[0]);
  const fileInputRef = useRef(null);

  // --- 2. Tests State ---
  const [tests, setTests] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchingSuggestions, setSearchingSuggestions] = useState(false);

  // --- 3. Patient & Address State ---
  const [addresses, setAddresses] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [collectionType, setCollectionType] = useState("Home Collection");
  const [appointmentDate, setAppointmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [appointmentTime, setAppointmentTime] = useState("08:00 AM - 09:00 AM");
  const [loadingUserData, setLoadingUserData] = useState(true);

  // --- 4. Labs State ---
  const [labs, setLabs] = useState([]);
  const [selectedLabId, setSelectedLabId] = useState(null);
  const [loadingLabs, setLoadingLabs] = useState(true);

  // --- 5. Submission ---
  const [submitting, setSubmitting] = useState(false);

  // Load User Data & Nearest Labs
  useEffect(() => {
    const initData = async () => {
      try {
        const [addrRes, famRes] = await Promise.all([
          UserAPI.getAddressList().catch(() => ({ data: [] })),
          UserAPI.getFamilyMembers().catch(() => ({ data: [] }))
        ]);

        if (addrRes?.success && addrRes.data?.length > 0) {
          setAddresses(addrRes.data);
          const defaultAddr = addrRes.data.find((a) => a.isDefault) || addrRes.data[0];
          setSelectedAddressId(defaultAddr._id);
        }

        if (famRes?.success) {
          setFamilyMembers(famRes.data || []);
        }
      } catch (err) {
        console.error("Address/Family Load Error:", err);
      } finally {
        setLoadingUserData(false);
      }

      try {
        const { lat, lng } = getInitialCoords();
        const labRes = await UserAPI.discoverNearestLabs({ lat, lng, search: "" });
        if (labRes?.success && labRes.data?.length > 0) {
          setLabs(labRes.data);
          setSelectedLabId(labRes.data[0]._id);
        }
      } catch (err) {
        console.error("Labs Load Error:", err);
      } finally {
        setLoadingLabs(false);
      }
    };

    initData();
  }, []);

  // AI Prescription Scanner
  const handleFileSelect = async (selectedFile) => {
    if (!selectedFile) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(selectedFile.type)) {
      showNotification("Please upload a valid JPG, PNG, or PDF file.", "error");
      return;
    }

    setFile(selectedFile);
    if (selectedFile.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl(null);
    }

    setScanning(true);
    setAiScanResult(null);

    try {
      const formData = new FormData();
      formData.append('prescriptionFile', selectedFile);

      const res = await UserAPI.scanLabPrescription(formData);

      if (res && res.success) {
        const scanData = res.data?.data || res.data || {};
        setAiScanResult(scanData);

        if (scanData.doctorName) setDoctorName(scanData.doctorName);
        if (scanData.prescriptionDate) {
          setPrescriptionDate(formatToInputDate(scanData.prescriptionDate));
        }

        const detected = scanData.detectedTests || scanData.detectedMedicines || [];
        if (detected.length > 0) {
          const parsed = detected.map((t, idx) => ({
            id: t.testId || t.id || `test-${idx}-${Date.now()}`,
            testId: t.testId || t.id || "",
            name: t.name || t.testName || "Prescribed Diagnostic Test",
            sampleType: t.sampleType || "Blood",
            category: t.category || "Pathology",
            mrp: Number(t.price || t.mrp) || 0,
            isAiDetected: true,
            isSelected: true
          }));
          setTests(parsed);
        }
        showNotification(res.message || "Prescription scanned! Tests extracted.", "success");
      } else {
        showNotification("Prescription attached. You may append tests manually.", "success");
      }
    } catch (err) {
      console.error("Scan Error:", err);
      showNotification(err?.message || "File uploaded. Please confirm tests manually.", "error");
    } finally {
      setScanning(false);
    }
  };

  // Master Test Catalog Autocomplete
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingSuggestions(true);
      try {
        const res = await UserAPI.searchPrescriptionTests({ query: searchQuery.trim(), page: 1, limit: 10 });
        if (res?.success) setSuggestions(res.data || []);
      } catch (err) {
        console.error("Test search error:", err);
      } finally {
        setSearchingSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addTestFromMaster = (item) => {
    const newTest = {
      id: item.id || item._id || `cust-${Date.now()}`,
      testId: item.id || item._id || "",
      name: item.name,
      sampleType: item.sampleType || "Blood",
      category: item.category || item.mainCategory || "Pathology",
      mrp: Number(item.price) || 0,
      isAiDetected: false,
      isSelected: true
    };
    setTests((prev) => [...prev, newTest]);
    setSearchQuery("");
    setSuggestions([]);
    showNotification(`Added ${item.name}`, "success");
  };

  const toggleTest = (index) => {
    setTests((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, isSelected: !item.isSelected } : item))
    );
  };

  const removeTest = (index) => {
    setTests((prev) => prev.filter((_, idx) => idx !== index));
  };

  // --- SUBMIT PRESCRIPTION WITH FULL BINARY IMAGE FILE VIA FORMDATA ---
  // --- SUBMIT PRESCRIPTION VIA FORMDATA ---
  const handleSubmit = async () => {
    if (!file) {
      showNotification("Please upload your doctor prescription file.", "error");
      return;
    }

    const selectedTests = tests.filter((t) => t.isSelected);
    if (selectedTests.length === 0) {
      showNotification("Please select or add at least one lab test to investigate.", "error");
      return;
    }

    if (!selectedLabId) {
      showNotification("Please choose a diagnostic laboratory partner.", "error");
      return;
    }

    const chosenAddress = addresses.find((a) => a._id === selectedAddressId);
    if (collectionType === "Home Collection" && !chosenAddress) {
      showNotification("Please select an address for phlebotomist home visit.", "error");
      return;
    }

    setSubmitting(true);
    try {
      // Create native FormData object
      const formData = new FormData();

      // 1. Raw binary file attached
      // Backend may accept 'prescriptionImage', 'prescriptionFile', or 'image'
      formData.append('prescriptionImage', file);
      formData.append('prescriptionFile', file);

      // 2. Core booking fields
      formData.append('labId', selectedLabId);
      formData.append('appointmentDate', appointmentDate || new Date().toISOString().split('T')[0]);
      formData.append('appointmentTime', appointmentTime || "08:00 AM - 09:00 AM");
      formData.append('collectionType', collectionType);
      formData.append('doctorName', doctorName || "Prescribed Doctor");
      formData.append('prescriptionDate', prescriptionDate || new Date().toISOString());

      if (selectedPatientId) {
        formData.append('patientId', selectedPatientId);
      }

      // 3. Array of tests (must be JSON string in FormData)
      const testsPayload = selectedTests.map((t) => ({
        testId: t.testId,
        name: t.name,
        category: t.category,
        sampleType: t.sampleType,
        approxPrice: t.mrp
      }));
      formData.append('tests', JSON.stringify(testsPayload));

      // 4. Address Details (for Home Collection)
      if (collectionType === "Home Collection" && chosenAddress) {
        formData.append('addressId', chosenAddress._id);
        formData.append(
          'address',
          JSON.stringify({
            name: chosenAddress.name,
            phone: chosenAddress.phone,
            houseNo: chosenAddress.houseNo,
            sector: chosenAddress.sector,
            landmark: chosenAddress.landmark || "",
            city: chosenAddress.city,
            state: chosenAddress.state,
            pincode: chosenAddress.pincode,
            addressType: chosenAddress.addressType || "Home"
          })
        );
      }

      // Call API with the FormData instance
      const res = await UserAPI.submitLabPrescriptionRequest(formData);

      if (res && res.success) {
        showNotification(res.message || "Lab inquiry submitted successfully!", "success");
        router.push('/otherscreens/orders/labprescriptionorders');
      } else {
        showNotification(res?.message || "Could not submit inquiry.", "error");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      showNotification(err?.response?.data?.message || err?.message || "Failed to submit lab inquiry.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedAddress = addresses.find((a) => a._id === selectedAddressId);
  const selectedLab = labs.find((l) => l._id === selectedLabId);
  const selectedTestsCount = tests.filter((t) => t.isSelected).length;

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 py-8 px-4 sm:px-6 lg:px-8 text-left select-none antialiased">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* --- HEADER --- */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#3d3f96] text-white flex items-center justify-center shadow-md shadow-indigo-100 shrink-0">
              <FlaskConical size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Diagnostic Rx Digitization &amp; Quote
                </h1>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase bg-indigo-50 text-[#3d3f96] border border-indigo-100">
                  AI OCR Scanner
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Upload your doctor's test recommendation, auto-detect pathology tests, and receive verified quotes.
              </p>
            </div>
          </div>
        </div>

        {/* --- 2-COLUMN WORKSPACE --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* LEFT 2 COLUMNS */}
          <div className="lg:col-span-2 space-y-6">

            {/* 1. UPLOAD PRESCRIPTION */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <FileText size={16} className="text-[#3d3f96]" />
                  1. Upload Doctor's Lab Prescription
                </h2>
                {file && (
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center gap-1">
                    <Check size={11} /> File Attached
                  </span>
                )}
              </div>

              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
                }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${file ? 'border-[#3d3f96] bg-indigo-50/20' : 'border-slate-300 hover:border-[#3d3f96] bg-slate-50/50'
                  }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />

                {scanning ? (
                  <div className="py-6 space-y-2">
                    <Loader2 size={32} className="animate-spin text-[#3d3f96] mx-auto" />
                    <p className="text-xs font-black text-slate-700">Gemini AI is reading doctor notes...</p>
                    <p className="text-[11px] text-slate-400">Detecting pathology blood tests, radiology, &amp; health panels</p>
                  </div>
                ) : previewUrl ? (
                  <div className="flex items-center justify-center gap-4">
                    <img
                      src={previewUrl}
                      alt="Prescription"
                      className="w-16 h-16 object-cover rounded-xl border border-slate-200 shadow-xs"
                    />
                    <div className="text-left">
                      <p className="text-xs font-black text-slate-800">{file?.name}</p>
                      <p className="text-[11px] text-[#3d3f96] font-bold">Click to replace document</p>
                    </div>
                  </div>
                ) : file ? (
                  <div className="flex items-center justify-center gap-3">
                    <FileText size={28} className="text-[#3d3f96]" />
                    <div className="text-left">
                      <p className="text-xs font-black text-slate-800">{file.name}</p>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Document Attached</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-center mx-auto text-[#3d3f96]">
                      <Upload size={18} />
                    </div>
                    <p className="text-xs font-black text-slate-800">
                      Click to browse or drag &amp; drop prescription (.jpg, .png, .pdf)
                    </p>
                    <p className="text-[10px] text-slate-400">Our Gemini AI extracts test items automatically</p>
                  </div>
                )}
              </div>

              {/* AI Extraction Banner */}
              {aiScanResult && (
                <div className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50 p-4 rounded-2xl border border-indigo-100 space-y-3">
                  <div className="flex items-center justify-between border-b border-indigo-100/60 pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-black text-[#3d3f96]">
                      <Bot size={16} />
                      <span>Gemini AI Detected Tests</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 size={11} />
                      {tests.filter((t) => t.isAiDetected).length} Test(s) Detected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-white/80 p-2.5 rounded-xl border border-indigo-50">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">Doctor / Clinic</span>
                      <strong className="text-slate-800 font-black">{aiScanResult.doctorName || "Doctor not specified"}</strong>
                    </div>
                    <div className="bg-white/80 p-2.5 rounded-xl border border-indigo-50">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">Prescription Date</span>
                      <strong className="text-slate-800 font-black">{aiScanResult.prescriptionDate || "Today"}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Doctor Details Manual Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Doctor / Hospital Name
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="Doctor Name (e.g. Dr. A. K. Sen)"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Prescription Date
                  </label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="date"
                      value={prescriptionDate}
                      onChange={(e) => setPrescriptionDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. DIAGNOSTIC TESTS SELECTION */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <FlaskConical size={16} className="text-[#3d3f96]" />
                  2. Diagnostic Tests To Perform
                </h2>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  Confirm tests identified by AI or search master catalog to append extra blood/urine investigations.
                </p>
              </div>

              {/* Master Catalog Search Bar */}
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search diagnostic catalog (e.g. CBC, Lipid Profile, Thyroid, HbA1c)..."
                  className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#3d3f96] focus:bg-white transition"
                />
                {searchingSuggestions && (
                  <span className="absolute right-3 top-3 text-[10px] font-bold text-slate-400 animate-pulse">
                    Searching...
                  </span>
                )}

                {/* Suggestions Popover */}
                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl border border-slate-200 shadow-xl z-30 max-h-56 overflow-y-auto divide-y divide-slate-100 p-2">
                    {suggestions.map((item) => (
                      <div
                        key={item.id || item._id}
                        onClick={() => addTestFromMaster(item)}
                        className="p-2.5 hover:bg-slate-50 rounded-xl flex items-center justify-between cursor-pointer transition"
                      >
                        <div>
                          <p className="text-xs font-black text-slate-900">{item.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {item.category || item.mainCategory} • Sample: {item.sampleType || 'Blood'}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-black text-slate-900 block">₹{item.price || 0}</span>
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <Plus size={10} /> Add Test
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tests Table */}
              {tests.length === 0 ? (
                <div className="py-8 text-center bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-bold">
                  No diagnostic tests attached. Upload prescription or search master catalog above.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {tests.map((item, idx) => (
                    <div key={item.id || idx} className="p-3.5 flex items-center justify-between gap-3 bg-white hover:bg-slate-50/50 transition">
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.isSelected}
                          onChange={() => toggleTest(idx)}
                          className="w-4 h-4 accent-[#3d3f96] rounded cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-black text-slate-900 truncate">{item.name}</p>
                            {item.isAiDetected ? (
                              <span className="text-[9px] font-black uppercase text-[#3d3f96] bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                AI Scanned
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                Catalog
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                            Sample: {item.sampleType} • Category: {item.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {item.mrp > 0 && (
                          <span className="text-xs font-mono font-black text-slate-700">₹{item.mrp}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeTest(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. PATIENT, SCHEDULE & DESTINATION */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <MapPin size={16} className="text-[#3d3f96]" />
                  3. Patient &amp; Sample Collection Details
                </h2>

                {/* Collection Mode */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {["Home Collection", "Lab Visit"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setCollectionType(mode)}
                      className={`px-3 py-1 rounded-lg text-xs font-black transition cursor-pointer ${collectionType === mode ? 'bg-[#3d3f96] text-white shadow-xs' : 'text-slate-600'
                        }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Patient Member Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Select Patient
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                  >
                    <option value="">Patient: Myself</option>
                    {familyMembers.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.memberName} ({m.relation})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                    Preferred Time Window
                  </label>
                  <select
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                  >
                    <option value="07:00 AM - 08:00 AM">07:00 AM - 08:00 AM (Early Fasting)</option>
                    <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM (Standard Fasting)</option>
                    <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                    <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                    <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM (Evening)</option>
                  </select>
                </div>
              </div>

              {/* Saved Delivery Addresses (for Home Collection) */}
              {collectionType === "Home Collection" && (
                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                    Phlebotomist Visit Address
                  </span>

                  {loadingUserData ? (
                    <div className="py-4 flex items-center justify-center gap-2 text-slate-400 text-xs font-bold">
                      <Loader2 size={16} className="animate-spin text-[#3d3f96]" /> Loading Addresses...
                    </div>
                  ) : addresses.length === 0 ? (
                    <p className="text-xs text-rose-500 font-bold">No saved addresses found. Please add an address.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {addresses.map((addr) => {
                        const isSelected = selectedAddressId === addr._id;
                        return (
                          <div
                            key={addr._id}
                            onClick={() => setSelectedAddressId(addr._id)}
                            className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-start justify-between gap-3 ${isSelected
                              ? 'border-[#3d3f96] bg-indigo-50/30 ring-2 ring-[#3d3f96]/20'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <div className="p-2 rounded-xl bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                                {addr.addressType === 'Home' ? <Home size={14} /> : <Briefcase size={14} />}
                              </div>
                              <div className="text-xs">
                                <strong className="text-slate-900 font-extrabold block">{addr.name}</strong>
                                <p className="text-slate-500 font-medium text-[11px] line-clamp-2 mt-0.5">
                                  {[addr.houseNo, addr.sector, addr.city, addr.pincode].filter(Boolean).join(", ")}
                                </p>
                              </div>
                            </div>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'border-[#3d3f96] bg-[#3d3f96] text-white' : 'border-slate-300'
                              }`}>
                              {isSelected && <Check size={10} strokeWidth={3} />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4. CHOOSE DIAGNOSTIC LAB */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Building2 size={16} className="text-[#3d3f96]" />
                4. Select Accredited Diagnostic Laboratory
              </h2>

              {loadingLabs ? (
                <div className="py-6 flex items-center justify-center gap-2 text-slate-400 text-xs font-bold">
                  <Loader2 size={16} className="animate-spin text-[#3d3f96]" /> Discovering Nearest Laboratories...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {labs.map((lab) => {
                    const isSelected = selectedLabId === lab._id;
                    return (
                      <div
                        key={lab._id}
                        onClick={() => setSelectedLabId(lab._id)}
                        className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${isSelected
                          ? 'border-[#3d3f96] bg-indigo-50/30 ring-2 ring-[#3d3f96]/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                            <img
                              src={getMediaUrl(lab.profileImage)}
                              alt={lab.name}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = PLACEHOLDER_LAB; }}
                            />
                          </div>
                          <div className="text-xs">
                            <div className="flex items-center gap-2">
                              <strong className="text-slate-900 font-extrabold">{lab.name}</strong>
                              {lab.isHomeCollectionAvailable && (
                                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                                  Home Visit
                                </span>
                              )}
                            </div>
                            <p className="text-slate-500 font-medium text-[11px] mt-0.5">
                              {lab.address || `${lab.city}, ${lab.state}`}
                            </p>
                            <div className="flex items-center gap-2.5 text-[10px] font-bold text-slate-400 mt-1">
                              <span className="flex items-center gap-0.5 text-amber-500 font-black">
                                <Star size={11} className="fill-amber-500" /> {lab.rating || 4.9}
                              </span>
                              <span>•</span>
                              <span>{lab.distance || '1.8'} km away</span>
                              {lab.nextAvailableSlot && (
                                <>
                                  <span>•</span>
                                  <span className="text-indigo-600 font-bold">
                                    Slot: {lab.nextAvailableSlot.time || 'Available'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'border-[#3d3f96] bg-[#3d3f96] text-white' : 'border-slate-300'
                          }`}>
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: SUMMARY & SUBMIT */}
          <div className="lg:sticky lg:top-6 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider border-b border-slate-100 pb-3">
                Prescription Inquiry Summary
              </h3>

              {/* Rx Preview Thumbnail */}
              <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Rx"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center font-bold">
                    <FlaskConical size={20} />
                  </div>
                )}
                <div className="text-xs min-w-0">
                  <p className="font-black text-slate-800 truncate">{doctorName || "Prescription Attached"}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{appointmentDate} • {appointmentTime.split(' ')[0]}</p>
                  <span className="text-[9px] font-bold text-[#3d3f96] uppercase">{collectionType}</span>
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-2.5 text-xs font-bold divide-y divide-slate-100">
                <div className="flex justify-between items-center text-slate-600 pt-1">
                  <span className="text-slate-400">Tests Included</span>
                  <span className="text-slate-900">{selectedTestsCount} Investigation(s)</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 pt-2.5">
                  <span className="text-slate-400">Target Lab</span>
                  <span className="text-slate-900 truncate max-w-[150px]">{selectedLab?.name || "Not Selected"}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 pt-2.5">
                  <span className="text-slate-400">Sample Mode</span>
                  <span className="text-slate-900">{collectionType}</span>
                </div>

                {collectionType === "Home Collection" && (
                  <div className="flex justify-between items-center text-slate-600 pt-2.5">
                    <span className="text-slate-400">Address</span>
                    <span className="text-slate-900 truncate max-w-[150px]">{selectedAddress?.city || "Select Address"}</span>
                  </div>
                )}
              </div>

              {/* Notice */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed font-medium">
                <strong>Next Step:</strong> Submitting this request locks your preferred appointment slot. The lab will audit your tests, price them, and send a quotation. You then confirm with Cash on Collection or Online Payment.
              </div>

              {/* Submit Button */}
              <button
                type="button"
                disabled={submitting || !file || selectedTestsCount === 0 || !selectedLabId}
                onClick={handleSubmit}
                className="w-full py-4 bg-[#3d3f96] hover:bg-[#2e3077] disabled:opacity-50 text-white rounded-2xl font-black text-xs transition shadow-md shadow-indigo-100 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Submitting Lab Request...</span>
                  </>
                ) : (
                  <>
                    <span>Submit &amp; Lock Slot</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}