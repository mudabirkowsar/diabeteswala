
"use client";
import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    FlaskConical,
    FileSpreadsheet,
    Plus,
    Trash2,
    Pencil,
    Eye,
    X,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Upload,
    AlertCircle,
    CheckCircle2,
    ClipboardList,
    Download,
    Activity,
    Layers,
    ListPlus
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// Import your API service functions
import AdminAPI from '../../../../services/AdminAPI';

// --- Empty State Templates ---
const EMPTY_PARAMETER = (name = '') => ({
    name,
    unit: '',
    minRef: '',
    maxRef: '',
    type: 'numeric',
    method: 'N/A',
    machine: 'Automated Analyzer',
    interpretation: ''
});

const EMPTY_TEMPLATE_FORM = () => ({
    testName: '',
    gender: 'Both',
    interpretation: '',
    parameters: [EMPTY_PARAMETER()]
});

export default function TestParametersManagementPage() {
    // --- Active Tab: 'inventory' (Pick any existing test & add/edit params) | 'templates' (All saved Report Templates) ---
    const [activeTab, setActiveTab] = useState('inventory');

    // =========================================================================
    // INVENTORY TESTS STATES (READ-ONLY LIST + EDIT PARAMETERS)
    // =========================================================================
    const [inventoryTests, setInventoryTests] = useState([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventorySearch, setInventorySearch] = useState('');
    const [isSearchingInventory, setIsSearchingInventory] = useState(false);
    const [inventoryPage, setInventoryPage] = useState(1);
    const [inventoryTotalPages, setInventoryTotalPages] = useState(1);
    const [inventoryTotalCount, setInventoryTotalCount] = useState(0);

    // Map of testName (lowercased) -> array of matching MasterReportTemplates
    const [templateMap, setTemplateMap] = useState({});

    // =========================================================================
    // REPORT TEMPLATES TAB STATES (PART A)
    // =========================================================================
    const [templates, setTemplates] = useState([]);
    const [templatesLoading, setTemplatesLoading] = useState(false);
    const [templateSearch, setTemplateSearch] = useState('');
    const [templateGender, setTemplateGender] = useState('');
    const [templatePage, setTemplatePage] = useState(1);
    const [templateTotalPages, setTemplateTotalPages] = useState(1);
    const [templateTotalCount, setTemplateTotalCount] = useState(0);

    // =========================================================================
    // MODALS & PARAMETER EDITOR STATES
    // =========================================================================
    const [actionLoading, setActionLoading] = useState(false);

    // View Template Details Modal
    const [viewTemplate, setViewTemplate] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    // Add / Edit Parameters Modal
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingTemplateId, setEditingTemplateId] = useState(null);
    const [linkedInventoryTest, setLinkedInventoryTest] = useState(null); // Holds MasterLabTest if opened from inventory
    const [existingGenderTemplates, setExistingGenderTemplates] = useState([]); // All templates matching current testName
    const [templateForm, setTemplateForm] = useState(EMPTY_TEMPLATE_FORM());
    const [quickAddText, setQuickAddText] = useState('');
    const [showQuickAdd, setShowQuickAdd] = useState(false);

    // Bulk Upload CSV/Excel Modal
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const fileInputRef = useRef(null);

    // Delete Template Confirmation Modal
    const [deleteTarget, setDeleteTarget] = useState(null);

    // =========================================================================
    // HELPERS: BUILD TEMPLATE LOOKUP MAP FOR INVENTORY TESTS
    // =========================================================================
    const refreshTemplateMap = async () => {
        try {
            const res = await AdminAPI.adminListReportTemplates({ page: 1, limit: 1000 });
            if (res && res.success) {
                const map = {};
                (res.data || []).forEach((tpl) => {
                    const key = (tpl.testName || '').trim().toLowerCase();
                    if (!key) return;
                    if (!map[key]) map[key] = [];
                    map[key].push(tpl);
                });
                setTemplateMap(map);
                if (typeof res.total === 'number') {
                    setTemplateTotalCount(res.total);
                }
            }
        } catch (err) {
            console.error("Failed to build template lookup map:", err);
        }
    };

    // =========================================================================
    // FETCH INVENTORY TESTS
    // =========================================================================
    const fetchInventoryTests = async (pageToFetch = inventoryPage) => {
        setInventoryLoading(true);
        try {
            const response = await AdminAPI.getMasterTestsList(pageToFetch);
            if (response && response.success) {
                setInventoryTests(response.data || []);
                setInventoryTotalPages(response.totalPages || 1);
                setInventoryTotalCount(response.total || 0);
                setIsSearchingInventory(false);
            } else {
                toast.error(response?.message || "Failed to load inventory tests.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error loading inventory tests.");
        } finally {
            setInventoryLoading(false);
        }
    };

    const handleSearchInventory = async (e) => {
        if (e) e.preventDefault();
        const query = inventorySearch.trim();
        if (!query) {
            setInventoryPage(1);
            fetchInventoryTests(1);
            return;
        }
        setInventoryLoading(true);
        try {
            const response = await AdminAPI.adminSearchMasterTests(query);
            if (response && response.success) {
                const results = response.data || [];
                setInventoryTests(results);
                setIsSearchingInventory(true);
                setInventoryTotalPages(1);
                setInventoryTotalCount(results.length);
            } else {
                toast.error(response?.message || "Search failed.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error searching inventory tests.");
        } finally {
            setInventoryLoading(false);
        }
    };

    const handleResetInventorySearch = () => {
        setInventorySearch('');
        setIsSearchingInventory(false);
        setInventoryPage(1);
        fetchInventoryTests(1);
    };

    // =========================================================================
    // FETCH REPORT TEMPLATES (TAB 2)
    // =========================================================================
    const fetchReportTemplates = async (pageToFetch = templatePage) => {
        setTemplatesLoading(true);
        try {
            const params = {
                page: pageToFetch,
                limit: 20,
                ...(templateSearch.trim() && { search: templateSearch.trim() }),
                ...(templateGender && { gender: templateGender })
            };
            const response = await AdminAPI.adminListReportTemplates(params);
            if (response && response.success) {
                setTemplates(response.data || []);
                setTemplateTotalPages(response.totalPages || 1);
                setTemplateTotalCount(response.total || 0);
            } else {
                toast.error(response?.message || "Failed to load report templates.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error fetching report templates.");
        } finally {
            setTemplatesLoading(false);
        }
    };

    // =========================================================================
    // VIEW TEMPLATE DETAILS
    // =========================================================================
    const handleInspectTemplate = async (templateId) => {
        setViewLoading(true);
        setViewTemplate({ _id: templateId });
        try {
            const response = await AdminAPI.adminGetReportTemplateDetails(templateId);
            if (response && response.success) {
                setViewTemplate(response.data);
            } else {
                toast.error(response?.message || "Failed to load template details.");
                setViewTemplate(null);
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error loading template details.");
            setViewTemplate(null);
        } finally {
            setViewLoading(false);
        }
    };

    // =========================================================================
    // OPEN ADD / EDIT PARAMETERS FROM INVENTORY TEST OR TEMPLATE
    // =========================================================================
    const loadTemplateIntoForm = (tpl) => {
        const params =
            Array.isArray(tpl.parameters) && tpl.parameters.length > 0
                ? tpl.parameters.map((p) => ({
                    name: p.name || '',
                    unit: p.unit || '',
                    minRef: p.minRef || '',
                    maxRef: p.maxRef || '',
                    type: p.type || 'numeric',
                    method: p.method || 'N/A',
                    machine: p.machine || 'Automated Analyzer',
                    interpretation: p.interpretation || ''
                }))
                : [EMPTY_PARAMETER()];

        setEditingTemplateId(tpl._id);
        setTemplateForm({
            testName: tpl.testName || '',
            gender: tpl.gender || 'Both',
            interpretation: tpl.interpretation || params[0]?.interpretation || '',
            parameters: params
        });
    };

    // Triggered when clicking "Add / Edit Parameters" on an Inventory Test row
    const handleOpenParamsForInventoryTest = async (test, preferredTemplate = null) => {
        setActionLoading(true);
        setLinkedInventoryTest(test);
        setShowQuickAdd(false);
        setQuickAddText('');

        try {
            // Live lookup of report templates matching this testName
            const res = await AdminAPI.adminListReportTemplates({
                search: test.testName,
                limit: 20
            });
            const exactMatches = (res?.data || []).filter(
                (t) => (t.testName || '').trim().toLowerCase() === (test.testName || '').trim().toLowerCase()
            );
            setExistingGenderTemplates(exactMatches);

            const targetTemplate =
                preferredTemplate ||
                exactMatches.find((t) => t.gender === (test.gender || 'Both')) ||
                exactMatches[0] ||
                null;

            if (targetTemplate) {
                // Fetch full details of matched template to edit
                const detailRes = await AdminAPI.adminGetReportTemplateDetails(targetTemplate._id);
                const fullTpl = detailRes?.success ? detailRes.data : targetTemplate;
                loadTemplateIntoForm(fullTpl);
            } else {
                // No Report Template exists yet for this test -> pre-fill from inventory test!
                setEditingTemplateId(null);
                const prefilledParams =
                    Array.isArray(test.parameters) && test.parameters.length > 0
                        ? test.parameters.map((paramName) => EMPTY_PARAMETER(paramName))
                        : [EMPTY_PARAMETER()];

                setTemplateForm({
                    testName: test.testName || '',
                    gender: test.gender || 'Both',
                    interpretation: '',
                    parameters: prefilledParams
                });
            }

            setShowFormModal(true);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to load parameters for this test.");
        } finally {
            setActionLoading(false);
        }
    };

    // Triggered when clicking "Add Parameters" manually from header
    const openCreateManualModal = () => {
        setLinkedInventoryTest(null);
        setExistingGenderTemplates([]);
        setEditingTemplateId(null);
        setShowQuickAdd(false);
        setQuickAddText('');
        setTemplateForm(EMPTY_TEMPLATE_FORM());
        setShowFormModal(true);
    };

    // Triggered when clicking "Edit" from Report Templates tab or View modal
    const openEditTemplateModal = async (templateItem) => {
        setViewTemplate(null);
        setLinkedInventoryTest(null);
        setShowQuickAdd(false);
        setQuickAddText('');
        setActionLoading(true);
        try {
            const detailRes = await AdminAPI.adminGetReportTemplateDetails(templateItem._id);
            const fullTpl = detailRes?.success ? detailRes.data : templateItem;

            // Also fetch sibling gender templates for same testName
            const listRes = await AdminAPI.adminListReportTemplates({ search: fullTpl.testName, limit: 20 });
            const exactMatches = (listRes?.data || []).filter(
                (t) => (t.testName || '').trim().toLowerCase() === (fullTpl.testName || '').trim().toLowerCase()
            );
            setExistingGenderTemplates(exactMatches);

            loadTemplateIntoForm(fullTpl);
            setShowFormModal(true);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Unable to load template for editing.");
        } finally {
            setActionLoading(false);
        }
    };

    // Handle Gender Change inside the Modal (switches between existing gender template or creates new for that gender)
    const handleModalGenderChange = async (newGender) => {
        const matched = existingGenderTemplates.find((t) => t.gender === newGender);
        if (matched) {
            setActionLoading(true);
            try {
                const detailRes = await AdminAPI.adminGetReportTemplateDetails(matched._id);
                const fullTpl = detailRes?.success ? detailRes.data : matched;
                loadTemplateIntoForm(fullTpl);
                toast.success(`Loaded existing ${newGender} parameters.`);
            } catch {
                loadTemplateIntoForm(matched);
            } finally {
                setActionLoading(false);
            }
        } else {
            // Switch to creating parameters for this gender while keeping current parameter rows as starting point
            setEditingTemplateId(null);
            setTemplateForm((prev) => ({
                ...prev,
                gender: newGender
            }));
        }
    };

    // =========================================================================
    // PARAMETER ROW HANDLERS
    // =========================================================================
    const handleParamChange = (index, field, value) => {
        setTemplateForm((prev) => {
            const updated = [...prev.parameters];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, parameters: updated };
        });
    };

    const handleAddParamRow = () => {
        setTemplateForm((prev) => ({
            ...prev,
            parameters: [...prev.parameters, EMPTY_PARAMETER()]
        }));
    };

    const handleRemoveParamRow = (index) => {
        if (templateForm.parameters.length <= 1) {
            toast.error("At least one parameter is required.");
            return;
        }
        setTemplateForm((prev) => ({
            ...prev,
            parameters: prev.parameters.filter((_, i) => i !== index)
        }));
    };

    const handleQuickAddMultiple = () => {
        const names = quickAddText
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean);

        if (names.length === 0) {
            toast.error("Enter comma or line-separated parameter names.");
            return;
        }

        setTemplateForm((prev) => {
            const nonEmptyExisting = prev.parameters.filter((p) => p.name.trim() !== '');
            const existingSet = new Set(nonEmptyExisting.map((p) => p.name.trim().toLowerCase()));
            const newRows = names
                .filter((name) => !existingSet.has(name.toLowerCase()))
                .map((name) => EMPTY_PARAMETER(name));

            return {
                ...prev,
                parameters: [...nonEmptyExisting, ...newRows]
            };
        });

        setQuickAddText('');
        setShowQuickAdd(false);
        toast.success(`Added ${names.length} parameter row(s).`);
    };

    // =========================================================================
    // SAVE PARAMETERS (CREATE OR EDIT + SYNC WITH INVENTORY TEST IF LINKED)
    // =========================================================================
    const handleSaveTemplate = async (e) => {
        e.preventDefault();
        if (!templateForm.testName.trim()) {
            toast.error("Test Name is required.");
            return;
        }

        const validParams = templateForm.parameters
            .map((p) => ({
                name: p.name.trim(),
                unit: p.unit.trim(),
                minRef: p.minRef.trim(),
                maxRef: p.maxRef.trim(),
                type: p.type || 'numeric',
                method: p.method.trim() || 'N/A',
                machine: p.machine.trim() || 'Automated Analyzer',
                interpretation: p.interpretation.trim()
            }))
            .filter((p) => p.name.length > 0);

        if (validParams.length === 0) {
            toast.error("Please enter at least one parameter name.");
            return;
        }

        const payload = {
            testName: templateForm.testName.trim(),
            gender: templateForm.gender || 'Both',
            interpretation: templateForm.interpretation.trim(),
            parameters: validParams
        };

        setActionLoading(true);
        try {
            let response;
            if (editingTemplateId) {
                response = await AdminAPI.adminEditReportTemplate(editingTemplateId, payload);
            } else {
                response = await AdminAPI.adminCreateReportTemplate(payload);
            }

            if (response && response.success) {
                // Also sync parameter names onto the MasterLabTest inventory record if linked
                if (linkedInventoryTest?._id) {
                    try {
                        await AdminAPI.adminEditMasterTest(linkedInventoryTest._id, {
                            parameters: validParams.map((p) => p.name)
                        });
                    } catch (syncErr) {
                        console.warn("Synced report template, could not update MasterLabTest.parameters:", syncErr);
                    }
                }

                toast.success(
                    response.message ||
                    (editingTemplateId ? "Parameters updated successfully." : "Parameters saved successfully.")
                );
                setShowFormModal(false);
                setEditingTemplateId(null);
                setLinkedInventoryTest(null);

                // Refresh data & lookup map
                await refreshTemplateMap();
                if (activeTab === 'inventory') {
                    if (isSearchingInventory && inventorySearch.trim()) {
                        handleSearchInventory();
                    } else {
                        fetchInventoryTests(inventoryPage);
                    }
                } else {
                    fetchReportTemplates(templatePage);
                }
            } else {
                toast.error(response?.message || "Failed to save parameters.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error saving parameters.");
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================================
    // BULK CSV / EXCEL UPLOAD
    // =========================================================================
    const openUploadModal = () => {
        setUploadFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setShowUploadModal(true);
    };

    const handleBulkUploadSubmit = async (e) => {
        e.preventDefault();
        if (!uploadFile) {
            toast.error("Please select a CSV or Excel file.");
            return;
        }

        setActionLoading(true);
        try {
            const response = await AdminAPI.adminUploadReportTemplatesCSV(uploadFile);
            if (response && response.success) {
                toast.success(response.message || "Parameters uploaded successfully.");
                setShowUploadModal(false);
                setUploadFile(null);
                await refreshTemplateMap();
                if (activeTab === 'templates') {
                    setTemplatePage(1);
                    fetchReportTemplates(1);
                }
            } else {
                toast.error(response?.message || "Bulk upload failed.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error uploading file.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDownloadSampleCSV = () => {
        const csvContent =
            'testName,parameterName,gender,unit,minRef,maxRef,method,machine,interpretation\n' +
            'Complete Blood Count (CBC),Haemoglobin (HB),Male,g/dL,13.0,17.0,SPECTROPHOTOMETRY,YUMIZEN H2500,BLOOD COUNTS: The cell morphology is well preserved for 24hrs.\n' +
            'Complete Blood Count (CBC),Red Blood Cell Count (RBC),Male,10^6/uL,4.5,5.5,IMPEDANCE,YUMIZEN H2500,\n';

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'sample_report_parameters.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    // =========================================================================
    // DELETE REPORT TEMPLATE
    // =========================================================================
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setActionLoading(true);
        try {
            const response = await AdminAPI.adminDeleteReportTemplate(deleteTarget._id);
            if (response && response.success) {
                toast.success(response.message || "Parameters template deleted successfully.");
                setDeleteTarget(null);
                await refreshTemplateMap();
                fetchReportTemplates(templatePage);
            } else {
                toast.error(response?.message || "Failed to delete template.");
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Error deleting template.");
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================================
    // EFFECTS
    // =========================================================================
    useEffect(() => {
        refreshTemplateMap();
    }, []);

    useEffect(() => {
        if (activeTab === 'inventory' && !isSearchingInventory) {
            fetchInventoryTests(inventoryPage);
        }
    }, [activeTab, inventoryPage]);

    useEffect(() => {
        setTemplatePage(1);
    }, [templateSearch, templateGender]);

    useEffect(() => {
        if (activeTab === 'templates') {
            fetchReportTemplates(templatePage);
        }
    }, [activeTab, templatePage, templateGender]);

    const handleRefresh = () => {
        refreshTemplateMap();
        if (activeTab === 'inventory') {
            if (isSearchingInventory && inventorySearch.trim()) {
                handleSearchInventory();
            } else {
                fetchInventoryTests(inventoryPage);
            }
        } else {
            fetchReportTemplates(templatePage);
        }
    };

    return (
        <main className="min-h-screen py-0 px-0 sm:px-6 lg:px-0 antialiased select-none">
            <Toaster position="top-right" />

            {/* --- PAGE HEADER --- */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <FlaskConical className="text-[#3d3f96]" /> Test Parameters Setup
                    </h1>
                    <p className="text-slate-500 font-semibold text-xs mt-1">
                        Select existing tests from inventory to add or edit their sub-parameters, units, reference ranges, and interpretations.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={handleRefresh}
                        disabled={inventoryLoading || templatesLoading}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm text-xs font-bold transition-all duration-200 disabled:opacity-50 cursor-pointer"
                    >
                        <RefreshCw size={14} className={(inventoryLoading || templatesLoading) ? "animate-spin" : ""} /> Refresh
                    </button>

                    <button
                        onClick={openUploadModal}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-[#3d3f96] px-4 py-2.5 rounded-xl border border-[#3d3f96]/20 shadow-sm text-xs font-bold transition-all duration-200 cursor-pointer"
                    >
                        <FileSpreadsheet size={14} /> Bulk Upload CSV/Excel
                    </button>

                    <button
                        onClick={openCreateManualModal}
                        className="flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-5 py-2.5 rounded-xl shadow-sm text-xs font-bold transition-all duration-200 cursor-pointer"
                    >
                        <Plus size={14} /> Add Custom Parameters
                    </button>
                </div>
            </div>

            {/* --- SECTION NAVIGATION TABS --- */}
            <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm mb-6 inline-flex flex-wrap gap-2">
                <button
                    onClick={() => setActiveTab('inventory')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        activeTab === 'inventory'
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                >
                    <Layers size={14} />
                    Inventory Tests
                    {inventoryTotalCount > 0 && (
                        <span className={`px-2 py-0.5 rounded-md text-[10px] ${activeTab === 'inventory' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            {inventoryTotalCount}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => setActiveTab('templates')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        activeTab === 'templates'
                            ? 'bg-[#3d3f96] text-white shadow-sm'
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                >
                    <ClipboardList size={14} />
                    Configured Templates
                    {templateTotalCount > 0 && (
                        <span className={`px-2 py-0.5 rounded-md text-[10px] ${activeTab === 'templates' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            {templateTotalCount}
                        </span>
                    )}
                </button>
            </div>

            {/* =================================================================
                TAB 1: INVENTORY TESTS (PICK TEST -> ADD / EDIT PARAMETERS)
               ================================================================= */}
            {activeTab === 'inventory' && (
                <>
                    {/* Search Bar */}
                    <form
                        onSubmit={handleSearchInventory}
                        className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6 flex flex-col sm:flex-row gap-3"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search inventory tests by name or code (e.g. CBC, Lipid)... Press Enter"
                                value={inventorySearch}
                                onChange={(e) => setInventorySearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                disabled={inventoryLoading}
                                className="px-6 py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-2xl text-xs font-bold transition-all cursor-pointer"
                            >
                                Search
                            </button>
                            {(inventorySearch || isSearchingInventory) && (
                                <button
                                    type="button"
                                    onClick={handleResetInventorySearch}
                                    className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Inventory Tests Table */}
                    {inventoryLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Inventory Tests...</p>
                        </div>
                    ) : inventoryTests.length > 0 ? (
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm min-w-[980px] table-auto align-middle">
                                    <thead>
                                        <tr className="text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100">
                                            <th className="text-center px-6 py-4 w-16">S No.</th>
                                            <th className="text-left px-6 py-4">Inventory Test Name</th>
                                            <th className="text-left px-6 py-4">Category & Sample</th>
                                            <th className="text-left px-6 py-4">Report Template Status</th>
                                            <th className="text-left px-6 py-4">Configured Parameters</th>
                                            <th className="text-center px-6 py-4 w-48">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {inventoryTests.map((test, index) => {
                                            const matchedTemplates = templateMap[(test.testName || '').trim().toLowerCase()] || [];
                                            const isConfigured = matchedTemplates.length > 0;
                                            const primaryTemplate =
                                                matchedTemplates.find((t) => t.gender === (test.gender || 'Both')) ||
                                                matchedTemplates[0];
                                            const previewParams = primaryTemplate?.parameters || [];

                                            return (
                                                <tr key={test._id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                                    {/* Serial Number */}
                                                    <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">
                                                        {String((isSearchingInventory ? 0 : (inventoryPage - 1) * 20) + index + 1).padStart(2, "0")}
                                                    </td>

                                                    {/* Test Name & Code */}
                                                    <td className="px-6 py-4">
                                                        <h3 className="font-bold text-slate-800 tracking-tight leading-tight">
                                                            {test.testName}
                                                        </h3>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            {test.testCode && (
                                                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-black uppercase">
                                                                    {test.testCode}
                                                                </span>
                                                            )}
                                                            <span className="text-[10px] font-bold text-slate-400">
                                                                Default Gender: {test.gender || "Both"}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Category & Sample */}
                                                    <td className="px-6 py-4">
                                                        <p className="text-xs font-bold text-slate-700">{test.mainCategory || "--"} / {test.category || "General"}</p>
                                                        <p className="text-[11px] font-semibold text-slate-400 mt-0.5">Sample: {test.sampleType || "--"}</p>
                                                    </td>

                                                    {/* Template Configuration Status */}
                                                    <td className="px-6 py-4">
                                                        {isConfigured ? (
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {matchedTemplates.map((tpl) => (
                                                                    <button
                                                                        key={tpl._id}
                                                                        onClick={() => handleOpenParamsForInventoryTest(test, tpl)}
                                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                                                        title={`Edit ${tpl.gender} parameters`}
                                                                    >
                                                                        <CheckCircle2 size={11} />
                                                                        {tpl.gender} ({tpl.parameters?.length || 0})
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200/70 text-[10px] font-black uppercase tracking-wider">
                                                                <AlertCircle size={11} /> No Params Added
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Preview Parameters */}
                                                    <td className="px-6 py-4">
                                                        {previewParams.length > 0 ? (
                                                            <div className="flex flex-wrap gap-1 max-w-[240px]">
                                                                {previewParams.slice(0, 2).map((p, i) => (
                                                                    <span key={p._id || i} className="px-2 py-0.5 bg-slate-50 border border-slate-200/70 rounded-md text-[10px] font-bold text-slate-600 truncate max-w-[140px]">
                                                                        {p.name}
                                                                    </span>
                                                                ))}
                                                                {previewParams.length > 2 && (
                                                                    <span className="text-[10px] font-bold text-slate-400">
                                                                        +{previewParams.length - 2} more
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : Array.isArray(test.parameters) && test.parameters.length > 0 ? (
                                                            <div className="flex flex-wrap gap-1 max-w-[240px]">
                                                                <span className="text-[10px] font-bold text-amber-600">
                                                                    {test.parameters.length} unconfigured key(s)
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[11px] font-semibold text-slate-400">Not added yet</span>
                                                        )}
                                                    </td>

                                                    {/* Action */}
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            {isConfigured && primaryTemplate && (
                                                                <button
                                                                    onClick={() => handleInspectTemplate(primaryTemplate._id)}
                                                                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 transition-all cursor-pointer"
                                                                    title="View Parameters"
                                                                >
                                                                    <Eye size={14} />
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleOpenParamsForInventoryTest(test)}
                                                                disabled={actionLoading}
                                                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                                                    isConfigured
                                                                        ? 'bg-indigo-50/80 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-200/60'
                                                                        : 'bg-[#3d3f96] hover:bg-[#2d2f75] text-white shadow-xs'
                                                                }`}
                                                            >
                                                                {isConfigured ? (
                                                                    <><Pencil size={12} /> Edit Params</>
                                                                ) : (
                                                                    <><Plus size={13} /> Add Params</>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="py-24 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Layers size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-500 font-bold px-4">No tests found in inventory.</p>
                        </div>
                    )}

                    {/* Pagination for Inventory */}
                    {!isSearchingInventory && inventoryTotalPages > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-4">
                            <button
                                onClick={() => setInventoryPage((p) => Math.max(p - 1, 1))}
                                disabled={inventoryPage === 1 || inventoryLoading}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="text-xs font-bold text-slate-500">Page {inventoryPage} of {inventoryTotalPages}</span>
                            <button
                                onClick={() => setInventoryPage((p) => Math.min(p + 1, inventoryTotalPages))}
                                disabled={inventoryPage === inventoryTotalPages || inventoryLoading}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* =================================================================
                TAB 2: CONFIGURED REPORT TEMPLATES
               ================================================================= */}
            {activeTab === 'templates' && (
                <>
                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            <div className="md:col-span-6 relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search configured templates by test name... Press Enter"
                                    value={templateSearch}
                                    onChange={(e) => setTemplateSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            fetchReportTemplates(1);
                                        }
                                    }}
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <select
                                    value={templateGender}
                                    onChange={(e) => setTemplateGender(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-600 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                                >
                                    <option value="">Target Gender (All)</option>
                                    <option value="Both">Both</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>

                            <div className="md:col-span-3 flex items-center gap-2">
                                <button
                                    onClick={() => fetchReportTemplates(1)}
                                    disabled={templatesLoading}
                                    className="flex-1 py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-2xl text-xs font-bold transition-all cursor-pointer"
                                >
                                    Search
                                </button>
                                <button
                                    onClick={() => { setTemplateSearch(''); setTemplateGender(''); setTemplatePage(1); }}
                                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Report Templates Table */}
                    {templatesLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Report Templates...</p>
                        </div>
                    ) : templates.length > 0 ? (
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm min-w-[950px] table-auto align-middle">
                                    <thead>
                                        <tr className="text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100">
                                            <th className="text-center px-6 py-4 w-16">S No.</th>
                                            <th className="text-left px-6 py-4">Test Name</th>
                                            <th className="text-center px-6 py-4 w-28">Gender</th>
                                            <th className="text-left px-6 py-4">Sub-Parameter Keys</th>
                                            <th className="text-center px-6 py-4 w-32">Last Updated</th>
                                            <th className="text-center px-6 py-4 w-36">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {templates.map((tpl, index) => (
                                            <tr key={tpl._id} className="hover:bg-slate-50/40 transition-colors duration-150">
                                                <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">
                                                    {String((templatePage - 1) * 20 + index + 1).padStart(2, "0")}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <h3 className="font-bold text-slate-800 tracking-tight leading-tight">
                                                        {tpl.testName}
                                                    </h3>
                                                    {tpl.parameters?.[0]?.interpretation && (
                                                        <p className="text-[11px] text-slate-400 font-semibold mt-1 truncate max-w-[280px]">
                                                            {tpl.parameters[0].interpretation}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                                                        tpl.gender === 'Male' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                        tpl.gender === 'Female' ? 'bg-pink-50 text-pink-700 border-pink-100' :
                                                        'bg-indigo-50 text-[#3d3f96] border-indigo-100'
                                                    }`}>
                                                        {tpl.gender || "Both"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black">
                                                            {tpl.parameters?.length || 0} Keys
                                                        </span>
                                                        {tpl.parameters?.slice(0, 3).map((p, idx) => (
                                                            <span key={p._id || idx} className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/70 text-[10px] font-bold text-slate-600 truncate max-w-[150px]">
                                                                {p.name}
                                                            </span>
                                                        ))}
                                                        {(tpl.parameters?.length || 0) > 3 && (
                                                            <span className="text-[10px] font-bold text-slate-400">
                                                                +{tpl.parameters.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center text-xs font-semibold text-slate-500">
                                                    {tpl.updatedAt ? new Date(tpl.updatedAt).toLocaleDateString() : "--"}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => handleInspectTemplate(tpl._id)}
                                                            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 transition-all cursor-pointer"
                                                            title="Inspect Parameters"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => openEditTemplateModal(tpl)}
                                                            className="p-2 rounded-xl bg-indigo-50/60 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-100 transition-all cursor-pointer"
                                                            title="Edit Parameters"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteTarget(tpl)}
                                                            className="p-2 rounded-xl bg-red-50/70 hover:bg-red-100 text-[#EB333C] border border-red-100 transition-all cursor-pointer"
                                                            title="Delete Template"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="py-24 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                            <ClipboardList size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-500 font-bold px-4">No configured report templates matched your filter requirements.</p>
                        </div>
                    )}

                    {/* Pagination for Templates */}
                    {templateTotalPages > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-4">
                            <button
                                onClick={() => setTemplatePage((p) => Math.max(p - 1, 1))}
                                disabled={templatePage === 1 || templatesLoading}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="text-xs font-bold text-slate-500">Page {templatePage} of {templateTotalPages}</span>
                            <button
                                onClick={() => setTemplatePage((p) => Math.min(p + 1, templateTotalPages))}
                                disabled={templatePage === templateTotalPages || templatesLoading}
                                className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* =================================================================
                VIEW TEMPLATE PARAMETERS MODAL
               ================================================================= */}
            {viewTemplate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setViewTemplate(null)} />

                    <div className="bg-white rounded-[2.5rem] max-w-5xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        <button
                            onClick={() => setViewTemplate(null)}
                            className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        {viewLoading ? (
                            <div className="py-20 flex flex-col items-center justify-center">
                                <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={32} />
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Parameters...</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                                        <ClipboardList className="text-[#3d3f96]" size={20} /> {viewTemplate.testName}
                                    </h2>
                                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100 text-[10px] font-black uppercase">
                                        {viewTemplate.gender || "Both"}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase">
                                        {viewTemplate.totalParametersCount ?? viewTemplate.parameters?.length ?? 0} Parameters
                                    </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-400 mb-6">
                                    Last Updated: {viewTemplate.updatedAt ? new Date(viewTemplate.updatedAt).toLocaleString() : "--"}
                                </p>

                                {viewTemplate.parameters?.[0]?.interpretation && (
                                    <div className="mb-6 p-4 bg-indigo-50/40 border border-indigo-100 rounded-2xl">
                                        <p className="text-[10px] font-black uppercase text-[#3d3f96]">Clinical Interpretation</p>
                                        <p className="text-xs font-semibold text-slate-700 mt-1 leading-relaxed">
                                            {viewTemplate.parameters[0].interpretation}
                                        </p>
                                    </div>
                                )}

                                <div className="border border-slate-100 rounded-2xl overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs table-auto">
                                            <thead>
                                                <tr className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-50 border-b border-slate-100">
                                                    <th className="text-left px-4 py-3">#</th>
                                                    <th className="text-left px-4 py-3">Parameter Name</th>
                                                    <th className="text-left px-4 py-3">Unit</th>
                                                    <th className="text-left px-4 py-3">Ref Range (Min - Max)</th>
                                                    <th className="text-center px-4 py-3">Type</th>
                                                    <th className="text-left px-4 py-3">Method</th>
                                                    <th className="text-left px-4 py-3">Machine</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                                {viewTemplate.parameters?.map((param, idx) => (
                                                    <tr key={param._id || idx} className="hover:bg-slate-50/50">
                                                        <td className="px-4 py-3 font-bold text-slate-400">{idx + 1}</td>
                                                        <td className="px-4 py-3 font-bold text-slate-800">
                                                            {param.name}
                                                            {idx > 0 && param.interpretation && (
                                                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{param.interpretation}</p>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-slate-600">{param.unit || "--"}</td>
                                                        <td className="px-4 py-3 font-bold text-[#3d3f96]">
                                                            {param.minRef || param.maxRef ? `${param.minRef || "--"} – ${param.maxRef || "--"}` : "--"}
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-black uppercase">
                                                                {param.type || "numeric"}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-slate-600">{param.method || "N/A"}</td>
                                                        <td className="px-4 py-3 font-semibold text-slate-600">{param.machine || "Automated Analyzer"}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="mt-8 pt-5 border-t border-slate-100 flex justify-end gap-3">
                                    <button
                                        onClick={() => setViewTemplate(null)}
                                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={() => openEditTemplateModal(viewTemplate)}
                                        className="px-5 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                                    >
                                        <Pencil size={13} /> Edit Parameters
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* =================================================================
                ADD / EDIT TEST PARAMETERS MODAL
               ================================================================= */}
            {showFormModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowFormModal(false)} />

                    <form
                        onSubmit={handleSaveTemplate}
                        className="bg-white rounded-[2.5rem] max-w-5xl w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100 max-h-[88vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    >
                        <button
                            type="button"
                            onClick={() => setShowFormModal(false)}
                            className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <div className="flex flex-wrap items-center gap-2.5 mb-6">
                            <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                                <Activity className="text-[#3d3f96]" size={20} />
                                {editingTemplateId ? "Edit Test Parameters" : "Add Test Parameters"}
                            </h2>
                            {linkedInventoryTest && (
                                <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-[#3d3f96] border border-indigo-100 text-[10px] font-black uppercase">
                                    Inventory Test Linked
                                </span>
                            )}
                        </div>

                        {/* Existing Gender Tabs Indicator (if multiple or existing templates exist for this test) */}
                        {existingGenderTemplates.length > 0 && (
                            <div className="mb-4 p-3 bg-slate-50 border border-slate-100 rounded-2xl flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-black uppercase text-slate-400 mr-1">Configured Genders:</span>
                                {['Both', 'Male', 'Female'].map((g) => {
                                    const exists = existingGenderTemplates.find((t) => t.gender === g);
                                    const isSelected = templateForm.gender === g;
                                    return (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => handleModalGenderChange(g)}
                                            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer border ${
                                                isSelected
                                                    ? 'bg-[#3d3f96] text-white border-[#3d3f96]'
                                                    : exists
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                                            }`}
                                        >
                                            {g} {exists ? `(${exists.parameters?.length || 0})` : '(+ New)'}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Test Name, Gender & Overall Interpretation */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
                            <div className="sm:col-span-8">
                                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Exact Test Name *</label>
                                <input
                                    type="text"
                                    required
                                    readOnly={Boolean(linkedInventoryTest)}
                                    placeholder="e.g. Complete Blood Count (CBC)"
                                    value={templateForm.testName}
                                    onChange={(e) => setTemplateForm({ ...templateForm, testName: e.target.value })}
                                    className={`w-full mt-1 px-4 py-3 border border-slate-100 rounded-2xl text-xs font-bold outline-none transition-all ${
                                        linkedInventoryTest
                                            ? 'bg-slate-100 text-slate-600 cursor-not-allowed'
                                            : 'bg-slate-50 text-slate-700 focus:border-[#3d3f96] focus:bg-white'
                                    }`}
                                />
                            </div>

                            <div className="sm:col-span-4">
                                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Target Gender</label>
                                <select
                                    value={templateForm.gender}
                                    onChange={(e) => handleModalGenderChange(e.target.value)}
                                    className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                                >
                                    <option value="Both">Both</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>

                            <div className="sm:col-span-12">
                                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">
                                    Overall Clinical Interpretation (Automatically saved on 1st parameter)
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="e.g. BLOOD COUNTS: The cell morphology is well preserved for 24hrs."
                                    value={templateForm.interpretation}
                                    onChange={(e) => setTemplateForm({ ...templateForm, interpretation: e.target.value })}
                                    className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all resize-none"
                                />
                            </div>
                        </div>

                        {/* Sub-Parameters Builder */}
                        <div className="space-y-4 mb-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                    Parameters ({templateForm.parameters.length})
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowQuickAdd((s) => !s)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                    >
                                        <ListPlus size={13} /> Quick Paste Names
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAddParamRow}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-[#3d3f96] rounded-xl text-xs font-bold transition-all cursor-pointer"
                                    >
                                        <Plus size={13} /> Add Parameter
                                    </button>
                                </div>
                            </div>

                            {/* Quick Paste Multiple Parameter Names */}
                            {showQuickAdd && (
                                <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-2xl space-y-2">
                                    <p className="text-[10px] font-black uppercase text-[#3d3f96]">
                                        Paste comma or line-separated parameter names to add rows quickly
                                    </p>
                                    <textarea
                                        rows={2}
                                        placeholder="Haemoglobin (HB), Red Blood Cell Count (RBC), Platelet Count (PLT)"
                                        value={quickAddText}
                                        onChange={(e) => setQuickAddText(e.target.value)}
                                        className="w-full p-3 bg-white border border-indigo-100 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] resize-none"
                                    />
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowQuickAdd(false)}
                                            className="px-3 py-1.5 bg-white text-slate-500 rounded-lg text-[11px] font-bold border border-slate-200 cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleQuickAddMultiple}
                                            className="px-4 py-1.5 bg-[#3d3f96] text-white rounded-lg text-[11px] font-bold cursor-pointer"
                                        >
                                            Generate Rows
                                        </button>
                                    </div>
                                </div>
                            )}

                            {templateForm.parameters.map((param, idx) => (
                                <div key={idx} className="p-4 bg-slate-50/70 rounded-3xl border border-slate-100 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black uppercase tracking-wider text-[#3d3f96]">
                                            Parameter #{idx + 1}
                                        </span>
                                        {templateForm.parameters.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveParamRow(idx)}
                                                className="text-slate-400 hover:text-[#EB333C] p-1 rounded-lg transition-all cursor-pointer"
                                                title="Remove Parameter"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <div className="lg:col-span-2">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Parameter Name *</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. Haemoglobin (HB)"
                                                value={param.name}
                                                onChange={(e) => handleParamChange(idx, 'name', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Unit</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. g/dL"
                                                value={param.unit}
                                                onChange={(e) => handleParamChange(idx, 'unit', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Type</label>
                                            <select
                                                value={param.type}
                                                onChange={(e) => handleParamChange(idx, 'type', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] cursor-pointer"
                                            >
                                                <option value="numeric">numeric</option>
                                                <option value="text">text</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Min Ref</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 13.0 or Negative"
                                                value={param.minRef}
                                                onChange={(e) => handleParamChange(idx, 'minRef', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Max Ref</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 17.0"
                                                value={param.maxRef}
                                                onChange={(e) => handleParamChange(idx, 'maxRef', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Method</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. SPECTROPHOTOMETRY"
                                                value={param.method}
                                                onChange={(e) => handleParamChange(idx, 'method', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Machine / Analyzer</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. YUMIZEN H2500"
                                                value={param.machine}
                                                onChange={(e) => handleParamChange(idx, 'machine', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>

                                        <div className="sm:col-span-2 lg:col-span-4">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Parameter-Level Interpretation (Optional)</label>
                                            <input
                                                type="text"
                                                placeholder="Optional note specific to this parameter..."
                                                value={param.interpretation}
                                                onChange={(e) => handleParamChange(idx, 'interpretation', e.target.value)}
                                                className="w-full mt-0.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowFormModal(false)}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="px-6 py-2.5 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2"
                            >
                                {actionLoading && <Loader2 size={14} className="animate-spin" />}
                                <span>{editingTemplateId ? "Update Parameters" : "Save Parameters"}</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* =================================================================
                BULK UPLOAD CSV / EXCEL MODAL
               ================================================================= */}
            {showUploadModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowUploadModal(false)} />

                    <form
                        onSubmit={handleBulkUploadSubmit}
                        className="bg-white rounded-[2rem] max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative z-10"
                    >
                        <button
                            type="button"
                            onClick={() => setShowUploadModal(false)}
                            className="absolute top-5 right-5 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={16} />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3d3f96] flex items-center justify-center mb-4">
                            <FileSpreadsheet size={24} />
                        </div>

                        <h3 className="text-lg font-black text-slate-900">Bulk Upload Report Parameters</h3>
                        <p className="text-xs text-slate-500 font-semibold mt-1 leading-relaxed">
                            Upload a <span className="text-slate-700 font-bold">.csv, .tsv, .xlsx,</span> or <span className="text-slate-700 font-bold">.xls</span> spreadsheet. Rows with the same testName + gender are grouped automatically.
                        </p>

                        <div className="mt-4 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] text-slate-600 space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="font-black uppercase text-[10px] text-slate-400">Expected Columns</span>
                                <button
                                    type="button"
                                    onClick={handleDownloadSampleCSV}
                                    className="inline-flex items-center gap-1 text-[10px] font-black text-[#3d3f96] hover:underline cursor-pointer"
                                >
                                    <Download size={11} /> Sample CSV
                                </button>
                            </div>
                            <p className="font-semibold leading-relaxed">
                                <span className="text-slate-800 font-bold">Required:</span> testName, parameterName<br />
                                <span className="text-slate-800 font-bold">Optional:</span> gender, unit, minRef, maxRef, method, machine, interpretation
                            </p>
                        </div>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-4 border-2 border-dashed border-slate-200 hover:border-[#3d3f96] rounded-2xl p-6 text-center cursor-pointer transition-all bg-slate-50/40"
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv,.tsv,.xlsx,.xls"
                                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                className="hidden"
                            />
                            <Upload size={24} className="mx-auto text-[#3d3f96] mb-2" />
                            {uploadFile ? (
                                <div>
                                    <p className="text-xs font-black text-slate-800">{uploadFile.name}</p>
                                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                                        {(uploadFile.size / 1024).toFixed(1)} KB • Click to replace
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-xs font-bold text-slate-600">Click to select spreadsheet file</p>
                                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Supports CSV, TSV, XLSX, XLS</p>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-6">
                            <button
                                type="button"
                                onClick={() => setShowUploadModal(false)}
                                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading || !uploadFile}
                                className="py-3 bg-[#3d3f96] hover:bg-[#2d2f75] disabled:opacity-50 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                                <span>Upload & Import</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* =================================================================
                DELETE CONFIRMATION MODAL
               ================================================================= */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setDeleteTarget(null)}
                    />

                    <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#EB333C] flex items-center justify-center mb-4 mx-auto">
                            <AlertCircle size={24} />
                        </div>

                        <h3 className="text-base font-black text-slate-900">Confirm Deletion</h3>
                        <p className="text-xs text-slate-500 font-medium mt-1.5 leading-relaxed">
                            Are you sure you want to delete the parameters template for{" "}
                            <span className="font-bold text-slate-800">"{deleteTarget.testName}"</span>
                            {deleteTarget.gender ? ` (${deleteTarget.gender})` : ''}? This action cannot be undone.
                        </p>

                        <div className="grid grid-cols-2 gap-3 w-full mt-6">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={actionLoading}
                                className="py-3 bg-[#EB333C] hover:bg-red-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                {actionLoading ? <Loader2 size={12} className="animate-spin" /> : <span>Delete Template</span>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}