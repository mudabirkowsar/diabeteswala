"use client";
import React, { useState, useEffect, useMemo } from 'react';
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
    ToggleLeft,
    ToggleRight,
    CheckCircle2,
    Layers,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminAPI from '../../../../../services/AdminAPI';

const ITEMS_PER_PAGE = 8;

const INITIAL_CATEGORY_FORM = {
    name: '',
    description: '',
    isActive: true,
};

export default function ManageCategories({ onCategoriesChanged, openCreateSignal }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Filter & Pagination
    const [search, setSearch] = useState('');
    const [filterIsActive, setFilterIsActive] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_CATEGORY_FORM);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const params = {
                ...(filterIsActive === '' ? { all: 'true' } : { isActive: filterIsActive }),
                ...(search.trim() && { search: search.trim() }),
            };
            const res = await AdminAPI.getSubscriptionCategories(params);
            if (res && res.success) {
                setCategories(res.data || []);
            } else {
                toast.error(res?.message || 'Failed to load subscription categories.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error loading subscription categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setCurrentPage(1);
        fetchCategories();
    }, [filterIsActive]);

    // Trigger Create modal from parent header button
    useEffect(() => {
        if (openCreateSignal > 0) {
            openCreateModal();
        }
    }, [openCreateSignal]);

    const totalPages = Math.max(1, Math.ceil(categories.length / ITEMS_PER_PAGE));
    const paginatedCategories = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return categories.slice(start, start + ITEMS_PER_PAGE);
    }, [categories, currentPage]);

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(INITIAL_CATEGORY_FORM);
        setShowModal(true);
    };

    const openEditModal = (cat) => {
        setEditingId(cat._id);
        setFormData({
            name: cat.name || '',
            description: cat.description || '',
            isActive: cat.isActive !== undefined ? cat.isActive : true,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.error('Category name is required.');
            return;
        }

        const payload = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            isActive: Boolean(formData.isActive),
        };

        setActionLoading(true);
        try {
            const res = editingId
                ? await AdminAPI.adminUpdateSubscriptionCategory(editingId, payload)
                : await AdminAPI.adminCreateSubscriptionCategory(payload);

            if (res && res.success) {
                toast.success(
                    res.message ||
                    (editingId
                        ? 'Subscription category updated successfully.'
                        : 'Subscription category created successfully.')
                );
                setShowModal(false);
                setEditingId(null);
                fetchCategories();
                onCategoriesChanged?.();
            } else {
                toast.error(res?.message || 'Failed to save category.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error saving subscription category.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleStatus = async (cat) => {
        setActionLoading(true);
        try {
            const res = await AdminAPI.adminToggleSubscriptionCategoryStatus(cat._id);
            if (res && res.success) {
                toast.success(res.message || 'Category status updated.');
                fetchCategories();
                onCategoriesChanged?.();
            } else {
                toast.error(res?.message || 'Failed to update category status.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error updating category status.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setActionLoading(true);
        try {
            const res = await AdminAPI.adminDeleteSubscriptionCategory(deleteTarget._id);
            if (res && res.success) {
                toast.success(res.message || 'Subscription category deleted successfully.');
                setDeleteTarget(null);
                fetchCategories();
                onCategoriesChanged?.();
            } else {
                toast.error(res?.message || 'Failed to delete category.');
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Error deleting subscription category.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReset = () => {
        setSearch('');
        setFilterIsActive('');
        setCurrentPage(1);
        setTimeout(() => fetchCategories(), 0);
    };

    return (
        <div>
            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 relative">
                        <Search
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            size={16}
                        />
                        <input
                            type="text"
                            placeholder="Search categories by name... (Press Enter)"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setCurrentPage(1);
                                    fetchCategories();
                                }
                            }}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white transition-all"
                        />
                    </div>

                    <div className="md:col-span-4">
                        <select
                            value={filterIsActive}
                            onChange={(e) => setFilterIsActive(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none focus:border-[#3d3f96] focus:bg-white transition-all cursor-pointer"
                        >
                            <option value="">Status (All)</option>
                            <option value="true">Active Only</option>
                            <option value="false">Inactive Only</option>
                        </select>
                    </div>

                    <div className="md:col-span-1 flex items-center justify-center">
                        <button
                            onClick={handleReset}
                            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <Loader2 className="animate-spin text-[#3d3f96] mb-3" size={36} />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Loading Subscription Categories...
                    </p>
                </div>
            ) : paginatedCategories.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-[780px] table-auto align-middle">
                            <thead>
                                <tr className="text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/50 border-b border-slate-100">
                                    <th className="text-center px-6 py-4 w-16">S No.</th>
                                    <th className="text-left px-6 py-4">Category Name</th>
                                    <th className="text-left px-6 py-4">Description</th>
                                    <th className="text-center px-6 py-4 w-36">Active Status</th>
                                    <th className="text-center px-6 py-4 w-28">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {paginatedCategories.map((cat, index) => (
                                    <tr
                                        key={cat._id}
                                        className="hover:bg-slate-50/40 transition-colors duration-150"
                                    >
                                        <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">
                                            {String(
                                                (currentPage - 1) * ITEMS_PER_PAGE + index + 1
                                            ).padStart(2, '0')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#3d3f96] shrink-0">
                                                    <Layers size={16} />
                                                </div>
                                                <span className="font-bold text-slate-800 tracking-tight">
                                                    {cat.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-xs text-slate-500 font-semibold max-w-[380px] line-clamp-2">
                                                {cat.description || 'No description provided'}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleToggleStatus(cat)}
                                                    disabled={actionLoading}
                                                    className="focus:outline-none cursor-pointer disabled:opacity-50"
                                                    title={cat.isActive ? 'Set Inactive' : 'Set Active'}
                                                >
                                                    {cat.isActive ? (
                                                        <ToggleRight className="text-[#3d3f96]" size={28} />
                                                    ) : (
                                                        <ToggleLeft className="text-slate-300" size={28} />
                                                    )}
                                                </button>
                                                <span
                                                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${cat.isActive
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-400'
                                                        }`}
                                                >
                                                    {cat.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center justify-center gap-1.5">
                                                <button
                                                    onClick={() => openEditModal(cat)}
                                                    className="p-2 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-[#3d3f96] border border-indigo-100 transition-all cursor-pointer"
                                                    title="Edit Category"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(cat)}
                                                    className="p-2 rounded-xl bg-red-50/70 hover:bg-red-100 text-red-600 border border-red-100 transition-all cursor-pointer"
                                                    title="Delete Category"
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
                    <Layers size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-500 font-bold px-4">No subscription categories found.</p>
                    <button
                        onClick={openCreateModal}
                        className="mt-4 inline-flex items-center gap-2 bg-[#3d3f96] hover:bg-[#2d2f75] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        <Plus size={14} /> Create First Category
                    </button>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="text-xs font-bold text-slate-500">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {/* Create / Edit Category Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                    />
                    <form
                        onSubmit={handleSubmit}
                        className="bg-white rounded-[2.5rem] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative z-10 border border-slate-100"
                    >
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <h2 className="text-xl font-black text-slate-800 tracking-tight mb-1 flex items-center gap-2">
                            <Layers className="text-[#3d3f96]" size={20} />
                            {editingId ? 'Edit Subscription Category' : 'Create Subscription Category'}
                        </h2>
                        <p className="text-xs font-semibold text-slate-400 mb-6">
                            Add or update a category for organizing healthcare subscription plans.
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                    Category Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Elder Care"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                    Description (Optional)
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="e.g. Senior citizen preventive and chronic healthcare plans"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData((prev) => ({ ...prev, description: e.target.value }))
                                    }
                                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-[#3d3f96] focus:bg-white resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div>
                                    <p className="text-xs font-bold text-slate-700">Active Status</p>
                                    <p className="text-[11px] font-semibold text-slate-400">
                                        Controls whether this category is available on the platform.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
                                    }
                                    className="cursor-pointer focus:outline-none"
                                >
                                    {formData.isActive ? (
                                        <ToggleRight className="text-[#3d3f96]" size={32} />
                                    ) : (
                                        <ToggleLeft className="text-slate-300" size={32} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="px-6 py-3 bg-[#3d3f96] hover:bg-[#2d2f75] text-white rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                            >
                                {actionLoading ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <CheckCircle2 size={14} />
                                )}
                                <span>{editingId ? 'Update Category' : 'Create Category'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => setDeleteTarget(null)}
                    />
                    <div className="bg-white rounded-[2rem] max-w-md w-full p-6 shadow-2xl border border-slate-100 relative z-10 text-center">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 mx-auto bg-red-50 text-[#EB333C]">
                            <Trash2 size={24} />
                        </div>
                        <h3 className="text-base font-black text-slate-900">Delete Category?</h3>
                        <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                            Are you sure you want to delete{' '}
                            <span className="font-bold text-slate-700">&quot;{deleteTarget.name}&quot;</span>?
                            Categories linked to existing diseases or plans cannot be deleted.
                        </p>
                        <div className="grid grid-cols-2 gap-3 w-full mt-6">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={actionLoading}
                                className="py-3 bg-[#EB333C] hover:bg-red-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                {actionLoading ? (
                                    <Loader2 size={12} className="animate-spin" />
                                ) : (
                                    <span>Confirm Delete</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}