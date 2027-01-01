import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// 1. Public Instance: For data accessible without login
const publicApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 2. Private (Authenticated) Instance: For user-specific/protected actions
const authApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to attach token to all private requests
authApi.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

const AdminAPI = {
    registerAdmin: async (adminData) => {
        const response = await publicApi.post('/api/auth/admin/register', adminData);
        return response.data;
    },
    loginAdmin: async (credentials) => {
        const response = await publicApi.post('/api/auth/admin/login', credentials);
        return response.data;
    },
    getAdminProfile: async () => {
        const response = await authApi.get('/api/auth/admin/profile');
        return response.data;
    },
    updateAdminProfile: async (profileData) => {
        const response = await authApi.put('/api/auth/admin/update', profileData);
        return response.data;
    },

    // ==========================================================
    // --- ADMIN DOCTOR RESCHEDULE POLICY CONFIGURATION APIS ----
    // ==========================================================

    // --- 1. Update Doctor Reschedule Limit ---
    updateDoctorRescheduleLimit: async (limitPayload) => {
        // limitPayload: { limit: 3 } (Number or String indicating max allowed reschedules)
        const response = await authApi.patch('/admin/doctor/update-reschedule-limit', limitPayload);
        return response.data;
    },

    // --- 2. Get Current Doctor Reschedule Limit ---
    getDoctorRescheduleLimit: async () => {
        // Fetches the active platform-wide reschedule limit (returns default 2 if unconfigured)
        const response = await authApi.get('/admin/doctor/reschedule-limit');
        return response.data;
    },

    // ===================================================
    // --- ADMIN PROFILE UPDATE APPROVAL APIS ------------
    // ===================================================

    getProfileUpdateRequests: async (params) => {
        const response = await authApi.get('/api/admin/profile-update', { params });
        return response.data;
    },

    getProfileUpdateRequestDetails: async (requestId) => {
        const response = await authApi.get(`/api/admin/profile-update/${requestId}`);
        return response.data;
    },

    processProfileUpdateRequest: async (requestId, actionPayload) => {
        const response = await authApi.post(`/api/admin/profile-update/${requestId}/action`, actionPayload);
        return response.data;
    },

    // ===================================================
    // --- ADMIN COD POLICY CONFIGURATION APIS -----------
    // ===================================================
    getAllVendorsCodConfig: async () => {
        const response = await authApi.get('/api/admin/policy-config/cod');
        return response.data;
    },
    toggleVendorCodStatus: async (payload) => {
        const response = await authApi.post('/api/admin/policy-config/cod/toggle', payload);
        return response.data;
    },

    // ==========================================================
    // --- ADMIN DELIVERY & LOGISTICS PRICING ENGINE APIS ------
    // ==========================================================
    saveAdminDeliveryCharges: async (chargesPayload) => {
        const response = await authApi.post('/provider/delivery-charges/admin/save', chargesPayload);
        return response.data;
    },
    getAdminDeliveryCharges: async (params) => {
        const response = await authApi.get('/provider/delivery-charges/admin/my-charges', { params });
        return response.data;
    },
    updateAdminGlobalDeliveryCharges: async (chargesPayload) => {
        const response = await authApi.put('/provider/delivery-charges/admin/update', chargesPayload);
        return response.data;
    },
    updateAdminDeliveryChargesById: async (id, chargesPayload) => {
        const response = await authApi.put(`/provider/delivery-charges/admin/update/${id}`, chargesPayload);
        return response.data;
    },

    // ===================================================
    // --- DOCTOR MASTER DATA (SPECIALIZATION & QUAL) -----
    // ===================================================
    addSpecialization: async (specializationData) => {
        const response = await authApi.post('/admin/doctor-data/add-specialization', specializationData);
        return response.data;
    },

    getSpecializations: async () => {
        const response = await publicApi.get('/admin/doctor-data/specializations');
        return response.data;
    },

    updateSpecialization: async (id, specializationData) => {
        const response = await authApi.put(`/admin/doctor-data/update-specialization/${id}`, specializationData);
        return response.data;
    },

    deleteSpecialization: async (id) => {
        const response = await authApi.delete(`/admin/doctor-data/delete-specialization/${id}`);
        return response.data;
    },

    addQualification: async (qualificationData) => {
        const response = await authApi.post('/admin/doctor-data/add-qualification', qualificationData);
        return response.data;
    },

    getQualifications: async () => {
        const response = await publicApi.get('/admin/doctor-data/qualifications');
        return response.data;
    },

    updateQualification: async (id, qualificationData) => {
        const response = await authApi.put(`/admin/doctor-data/update-qualification/${id}`, qualificationData);
        return response.data;
    },

    deleteQualification: async (id) => {
        const response = await authApi.delete(`/admin/doctor-data/delete-qualification/${id}`);
        return response.data;
    },

    // ===================================================
    // --- ADMIN CLINIC DOCTOR APPROVAL APIS -------------
    // ===================================================
    getClinicDoctorsApprovalList: async (params) => {
        const response = await authApi.get('/api/admin/clinic/doctors/list', { params });
        return response.data;
    },

    getClinicDoctorApprovalDetails: async (id) => {
        const response = await authApi.get(`/api/admin/clinic/doctors/details/${id}`);
        return response.data;
    },

    approveRejectClinicDoctor: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/clinic/doctors/approve/${id}`, payload);
        return response.data;
    },

    // ===================================================
    // --- ADMIN CLINIC AMBULANCE APPROVAL APIS ---------
    // ===================================================
    getClinicAmbulancesApprovalList: async (params) => {
        const response = await authApi.get('/api/admin/approval/ambulance', { params });
        return response.data;
    },

    approveClinicAmbulance: async (id) => {
        const response = await authApi.patch(`/api/admin/approval/ambulance/approve/${id}`);
        return response.data;
    },

    rejectClinicAmbulance: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/approval/ambulance/reject/${id}`, payload);
        return response.data;
    },
    // --- 1. Get Approved Clinics with Appointment Counts (Screen 1) ---
    getApprovedClinicsWithAppointments: async (params) => {
        // params (optional): { page: 1, limit: 10, search: '', city: '' }
        const response = await authApi.get('/api/admin/clinic-appointments/clinics', { params });
        return response.data;
    },

    // --- 2. Get Specific Clinic Appointments (Screen 2 / Modal) ---
    getClinicAppointmentsById: async (clinicId, params) => {
        // clinicId: Clinic unique ObjectID (_id)
        // params (optional): { page: 1, limit: 50, status: '', bookingType: '', search: '' }
        const response = await authApi.get(`/api/admin/clinic-appointments/${clinicId}/appointments`, { params });
        return response.data;
    },

    // --- 3. Get Cancelled Clinic Appointments List (Screen 3) ---
    getCancelledClinicAppointments: async (params) => {
        // params (optional): { page: 1, limit: 20, clinicId: '', search: '' }
        const response = await authApi.get('/api/admin/clinic-appointments/cancelled-appointments', { params });
        return response.data;
    },

    // //Manage health plans
    // /**
    //  * 1.1 Get All Healthy Plans with Dynamic Subscriber Counts
    //  * @param {Object} params - Query filters { mainCategory, subCategory, programType, daysCount, search, page, limit }
    //  * @example AdminAPI.getAllHealthyPlans({ mainCategory: 'Women', subCategory: 'PCOD / PCOS Care', page: 1, limit: 20 })
    //  */
    // getAllHealthyPlansAdmin: async (params = {}) => {
    //     const response = await authApi.get('/admin/food/plan-orders/healthy-plans', { params });
    //     return response.data;
    // },

    // /**
    //  * 1.2 Get Single Healthy Plan Details with Subscribed Users List
    //  * @param {string} id - Healthy Plan MongoDB _id (e.g. "6aab921903d5cec8e2745d3e") or planId (e.g. "HLP-102")
    //  * @example AdminAPI.getHealthyPlanDetailsWithSubscribers('6aab921903d5cec8e2745d3e')
    //  */
    // getHealthyPlanDetailsWithSubscribersAdmin: async (id) => {
    //     const response = await authApi.get(`/admin/food/plan-orders/healthy-plans/${id}`);
    //     return response.data;
    // },

    // ===================================================
    // --- ADMIN PEAK ORDER CHARGES APIS -----------------
    // ===================================================

    getPeakCharges: async () => {
        // Fetches Breakfast, Lunch, Dinner, and Global active peak surcharges and toggle states
        const response = await authApi.get('/admin/food/peak-charges');
        return response.data;
    },

    savePeakCharges: async (chargesPayload) => {
        // chargesPayload: { isGlobalActive, breakfast: { charge, isActive }, lunch: { charge, isActive }, dinner: { charge, isActive } }
        const response = await authApi.post('/admin/food/peak-charges/save', chargesPayload);
        return response.data;
    },

    togglePeakChargeSlot: async (slotName) => {
        // slotName: 'breakfast' | 'lunch' | 'dinner' | 'global'
        const response = await authApi.patch(`/admin/food/peak-charges/toggle-slot/${slotName}`);
        return response.data;
    },


    //Clinic Management APIs
    getClinicsList: async (params) => {
        const response = await authApi.get('/api/admin/clinic/list', { params });
        return response.data;
    },

    getClinicDetailAdmin: async (id) => {
        const response = await authApi.get(`/api/admin/clinic/details/${id}`)
        return response.data
    },

    approveRejectClinic: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/clinic/approve/${id}`, payload);
        return response.data;
    },

    toggleClinicActive: async (id) => {
        const response = await authApi.patch(`/api/admin/clinic/toggle-active/${id}`);
        return response.data;
    },


    //Lab Management APIs
    getLabsApprovalList: async (params) => {
        const response = await authApi.get('/api/admin/approval/lab', { params });
        return response.data;
    },

    approveLabProfile: async (id) => {
        const response = await authApi.patch(`/api/admin/approval/lab/approve/${id}`);
        return response.data;
    },

    rejectLabProfile: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/approval/lab/reject/${id}`, payload);
        return response.data;
    },

    toggleLabActive: async (id) => {
        const response = await authApi.patch(`/admin/lab/toggle-active/${id}`);
        return response.data;
    },

    // 1. Bulk upload master tests via Excel/CSV spreadsheet
    uploadMasterTests: async (fileOrFormData) => {
        let formData;
        if (fileOrFormData instanceof FormData) {
            formData = fileOrFormData;
        } else {
            formData = new FormData();
            formData.append('file', fileOrFormData);
        }

        const response = await authApi.post('/admin/lab/tests/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // 2. Get paginated master test list (defaults to page 1)
    getMasterTestsList: async (page = 1) => {
        const response = await authApi.get('/admin/lab/tests/list/test', {
            params: { page },
        });
        return response.data;
    },

    // 3. Edit master test details by ID
    editMasterTest: async (id, testData) => {
        const response = await authApi.put(`/admin/lab/tests/edit/test/${id}`, testData);
        return response.data;
    },

    // 4. Delete a master test by ID
    deleteMasterTest: async (id) => {
        const response = await authApi.delete(`/admin/lab/tests/delete/test/${id}`);
        return response.data;
    },

    // 1. Fetch pending lab test & package requests
    getPendingLabPackageRequest: async () => {
        const response = await authApi.get('/admin/lab/tests/requests/pending');
        return response.data;
    },

    // 2. Approve or Reject a lab package/test request
    // payload: { status: 'Approved' | 'Rejected', adminComment: '...' }
    reviewLabPackageRequest: async (requestId, payload) => {
        const response = await authApi.put(`/admin/lab/tests/requests/approve/${requestId}`, payload);
        return response.data;
    },

    // 3. Approve a lab package/test request
    approveLabPackageRequest: async (requestId, adminComment = 'Approved and added to master catalog.') => {
        const response = await authApi.put(`/admin/lab/tests/requests/approve/${requestId}`, {
            status: 'Approved',
            adminComment,
        });
        return response.data;
    },

    // 4. Reject a lab package/test request with a reason
    rejectLabPackageRequest: async (requestId, adminComment) => {
        const response = await authApi.put(`/admin/lab/tests/requests/approve/${requestId}`, {
            status: 'Rejected',
            adminComment,
        });
        return response.data;
    },

    // 1. Admin: Create a new platform master health package
    // Accepts either the raw payload object or { type: "package", payload: { ... } }
    adminCreateMasterPackage: async (packageData) => {
        const body = packageData.type && packageData.payload
            ? packageData
            : { type: 'package', payload: packageData };
        const response = await authApi.post('/admin/lab/tests/create', body);
        return response.data;
    },

    // 2. Admin: Get all master packages list (paginated with vendor counts & min prices)
    // params: { page: 1, limit: 20 }
    adminGetMasterPackages: async (params = { page: 1, limit: 20 }) => {
        const response = await authApi.get('/admin/lab/tests/master-packages', {
            params,
        });
        return response.data;
    },
    // Fetch the public master diagnostic tests catalog (supports department filter & keyword search)
    // params: { mainCategory: 'Infection', search: 'Procalcitonin' }
    getMasterTestsCatalog: async (params = {}) => {
        const response = await publicApi.get('/provider/labs/services/tests/master-tests', {
            params,
        });
        return response.data;
    },

    // 3. Admin: Edit an existing master package by ID
    adminEditMasterPackage: async (id, updateData) => {
        const response = await authApi.put(`/admin/lab/tests/edit/package/${id}`, updateData);
        return response.data;
    },

    // 4. Admin: Toggle activate / deactivate status of a master package
    adminToggleMasterPackageStatus: async (id) => {
        const response = await authApi.patch(`/admin/lab/tests/toggle/package/${id}`);
        return response.data;
    },

    // 5. Admin: Permanently delete a master health package
    adminDeleteMasterPackage: async (id) => {
        const response = await authApi.delete(`/admin/lab/tests/delete/package/${id}`);
        return response.data;
    },

    // 1. Admin: Get diagnostic lab vendors ranked by highest total orders
    // params: { page: 1, limit: 20, search: 'Lal', city: 'Mohali', profileStatus: 'Approved', isActive: true }
    adminGetLabVendorsByOrders: async (params = {}) => {
        const response = await authApi.get('/admin/lab/vendors-by-orders', {
            params,
        });
        return response.data;
    },

    // 2. Admin: Get bookings list for a selected vendor
    // params: { labId: '6a7ebef60687d3775aae0fde', status: 'Confirmed', collectionType: 'Home Collection', search: 'ORD-369', page: 1, limit: 20 }
    adminGetVendorBookings: async (params = {}) => {
        const response = await authApi.get('/admin/lab/bookings', {
            params,
        });
        return response.data;
    },

    // 3. Admin: Get complete information and tracking details for a single booking
    // orderId: MongoDB _id or string bookingId (e.g., 'ORD-369539524')
    adminGetBookingDetails: async (orderId) => {
        const response = await authApi.get(`/admin/lab/bookings/details/${orderId}`);
        return response.data;
    },

    // ==========================================
    // --- PHARMACY APPROVAL WORKFLOW APIS -----
    // ==========================================
    getPharmaciesList: async (params) => {
        const response = await authApi.get('/api/admin/approval/pharmacy', { params });
        return response.data;
    },

    approvePharmacy: async (id) => {
        const response = await authApi.patch(`/api/admin/approval/pharmacy/approve/${id}`);
        return response.data;
    },

    rejectPharmacy: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/approval/pharmacy/reject/${id}`, payload);
        return response.data;
    },

    togglePharmacyActive: async (id) => {
        const response = await authApi.patch(`/admin/pharmacy/status/active-inactive/${id}`);
        return response.data;
    },

    // ==========================================
    // --- MEDICINE MANAGEMENT APIS -------------
    // ==========================================

    bulkUploadMedicines: async (formData) => {
        const response = await authApi.post('/admin/pharmacy/medicine/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    createMedicine: async (medicineData) => {
        const response = await authApi.post('/admin/pharmacy/medicine/create', medicineData);
        return response.data;
    },

    getMedicinesList: async (params) => {
        const response = await authApi.get('/admin/pharmacy/medicine/list', { params });
        return response.data;
    },

    getMedicineDetails: async (id) => {
        const response = await authApi.get(`/admin/pharmacy/medicine/details/${id}`);
        return response.data;
    },

    searchMedicines: async (searchData) => {
        const response = await authApi.post('/admin/pharmacy/medicine/search', searchData);
        return response.data;
    },

    updateMedicine: async (id, medicineData) => {
        const response = await authApi.put(`/admin/pharmacy/medicine/update/${id}`, medicineData);
        return response.data;
    },

    deleteMedicine: async (id) => {
        const response = await authApi.delete(`/admin/pharmacy/medicine/delete/${id}`);
        return response.data;
    },

    //Manage HSN
    // --- 1. Admin Create HSN Code Master Entry ---
    createAdminHsnMasterEntry: async (data) => {
        // data: { hsnCode: "30049099", description: "Medicaments consisting of mixed or unmixed products for therapeutic uses", totalGstPercent: 12 }
        const response = await authApi.post('/admin/pharmacy/tax-config/hsn/create', data);
        return response.data;
    },

    // --- 2. Get All Active HSN Codes (Public / Dropdown List) ---
    getAllActiveHsnCodes: async () => {
        const response = await authApi.get('/admin/pharmacy/tax-config/hsn/list');
        return response.data;
    },

    // --- 3. Admin Get All Pharmacy HSN Requests List ---
    getAdminPharmacyHsnRequests: async (params) => {
        // params (optional): { status: 'Pending' | 'Approved' | 'Rejected' }
        const response = await authApi.get('/admin/pharmacy/tax-config/hsn-requests/list', { params });
        return response.data;
    },

    // --- 4. Admin Review Pharmacy HSN Request (Approve / Reject) ---
    reviewAdminPharmacyHsnRequest: async (requestId, data) => {
        // requestId: HsnRequest unique ObjectID (_id)
        // data (Approve): { action: "Approved", finalTaxPercent: 12 }
        // data (Reject): { action: "Rejected", rejectionReason: "Incorrect HSN code format for this category." }
        const response = await authApi.put(`/admin/pharmacy/tax-config/hsn-requests/action/${requestId}`, data);
        return response.data;
    },
    //hike/medicine
    // --- 1. Get All Pending Pharmacy Medicine Requests (Admin Panel) ---
    getAdminPendingMedicineRequests: async () => {
        const response = await authApi.get('/admin/pharmacy/medicine/requests/pending');
        return response.data;
    },

    // --- 2. Approve Pharmacy Medicine Request ---
    approveAdminMedicineRequest: async (requestId) => {
        // requestId: MasterRequest unique ObjectID (_id)
        const response = await authApi.put(`/admin/pharmacy/medicine/requests/approve/${requestId}`);
        return response.data;
    },

    // --- 3. Reject Pharmacy Medicine Request ---
    rejectAdminMedicineRequest: async (requestId, data = {}) => {
        // requestId: MasterRequest unique ObjectID (_id)
        // data (optional): { adminComment: "This medicine already exists under the name 'Acivir-400 DT'. Please check the master catalog before requesting." }
        const response = await authApi.put(`/admin/pharmacy/medicine/requests/reject/${requestId}`, data);
        return response.data;
    },
    // --- 1. Get All Pharmacy Medicine & MRP Increase Requests (List & Filter) ---
    getAdminMedicineAndMrpRequests: async (params) => {
        // params (optional): { status: 'Pending' | 'Approved' | 'Rejected', page: 1, limit: 20 }
        const response = await authApi.get('/admin/pharmacy/medicine/increase/requests', { params });
        return response.data;
    },

    // --- 2. Handle Pharmacy Medicine & MRP Increase Request Action (Approve / Reject) ---
    handleAdminMedicineAndMrpRequestAction: async (requestId, data) => {
        // requestId: MasterRequest unique ObjectID (_id)
        // data (Approve): { action: "Approved", adminComment: "Verified against physical manufacturer batch pricing." }
        // data (Reject): { action: "Rejected", adminComment: "Proposed MRP exceeds standard government limit." }
        const response = await authApi.post(`/admin/pharmacy/medicine/increase/requests/${requestId}`, data);
        return response.data;
    },

    // =========================================================================
    // ADMIN PHARMACY ORDERS MANAGEMENT (RBAC TAB ID 5)
    // =========================================================================

    // --- 1. Step 1: Vendors List with Order Statistics ---
    adminGetPharmacyVendorsForOrders: async (params) => {
        // params (optional): { page: 1, limit: 25 }
        const response = await authApi.get('/admin/pharmacy/vendors-list', { params });
        return response.data;
    },

    // --- 2. Step 2: Specific Pharmacy Store Orders on Click ---
    adminGetOrdersByPharmacyId: async (pharmacyId, params) => {
        // pharmacyId: MongoDB Document _id of the pharmacy store
        // params (optional): { status: "Placed" | "Packed" | "Shipped" | "Delivered" | "Cancelled", orderType: "General" | "Prescription", isRapid: true | false, page: 1, limit: 20 }
        const response = await authApi.get(`/admin/pharmacy/vendors/${pharmacyId}/orders`, { params });
        return response.data;
    },

    // --- 3. Step 3: Complete Single Order Details ---
    adminGetPharmacyBookingDetails: async (orderId) => {
        // orderId: Custom tracking string (e.g. "DW-MED-604732254") or MongoDB Document _id
        const response = await authApi.get(`/admin/pharmacy/bookings/details/${orderId}`);
        return response.data;
    },

    // --- 4. Step 4: Dedicated Cancelled Orders List ---
    adminGetCancelledPharmacyOrders: async (params) => {
        // params (optional): { pharmacyId: "6a7ee5e61fc7d77a0c20e009", page: 1, limit: 20 }
        const response = await authApi.get('/admin/pharmacy/cancelled-orders', { params });
        return response.data;
    },

    // --- 5. Step 5: Global All Bookings Table ---
    adminGetPharmacyBookings: async (params) => {
        // params (optional): { status: "Placed" | "Packed" | "Shipped" | "Delivered" | "Cancelled", orderType: "General" | "Prescription", isRapid: true | false, pharmacyId: "...", userId: "...", page: 1, limit: 25 }
        const response = await authApi.get('/admin/pharmacy/bookings', { params });
        return response.data;
    },

    // ============================================
    // --- FOOD PARTNER APPROVAL WORKFLOW APIS ----
    // ============================================
    getFoodApprovalList: async (params) => {
        const response = await authApi.get('/api/admin/approval/food', { params });
        return response.data;
    },

    approveFoodPartner: async (id) => {
        const response = await authApi.patch(`/api/admin/approval/food/approve/${id}`);
        return response.data;
    },

    rejectFoodPartner: async (id, payload) => {
        const response = await authApi.patch(`/api/admin/approval/food/reject/${id}`, payload);
        return response.data;
    },
    toggleFoodPartnerActive: async (id) => {
        const response = await authApi.patch(`/admin/food/toggle-active/${id}`);
        return response.data;
    },

    addFoodCategory: async (categoryData) => {
        const response = await authApi.post('/admin/food/category/add', categoryData);
        return response.data;
    },

    updateFoodCategory: async (id, categoryData) => {
        const response = await authApi.put(`/admin/food/category/update/${id}`, categoryData);
        return response.data;
    },

    deleteFoodCategory: async (id) => {
        const response = await authApi.delete(`/admin/food/category/delete/${id}`);
        return response.data;
    },

    getFoodCategories: async () => {
        const response = await publicApi.get('/admin/food/category/get');
        return response.data;
    },

    getApprovedOutlets: async (params = {}) => {
        const response = await authApi.get('/admin/food/vendor-orders/outlets', { params });
        return response.data;
    },

    getOutletOrderHistory: async (vendorId, params = {}) => {
        const response = await authApi.get(`/admin/food/vendor-orders/${vendorId}/orders`, { params });
        return response.data;
    },

    getCancelledFoodVendorOrders: async (params = {}) => {
        const response = await authApi.get('/admin/food/vendor-orders/cancelled-orders', { params });
        return response.data;
    },

    createSpecialUserCoupon: async (couponData) => {
        const response = await authApi.post('/provider/coupons/admin/special-user', couponData);
        return response.data;
    },

    // ===================================================
    // --- FOOD ITEMS & MENU MANAGEMENT APIS -------------
    // ===================================================
    addFoodItem: async (formData) => {
        const response = await authApi.post('/admin/food/manage/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    updateFoodItem: async (id, payload, isMultipart = false) => {
        const headers = isMultipart ? { 'Content-Type': 'multipart/form-data' } : {};
        const response = await authApi.put(`/admin/food/manage/update/${id}`, payload, { headers });
        return response.data;
    },

    deleteFoodItem: async (id) => {
        const response = await authApi.delete(`/admin/food/manage/delete/${id}`);
        return response.data;
    },

    toggleFoodStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/manage/toggle-status/${id}`);
        return response.data;
    },

    getAllFoodItems: async (params) => {
        const response = await publicApi.get('/admin/food/manage/get', { params });
        return response.data;
    },

    getSingleFoodItem: async (id) => {
        const response = await publicApi.get(`/admin/food/manage/get/${id}`);
        return response.data;
    },

    // ===================================================
    // --- TODAY'S SPECIALS & WEEKLY PLANNER APIS --------
    // =============================================
    getTodaysSpecials: async () => {
        const response = await publicApi.get('/admin/food/special/today');
        return response.data;
    },

    publishTodaysSpecials: async (payload) => {
        const response = await authApi.post('/admin/food/special/today/publish', payload);
        return response.data;
    },

    removeTodaysSpecial: async (id) => {
        const response = await authApi.delete(`/admin/food/special/today/delete/${id}`);
        return response.data;
    },

    getWeeklyMenuTemplate: async () => {
        const response = await publicApi.get('/admin/food/special/weekly');
        return response.data;
    },

    updateWeeklyDayMenu: async (day, payload) => {
        const response = await authApi.put(`/admin/food/special/weekly/update/${day}`, payload);
        return response.data;
    },

    // ===================================================
    // --- FOOD COMBO OFFERS MANAGEMENT APIS -------------
    // =================================
    createComboOffer: async (comboData) => {
        // comboData: { name, description, comboPrice, spicyLevel, isPopular, isRecommended, dishes: [{ foodServiceId, quantity }] }
        const response = await authApi.post('/admin/food/manage/combo/add', comboData);
        return response.data;
    },

    updateComboDetails: async (id, comboData) => {
        const response = await authApi.put(`/admin/food/manage/combo/update/${id}`, comboData);
        return response.data;
    },

    deleteComboPackage: async (id) => {
        const response = await authApi.delete(`/admin/food/manage/combo/delete/${id}`);
        return response.data;
    },

    toggleComboStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/manage/combo/toggle-status/${id}`);
        return response.data;
    },

    getAllComboOffers: async (params) => {
        const response = await publicApi.get('/admin/food/manage/combo/get', { params });
        return response.data;
    },

    getSingleComboDetails: async (id) => {
        const response = await publicApi.get(`/admin/food/manage/combo/get/${id}`);
        return response.data;
    },

    //Manage Smoothies 

    addDrink: async (formData) => {
        const response = await authApi.post('/admin/food/drinks/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getAllDrinks: async (params = {}) => {
        const response = await authApi.get('/admin/food/drinks/get', { params });
        return response.data;
    },

    getDrinkById: async (id) => {
        const response = await authApi.get(`/admin/food/drinks/get/${id}`);
        return response.data;
    },

    updateDrink: async (id, formData) => {
        const response = await authApi.put(`/admin/food/drinks/update/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    toggleDrinkStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/drinks/toggle-status/${id}`);
        return response.data;
    },

    deleteDrink: async (id) => {
        const response = await authApi.delete(`/admin/food/drinks/delete/${id}`);
        return response.data;
    },

    // ===================================================
    // --- MAIN PAGE BANNERS MANAGEMENT APIS -------------
    // ===================================================

    // --- 1. Create New Hero Banner ---
    createHeroBanner: async (formData) => {
        const response = await authApi.post('/admin/food/manage/banner/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // --- 2. Update Hero Banner Details ---
    updateHeroBannerDetails: async (id, payload, isMultipart = false) => {
        const headers = isMultipart ? { 'Content-Type': 'multipart/form-data' } : {};
        const response = await authApi.put(`/admin/food/manage/banner/update/${id}`, payload, { headers });
        return response.data;
    },

    // --- 3. Remove/Delete Banner Configuration ---
    deleteBannerConfig: async (id) => {
        const response = await authApi.delete(`/admin/food/manage/banner/delete/${id}`);
        return response.data;
    },

    // --- 4. Toggle Active Status Switch (Live Active Status) ---
    toggleBannerStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/manage/banner/toggle-status/${id}`);
        return response.data;
    },

    // --- 5. Get All Banners List ---
    getAllBannersList: async (params) => {
        const response = await publicApi.get('/admin/food/manage/banner/get', { params });
        return response.data;
    },

    // =========================================================================
    // HEALTHY DIET PLANS
    // Base URL: /admin/food/healthy-plans
    // =========================================================================

    // 1. Create Healthy Plan (Multi-part Form-Data)
    // formData should contain all text fields + files (bannerImage & images)
    createHealthyPlan: async (formData) => {
        const response = await authApi.post('/admin/food/healthy-plans/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // 2. Get All Healthy Plans (with search, filter & pagination params)
    // params example: { mainCategory, subCategory, programType, daysCount, search, page, limit }
    getAllHealthyPlans: async (params = {}) => {
        const response = await publicApi.get('/admin/food/healthy-plans/get', { params });
        return response.data;
    },

    // 3. Get Single Healthy Plan Full Details (by _id or planId e.g. HLP-102)
    getHealthyPlanById: async (id) => {
        const response = await publicApi.get(`/admin/food/healthy-plans/get/${id}`);
        return response.data;
    },

    // 4. Update Healthy Plan (Multi-part Form-Data)
    // id can be MongoDB _id or planId (HLP-102)
    updateHealthyPlan: async (id, formData) => {
        const response = await authApi.put(`/admin/food/healthy-plans/update/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // 5. Toggle Plan Active / Inactive Status
    toggleHealthyPlanStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/healthy-plans/toggle-status/${id}`);
        return response.data;
    },

    // 6. Delete Healthy Plan
    deleteHealthyPlan: async (id) => {
        const response = await authApi.delete(`/admin/food/healthy-plans/delete/${id}`);
        return response.data;
    },

    // ===================================================
    // --- ADMIN COUPONS & PROMOTIONS APIS ---------------
    // ===================================================
    createAdminCoupon: async (couponData) => {
        const response = await authApi.post('/provider/coupons/admin/add', couponData);
        return response.data;
    },

    getAdminCouponsList: async () => {
        const response = await authApi.get('/provider/coupons/admin/list');
        return response.data;
    },

    toggleAdminCouponStatus: async (id) => {
        const response = await authApi.patch(`/provider/coupons/admin/toggle/${id}`);
        return response.data;
    },

    updateAdminCoupon: async (id, couponData) => {
        const response = await authApi.put(`/provider/coupons/admin/update/${id}`, couponData);
        return response.data;
    },

    deleteAdminCoupon: async (id) => {
        const response = await authApi.delete(`/provider/coupons/admin/delete/${id}`);
        return response.data;
    },

    // ===================================================
    // --- ADMIN TIFFIN SUBSCRIPTION PLANS APIS ---------
    // ===================================================
    getTiffinCatalogPool: async (params) => {
        const response = await authApi.get('/admin/food/tiffin/plans/catalog-pool', { params });
        return response.data;
    },

    createTiffinPlanTier: async (planData) => {
        const response = await authApi.post('/admin/food/tiffin/plans/add', planData);
        return response.data;
    },

    getTiffinPlansList: async () => {
        const response = await authApi.get('/admin/food/tiffin/plans/get');
        return response.data;
    },

    getTiffinPlanDetails: async (id) => {
        const response = await authApi.get(`/admin/food/tiffin/plans/get/${id}`);
        return response.data;
    },

    updateTiffinPlan: async (id, planData) => {
        const response = await authApi.put(`/admin/food/tiffin/plans/update/${id}`, planData);
        return response.data;
    },

    deleteTiffinPlan: async (id) => {
        const response = await authApi.delete(`/admin/food/tiffin/plans/delete/${id}`);
        return response.data;
    },

    toggleTiffinPlanStatus: async (id) => {
        const response = await authApi.patch(`/admin/food/tiffin/plans/toggle-status/${id}`);
        return response.data;
    },


    // ===================================================
    // --- NON-FOOD ADD-ONS MANAGEMENT APIS -------------
    // ===================================================
    getAvailableAddons: async () => {
        const response = await publicApi.get('/api/food/checkout/addons');
        return response.data;
    },

    getAddonDetails: async (id) => {
        const response = await publicApi.get(`/api/food/checkout/addons/${id}`);
        return response.data;
    },

    createAddon: async (addonData) => {
        const response = await authApi.post('/api/food/checkout/addons/add', addonData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    updateAddonDetails: async (id, addonData) => {
        const response = await authApi.put(`/api/food/checkout/addons/update/${id}`, addonData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    deleteAddon: async (id) => {
        const response = await authApi.delete(`/api/food/checkout/addons/delete/${id}`);
        return response.data;
    },

    // 1. Add / Sync Category & Subcategories
    addHealthyCategory: async (categoryData) => {
        const response = await authApi.post('/admin/food/healthy-plans/categories/add', categoryData);
        return response.data;
    },

    // 2. Get All Healthy Categories
    getAllHealthyCategories: async () => {
        const response = await publicApi.get('/admin/food/healthy-plans/categories/get');
        return response.data;
    },

    // 3. Update Category & Subcategories
    updateHealthyCategory: async (id, updateData) => {
        const response = await authApi.put(`/admin/food/healthy-plans/categories/update/${id}`, updateData);
        return response.data;
    },

    // 4. Delete Single Subcategory
    deleteHealthySubCategory: async (mainCategoryId, subCategoryName) => {
        const encodedName = encodeURIComponent(subCategoryName);
        const response = await authApi.delete(`/admin/food/healthy-plans/categories/${mainCategoryId}/sub/${encodedName}`);
        return response.data;
    },

    // 5. Delete Entire Main Category
    deleteHealthyMainCategory: async (id) => {
        const response = await authApi.delete(`/admin/food/healthy-plans/categories/${id}`);
        return response.data;
    },


    // ===================================================
    // --- SUPER ADMIN DOCTOR MANAGEMENT APIS -----------
    // ===================================================

    // --- 1. Get All Doctors List (With Filters, Search & Pagination) ---
    getAdminDoctorsList: async (params) => {
        // params (optional): { status: 'Pending'|'Approved'|'Rejected'|'Incomplete', isActive: 'true'|'false', search, page, limit }
        const response = await authApi.get('/admin/doctor/list', { params });
        return response.data;
    },

    // --- 2. Approve or Reject Doctor Profile Status ---
    approveRejectDoctorProfile: async (id, payload) => {
        // id: Doctor unique ObjectID (_id) (e.g. "6aa2893147fc25b5af2a02b7")
        // payload: { status: "Approved" | "Rejected" | "Pending", rejectionReason: "Mandatory if status is Rejected" }
        const response = await authApi.patch(`/admin/doctor/approve/${id}`, payload);
        return response.data;
    },

    // --- 3. Toggle Doctor Active / Inactive Status ---
    toggleDoctorActiveStatus: async (id) => {
        // id: Doctor unique ObjectID (_id) to toggle active/inactive state
        const response = await authApi.patch(`/admin/doctor/toggle-active/${id}`);
        return response.data;
    },

    // --- 4. Get Approved Doctors Directory (Limit: 25 per page) ---
    getApprovedDoctorsList: async (params) => {
        // params (optional): { page: 1 }
        const response = await authApi.get('/admin/doctor/approved-list', { params });
        return response.data;
    },

    // --- 1. Get Approved Independent Doctors with Appointment Counts (Screen 1) ---
    getApprovedDoctorsWithAppointments: async (params) => {
        // params (optional): { page: 1, limit: 10, search: '', speciality: '', city: '' }
        const response = await authApi.get('/api/admin/doctor-appointments/doctors', { params });
        return response.data;
    },

    // --- 2. Get Specific Doctor's Appointments (Screen 2 / Modal) ---
    getDoctorAppointmentsById: async (doctorId, params) => {
        // doctorId: Doctor unique ObjectID (_id)
        // params (optional): { page: 1, limit: 50, status: '', consultationType: '', search: '' }
        const response = await authApi.get(`/api/admin/doctor-appointments/${doctorId}/appointments`, { params });
        return response.data;
    },
    // --- 3. Get Cancelled Doctor Appointments List ---
    getCancelledDoctorAppointments: async (params) => {
        // params (optional): { page: 1, limit: 20, doctorId: '', search: '' }
        const response = await authApi.get('/api/admin/doctor-appointments/cancelled-appointments', { params });
        return response.data;
    },

    // --- 1. Get Independent Ambulances List ---
    getIndependentAmbulancesList: async (params) => {
        // params (optional): { page: 1, limit: 10, status: '', search: '', city: '', state: '' }
        const response = await authApi.get('/api/admin/approval/ambulance/lists', { params });
        return response.data;
    },

    // --- 2. Get Single Ambulance Details by ID ---
    getAmbulanceDetailsById: async (id) => {
        // id: Ambulance unique ObjectID (_id)
        const response = await authApi.get(`/api/admin/approval/ambulance/lists/${id}`);
        return response.data;
    },

    // --- 3. Approve Independent Ambulance ---
    approveIndependentAmbulance: async (id) => {
        // id: Ambulance unique ObjectID (_id)
        const response = await authApi.patch(`/api/admin/approval/ambulances/approve/${id}`);
        return response.data;
    },

    // --- 4. Reject Independent Ambulance ---
    rejectIndependentAmbulance: async (id, data) => {
        // id: Ambulance unique ObjectID (_id)
        // data: { reason: "Driving license document is blurred and RC file is expired." }
        const response = await authApi.patch(`/api/admin/approval/ambulances/reject/${id}`, data);
        return response.data;
    },

    // --- 1. Create Ambulance Facility / Support Staff ---
    createAmbulanceFacility: async (data) => {
        // data: { name: "Oxygen Cylinder", description: "High-capacity medical oxygen cylinder", defaultPrice: 300, applicableFor: "all" }
        const response = await authApi.post('/admin/ambulance-facilities/create', data);
        return response.data;
    },

    // --- 2. Get All Ambulance Facilities (List / Dropdown) ---
    getAmbulanceFacilitiesList: async (params) => {
        // params (optional): { applicableFor: 'all', isActive: true, search: 'oxygen' }
        const response = await authApi.get('/admin/ambulance-facilities/list', { params });
        return response.data;
    },

    // --- 3. Get Single Ambulance Facility Details ---
    getAmbulanceFacilityDetailsById: async (id) => {
        // id: Facility unique ObjectID (_id)
        const response = await authApi.get(`/admin/ambulance-facilities/details/${id}`);
        return response.data;
    },

    // --- 4. Update Ambulance Facility ---
    updateAmbulanceFacility: async (id, data) => {
        // id: Facility unique ObjectID (_id)
        // data: { name: "Nurse (Emergency Specialist)", description: "Certified critical care paramedic nurse", defaultPrice: 500, applicableFor: "all", isActive: true }
        const response = await authApi.put(`/admin/ambulance-facilities/update/${id}`, data);
        return response.data;
    },

    // --- 5. Toggle Ambulance Facility Active/Inactive Status ---
    toggleAmbulanceFacilityStatus: async (id) => {
        // id: Facility unique ObjectID (_id)
        const response = await authApi.patch(`/admin/ambulance-facilities/toggle-status/${id}`);
        return response.data;
    },

    // --- 6. Delete Ambulance Facility ---
    deleteAmbulanceFacility: async (id) => {
        // id: Facility unique ObjectID (_id)
        const response = await authApi.delete(`/admin/ambulance-facilities/delete/${id}`);
        return response.data;
    },

    //get ambulance orders for admin
    // --- 1. Get All Ambulances (Fleet Control Table) ---
    getAdminAmbulancesList: async (params) => {
        // params (optional): { page: 1, limit: 10, search: '', status: '' }
        const response = await authApi.get('/admin/ambulances/list', { params });
        return response.data;
    },

    // --- 2. Get Bookings of a Specific Ambulance (or Platform-wide All Rides) ---
    getAdminAmbulanceBookings: async (ambulanceId, params) => {
        // ambulanceId: Specific Ambulance MongoDB ObjectId (_id) OR pass 'all' for all platform rides
        // params (optional): { page: 1, limit: 10, status: '' }
        const response = await authApi.get(`/admin/ambulances/${ambulanceId}/bookings`, { params });
        return response.data;
    },

    // --- 1. Get Cancelled Ambulance Bookings (Admin Panel) ---
    getAdminCancelledAmbulanceBookings: async (params) => {
        // params (optional): { bookingCategory: 'Emergency' | 'Referral', search: '', page: 1, limit: 10 }
        const response = await authApi.get('/admin/ambulances/cancelled-bookings', { params });
        return response.data;
    },


    //CGM Devices

    // --- 1. Create CGM Device Category ---
    createCgmCategory: async (data) => {
        // data: { name: "CGM Device", description: "Continuous Glucose Monitoring Sensors and Kits" }
        const response = await authApi.post('/admin/cgm/category/add', data);
        return response.data;
    },

    // --- 2. Get All CGM Device Categories (Dropdown & List) ---
    getAllCgmCategories: async () => {
        const response = await publicApi.get('/admin/cgm/category/get');
        return response.data;
    },

    // --- 3. Update CGM Device Category ---
    updateCgmCategory: async (id, data) => {
        // id: Category unique ObjectID (_id)
        // data: { name: "Continuous Glucose Monitors (CGM)", description: "24/7 Real-Time Smart Monitoring Sensors" }
        const response = await authApi.put(`/admin/cgm/category/update/${id}`, data);
        return response.data;
    },

    // --- 4. Toggle CGM Device Category Active/Inactive Status ---
    toggleCgmCategoryStatus: async (id) => {
        // id: Category unique ObjectID (_id)
        const response = await authApi.patch(`/admin/cgm/category/toggle-status/${id}`);
        return response.data;
    },

    // --- 5. Delete CGM Device Category ---
    deleteCgmCategory: async (id) => {
        // id: Category unique ObjectID (_id)
        const response = await authApi.delete(`/admin/cgm/category/delete/${id}`);
        return response.data;
    },
    // --- 1. Admin Create CGM / Glucometer Device (Multipart Form-Data) ---
    createCgmDevice: async (formData) => {
        // formData: FormData object containing text fields, JSON strings (variants, specifications, highlights, howToUseSteps, boxContents, faqs), mainImage file, and optional gallery images files
        const response = await authApi.post('/admin/cgm/devices/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 2. Get All CGM Devices (Catalog, Search & Filter) ---
    getAllCgmDevices: async (params) => {
        // params (optional): { page: 1, limit: 10, search: 'Curv', categoryId: '6ac3333a4e63b6b66e5fa918', activeOnly: true }
        const response = await publicApi.get('/admin/cgm/devices/get', { params });
        return response.data;
    },

    // --- 3. Get Single CGM Device Details by ID ---
    getCgmDeviceById: async (id) => {
        // id: Device unique ObjectID (_id)
        const response = await publicApi.get(`/admin/cgm/devices/get/${id}`);
        return response.data;
    },

    // --- 4. Admin Update CGM Device Details (Multipart Form-Data) ---
    updateCgmDevice: async (id, formData) => {
        // id: Device unique ObjectID (_id)
        // formData: FormData object with optional updated text fields and optional replacement image files
        const response = await authApi.put(`/admin/cgm/devices/update/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 5. Admin Toggle CGM Device Active Status ---
    toggleCgmDeviceStatus: async (id) => {
        // id: Device unique ObjectID (_id)
        const response = await authApi.patch(`/admin/cgm/devices/toggle-status/${id}`);
        return response.data;
    },

    // --- 6. Admin Delete CGM Device ---
    deleteCgmDevice: async (id) => {
        // id: Device unique ObjectID (_id)
        const response = await authApi.delete(`/admin/cgm/devices/delete/${id}`);
        return response.data;
    },

    // --- 7. Admin Bulk Import CGM Devices via CSV / Excel ---
    bulkImportCgmDevicesCsv: async (formData) => {
        // formData: FormData object containing 'file' (.csv, .xlsx, .xls)
        const response = await authApi.post('/admin/cgm/devices/bulk-import-csv', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
    // =========================================================================
    // --- CGM & DIABETES DEVICE ADD-ONS MANAGEMENT APIs ---
    // =========================================================================

    /**
     * 1. Create New Add-on Item
     * @param {FormData} formData - Contains { name, price, description, imageUrl (File) }
     */
    createCgmAddon: async (formData) => {
        const response = await authApi.post('/admin/cgm/addons/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * 2. Get All Add-on Items (Admin & Checkout screen)
     * @param {Object} params - Optional: { activeOnly: true/false }
     */
    getAllCgmAddons: async (params = {}) => {
        const response = await authApi.get('/admin/cgm/addons/get', { params });
        return response.data;
    },

    /**
     * 4. Update Add-on Item (Auto-deletes old image if new image uploaded)
     * @param {string} id - Add-on ObjectId
     * @param {FormData|Object} data - Contains updated fields and optional imageUrl file
     */
    updateCgmAddon: async (id, data) => {
        const isFormData = data instanceof FormData;
        const response = await authApi.put(`/admin/cgm/addons/update/${id}`, data, {
            headers: isFormData
                ? { 'Content-Type': 'multipart/form-data' }
                : { 'Content-Type': 'application/json' },
        });
        return response.data;
    },

    /**
     * 5. Toggle Add-on Active / Inactive Status
     * @param {string} id - Add-on ObjectId
     */
    toggleCgmAddonStatus: async (id) => {
        const response = await authApi.patch(`/admin/cgm/addons/toggle-status/${id}`);
        return response.data;
    },

    /**
     * 6. Delete Add-on Item (Permanent cleanup with image file)
     * @param {string} id - Add-on ObjectId
     */
    deleteCgmAddon: async (id) => {
        const response = await authApi.delete(`/admin/cgm/addons/delete/${id}`);
        return response.data;
    },
    // --- 1. Admin Create CGM Coach Charge ---
    createCgmCoachCharge: async (data) => {
        // data: { coachCharge: 299, description: "1-on-1 Certified Diabetes Coach consultation and live sensor onboarding." }
        const response = await authApi.post('/admin/cgm/coach-charge/add', data);
        return response.data;
    },

    // --- 2. Get All CGM Coach Charges (Admin & Storefront Checkout) ---
    getAllCgmCoachCharges: async (params) => {
        // params (optional): { activeOnly: true }
        const response = await publicApi.get('/admin/cgm/coach-charge/get', { params });
        return response.data;
    },

    // --- 3. Get Single CGM Coach Charge Details by ID ---
    getCgmCoachChargeById: async (id) => {
        // id: Coach charge unique ObjectID (_id)
        const response = await publicApi.get(`/admin/cgm/coach-charge/get/${id}`);
        return response.data;
    },

    // --- 4. Admin Update CGM Coach Charge ---
    updateCgmCoachCharge: async (id, data) => {
        // id: Coach charge unique ObjectID (_id)
        // data: { coachCharge: 349, description: "Updated 1-on-1 sensor training and trend analysis session." }
        const response = await authApi.put(`/admin/cgm/coach-charge/update/${id}`, data);
        return response.data;
    },

    // --- 5. Admin Toggle CGM Coach Charge Active/Inactive Status ---
    toggleCgmCoachChargeStatus: async (id) => {
        // id: Coach charge unique ObjectID (_id)
        const response = await authApi.patch(`/admin/cgm/coach-charge/toggle-status/${id}`);
        return response.data;
    },

    // --- 6. Admin Delete CGM Coach Charge ---
    deleteCgmCoachCharge: async (id) => {
        // id: Coach charge unique ObjectID (_id)
        const response = await authApi.delete(`/admin/cgm/coach-charge/delete/${id}`);
        return response.data;
    },

    //manage charges 
    // --- 1. Admin Get Coach Offline Distance & Travel Surcharge Configuration ---
    getAdminCoachDistanceConfig: async () => {
        const response = await authApi.get('/admin/cgm/coach-distance-config');
        return response.data;
    },

    // --- 2. Admin Set / Update Coach Offline Distance Configuration ---
    updateAdminCoachDistanceConfig: async (data) => {
        // data: { freeDistanceKM: 5, pricePerKM: 20, maxServiceRadiusKM: 30, isActive: true }
        const response = await authApi.put('/admin/cgm/coach-distance-config', data);
        return response.data;
    },

    //manage coaches 
    // --- 1. Admin Create Diabetes Coach (Multipart Form-Data) ---
    createDiabetesCoach: async (formData) => {
        // formData: FormData containing text fields ('name', 'price', 'phone', 'email', 'about', 'languages', 'lat', 'lng', 'address', 'city', 'state', 'pincode') and optional 'profileImage' file
        const response = await authApi.post('/admin/cgm/coaches/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 2. Admin Get All Diabetes Coaches (Table List & Filters) ---
    getAllDiabetesCoaches: async (params) => {
        // params (optional): { page: 1, limit: 10, search: 'Ananya', city: 'Mohali', activeOnly: true }
        const response = await authApi.get('/admin/cgm/coaches/all', { params });
        return response.data;
    },

    // --- 3. Admin Get Single Diabetes Coach Details by ID ---
    getDiabetesCoachById: async (id) => {
        // id: Coach unique ObjectID (_id)
        const response = await authApi.get(`/admin/cgm/coaches/detail/${id}`);
        return response.data;
    },

    // --- 4. Admin Update Diabetes Coach (Multipart Form-Data) ---
    updateDiabetesCoach: async (id, formData) => {
        // id: Coach unique ObjectID (_id)
        // formData: FormData with optional text fields ('name', 'price', 'phone', 'about', 'lat', 'lng') and optional replacement 'profileImage' file
        const response = await authApi.put(`/admin/cgm/coaches/update/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 5. Admin Toggle Diabetes Coach Active/Inactive Status ---
    toggleDiabetesCoachStatus: async (id) => {
        // id: Coach unique ObjectID (_id)
        const response = await authApi.patch(`/admin/cgm/coaches/toggle-status/${id}`);
        return response.data;
    },

    // --- 6. Admin Delete Diabetes Coach ---
    deleteDiabetesCoach: async (id) => {
        // id: Coach unique ObjectID (_id)
        const response = await authApi.delete(`/admin/cgm/coaches/delete/${id}`);
        return response.data;
    },

    // --- 1. Admin Get All CGM & Glucometer Orders (Dashboard Table List) ---
    getAdminCgmOrdersList: async (params) => {
        // params (optional): { page: 1, limit: 10, search: 'HK-CGM-458265', status: 'Placed' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled', paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded', paymentMethod: 'COD' | 'Online', productType: 'CGM' | 'Glucometer' }
        const response = await authApi.get('/admin/cgm/orders/all', { params });
        return response.data;
    },

    // --- 2. Admin Get Single CGM & Glucometer Order Details by ID / OrderId ---
    getAdminCgmOrderDetailsById: async (id) => {
        // id: Custom Order ID MongoDB ObjectId (_id)
        const response = await authApi.get(`/admin/cgm/orders/detail/${id}`);
        return response.data;
    },

    // --- 1. Admin Get CGM & Glucometer Refund Queue (Pending & Processed) ---
    getAdminCgmRefundQueue: async (params) => {
        // params (optional): { page: 1, limit: 10, search: 'HK-CGM-458265', refundStatus: 'Pending' | 'Processed' | 'Failed' | 'all' }
        const response = await authApi.get('/admin/cgm/refunds/queue', { params });
        return response.data;
    },

    // --- 2. Admin Process 100% Refund for Cancelled CGM Order (Razorpay Payout) ---
    processAdminCgmRefund: async (id, data = {}) => {
        // id: Custom Order ID (e.g. 'HK-CGM-458265') OR MongoDB ObjectId (_id)
        // data (optional): { refundNote: "100% refund approved by Admin as user cancelled prior to dispatch." }
        const response = await authApi.post(`/admin/cgm/refunds/process/${id}`, data);
        return response.data;
    },

    // --- 1. Get Cancelled Diabetic Coach Bookings (Admin Panel) ---
    getAdminCancelledCoachBookings: async (params) => {
        // params (optional): { search: '', paymentMethod: 'COD' | 'Online', consultationMode: 'Online' | 'Offline', page: 1, limit: 10 }
        const response = await authApi.get('/admin/cgm/coach-bookings/cancelled', { params });
        return response.data;
    },

    // --- 2. Get All Coaches with Booking Stats (Step 1) ---
    getAdminCoachesWithBookingStats: async (params) => {
        // params (optional): { search: '', coachType: 'Diabetes Educator' | 'Diabetes Coach' | 'Both', city: 'Mohali', activeOnly: true, page: 1, limit: 10 }
        const response = await authApi.get('/admin/cgm/coach-bookings/coaches', { params });
        return response.data;
    },

    // --- 3. Get All Bookings of a Specific Coach (Step 2) ---
    getAdminCoachBookingsByCoachId: async (coachId, params) => {
        // coachId: Coach unique ObjectID (_id)
        // params (optional): { status: 'Placed' | 'Confirmed' | 'In-Progress' | 'Completed' | 'Cancelled', search: '', consultationMode: 'Online' | 'Offline', locationType: 'Online' | 'Home' | 'Hospital' | 'Other', page: 1, limit: 10 }
        const response = await authApi.get(`/admin/cgm/coach-bookings/coach/${coachId}/bookings`, { params });
        return response.data;
    },

    // --- 4. Get Single Coach Booking Full Details by ID (Step 3) ---
    getAdminCoachBookingDetailsById: async (id) => {
        // id: Booking unique MongoDB ObjectId (_id) or Alphanumeric Booking ID (e.g. 'DW-COACH-104928')
        const response = await authApi.get(`/admin/cgm/coach-bookings/booking/${id}`);
        return response.data;
    },















    // ==============================================================
    // PART A: ADMIN REPORT TEMPLATE KEYS (FOR SMART REPORT PDF)
    // ==============================================================

    // A1. Create report template keys manually (testName, gender, parameters[], interpretation)
    // payload: { testName: 'Complete Blood Count (CBC)', gender?: 'Male' | 'Female' | 'Both', interpretation?: '...', parameters: [{ name, unit, minRef, maxRef, type, method, machine, interpretation }] }
    adminCreateReportTemplate: async (payload) => {
        const response = await authApi.post('/admin/lab/tests/create-template', payload);
        return response.data;
    },

    // A2. Bulk upload report template keys via CSV / Excel spreadsheet
    // fileOrFormData: raw File object or FormData containing key 'file' (.csv, .tsv, .xlsx, .xls)
    adminUploadReportTemplatesCSV: async (fileOrFormData) => {
        let formData;
        if (fileOrFormData instanceof FormData) {
            formData = fileOrFormData;
        } else {
            formData = new FormData();
            formData.append('file', fileOrFormData);
        }

        const response = await authApi.post('/admin/lab/tests/upload-templates', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // A3. Edit an existing report template by ID
    // id: Template MongoDB _id
    // payload: { testName, gender, interpretation, parameters: [...] }
    adminEditReportTemplate: async (id, payload) => {
        const response = await authApi.put(`/admin/lab/tests/edit-template/${id}`, payload);
        return response.data;
    },




    // A4. List all report templates (paginated, with search and gender filters)
    // params: { page: 1, limit: 20, gender?: 'Male' | 'Female' | 'Both', search?: 'CBC' }
    adminListReportTemplates: async (params = {}) => {
        const response = await authApi.get('/admin/lab/tests/report-templates', {
            params,
        });
        return response.data;
    },

    // A5. Get complete details of a single report template by ID
    // id: Template MongoDB _id
    adminGetReportTemplateDetails: async (id) => {
        const response = await authApi.get(`/admin/lab/tests/report-templates/details/${id}`);
        return response.data;
    },

    // A6. Delete a report template by ID
    // id: Template MongoDB _id
    adminDeleteReportTemplate: async (id) => {
        const response = await authApi.delete(`/admin/lab/tests/delete-template/${id}`);
        return response.data;
    },


    // ==============================================================
    // PART B: ADMIN MASTER LAB TEST CATALOG
    // ==============================================================

    // B1. Create a Master Lab Test manually
    // Accepts either the payload object directly or { type: "test", payload: { ... } }
    // adminCreateMasterTest: async (testData) => {
    //     const body = testData.type && testData.payload
    //         ? testData
    //         : { type: 'test', payload: testData };
    //     const response = await authApi.post('/admin/lab/tests/create', body);
    //     return response.data;
    // },

    // B2. Bulk upload Master Lab Tests via CSV / Excel spreadsheet
    // fileOrFormData: raw File object or FormData containing key 'file'
    // adminUploadMasterTestsCSV: async (fileOrFormData) => {
    //     let formData;
    //     if (fileOrFormData instanceof FormData) {
    //         formData = fileOrFormData;
    //     } else {
    //         formData = new FormData();
    //         formData.append('file', fileOrFormData);
    //     }

    //     const response = await authApi.post('/admin/lab/tests/upload', formData, {
    //         headers: {
    //             'Content-Type': 'multipart/form-data',
    //         },
    //     });
    //     return response.data;
    // },

    // B3. Get paginated list of Master Lab Tests
    // page: Page number (default: 1)
    // adminListMasterTests: async (page = 1) => {
    //     const response = await authApi.get('/admin/lab/tests/list/test', {
    //         params: { page },
    //     });
    //     return response.data;
    // },

    // B4. Search Master Lab Tests by keyword
    // query: search keyword string (e.g. 'CBC')
    adminSearchMasterTests: async (query) => {
        const response = await authApi.post('/admin/lab/tests/search', {
            type: 'test',
            query,
        });
        return response.data;
    },

    // B5. Edit an existing Master Lab Test by ID
    // id: Test MongoDB _id
    adminEditMasterTest: async (id, testData) => {
        const response = await authApi.put(`/admin/lab/tests/edit/test/${id}`, testData);
        return response.data;
    },

    // B6. Toggle active / inactive status of a Master Lab Test
    // id: Test MongoDB _id
    adminToggleMasterTestStatus: async (id) => {
        const response = await authApi.patch(`/admin/lab/tests/toggle/test/${id}`);
        return response.data;
    },

    // B7. Permanently delete a Master Lab Test by ID
    // id: Test MongoDB _id
    adminDeleteMasterTest: async (id) => {
        const response = await authApi.delete(`/admin/lab/tests/delete/test/${id}`);
        return response.data;
    },









    // ==============================================================
    // PART 1: SUBSCRIPTION CATEGORIES (/admin/subscriptions/categories)
    // ==============================================================

    // 1.1 Create a new subscription category
    // payload: { name: 'Chronic Care', description?: '...', iconImage?: '...', isDiseaseSpecific?: true, displayOrder?: 1, isActive?: true }
    adminCreateSubscriptionCategory: async (payload) => {
        const response = await authApi.post('/admin/subscriptions/categories/create', payload);
        return response.data;
    },

    // 1.2 Get subscription categories (Public Route)
    // params: { all?: 'true', isActive?: 'true' | 'false', isDiseaseSpecific?: 'true' | 'false', search?: 'Elder' }
    getSubscriptionCategories: async (params = {}) => {
        const response = await publicApi.get('/admin/subscriptions/categories', {
            params,
        });
        return response.data;
    },

    // 1.3 Update an existing subscription category by ID
    // id: Category MongoDB _id
    // payload: { name?: '...', description?: '...', iconImage?: '...', isDiseaseSpecific?: boolean, displayOrder?: number, isActive?: boolean }
    adminUpdateSubscriptionCategory: async (id, payload) => {
        const response = await authApi.put(`/admin/subscriptions/categories/update/${id}`, payload);
        return response.data;
    },

    // 1.4 Toggle category active / inactive status
    // id: Category MongoDB _id
    // payload: Optional { isActive: false } (if omitted, toggles automatically)
    adminToggleSubscriptionCategoryStatus: async (id, payload = {}) => {
        const response = await authApi.patch(`/admin/subscriptions/categories/toggle-status/${id}`, payload);
        return response.data;
    },

    // 1.5 Delete a subscription category by ID
    // id: Category MongoDB _id
    adminDeleteSubscriptionCategory: async (id) => {
        const response = await authApi.delete(`/admin/subscriptions/categories/delete/${id}`);
        return response.data;
    },


    // ==============================================================
    // PART 2: SUBSCRIPTION DISEASES (/admin/subscriptions/diseases)
    // ==============================================================

    // 2.1 Create a new subscription disease under a category
    // payload: { categoryId: '...', name: 'Diabetes', description?: '...', iconImage?: '...', isActive?: true }
    adminCreateSubscriptionDisease: async (payload) => {
        const response = await authApi.post('/admin/subscriptions/diseases/create', payload);
        return response.data;
    },

    // 2.2 Get subscription diseases (Public Route)
    // params: { categoryId?: '...', all?: 'true', isActive?: 'true' | 'false', search?: 'Diabetes' }
    getSubscriptionDiseases: async (params = {}) => {
        const response = await publicApi.get('/admin/subscriptions/diseases', {
            params,
        });
        return response.data;
    },

    // 2.3 Update an existing subscription disease by ID
    // id: Disease MongoDB _id
    // payload: { name?: '...', description?: '...', iconImage?: '...', isActive?: boolean }
    adminUpdateSubscriptionDisease: async (id, payload) => {
        const response = await authApi.put(`/admin/subscriptions/diseases/update/${id}`, payload);
        return response.data;
    },

    // 2.4 Toggle disease active / inactive status
    // id: Disease MongoDB _id
    // payload: Optional { isActive: false } (if omitted, toggles automatically)
    adminToggleSubscriptionDiseaseStatus: async (id, payload = {}) => {
        const response = await authApi.patch(`/admin/subscriptions/diseases/toggle-status/${id}`, payload);
        return response.data;
    },

    // 2.5 Delete a subscription disease by ID (auto-pulls from linked plans)
    // id: Disease MongoDB _id
    adminDeleteSubscriptionDisease: async (id) => {
        const response = await authApi.delete(`/admin/subscriptions/diseases/delete/${id}`);
        return response.data;
    },


    // ==============================================================
    // PART 3: SUBSCRIPTION PLANS (/admin/subscriptions)
    // ==============================================================

    // 3.1 Create a new subscription plan with benefits & quotas
    // payload: { categoryId, diseaseIds?: [], name, validityInDays, price, description?, termsAndConditions?, features?: [], benefits: { unlimitedCodAccess, freeDoctorAppointmentsCount, freeClinicOOPDVisitCount, freeLabDeliveriesCount, freePharmacyDeliveriesCount, freeAmbulanceTripsCount }, isActive?: true }
    adminCreateSubscriptionPlan: async (payload) => {
        const config =
            payload instanceof FormData
                ? { headers: { 'Content-Type': 'multipart/form-data' } }
                : {};
        const response = await authApi.post('/admin/subscriptions/create', payload, config);
        return response.data;
    },



    // 3.2 Get all subscription plans for Admin (supports category and status filters)
    // params: { categoryId?: '...', isActive?: 'true' | 'false' }
    adminGetAllSubscriptionPlans: async (params = {}) => {
        const response = await authApi.get('/admin/subscriptions/list', {
            params,
        });
        return response.data;
    },

    // 3.3 Update subscription plan details, pricing, validity, or quota benefits
    // id: Plan MongoDB _id
    // payload: { name?: '...', price?: 1799, validityInDays?: 120, benefits?: {...}, isActive?: true }
    adminUpdateSubscriptionPlan: async (id, payload) => {
        const config =
            payload instanceof FormData
                ? { headers: { 'Content-Type': 'multipart/form-data' } }
                : {};
        const response = await authApi.put(`/admin/subscriptions/update/${id}`, payload, config);
        return response.data;
    },

    // 3.4 Toggle subscription plan active / inactive status
    // id: Plan MongoDB _id
    // payload: Optional { isActive: false } (if omitted, toggles automatically)
    adminToggleSubscriptionPlanStatus: async (id, payload = {}) => {
        const response = await authApi.patch(`/admin/subscriptions/toggle-status/${id}`, payload);
        return response.data;
    },

    // 3.5 Permanently delete a subscription plan by ID
    // id: Plan MongoDB _id
    adminDeleteSubscriptionPlan: async (id) => {
        const response = await authApi.delete(`/admin/subscriptions/delete/${id}`);
        return response.data;
    },
}

export default AdminAPI;