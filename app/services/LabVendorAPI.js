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
        const token = localStorage.getItem('labToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

const LabVendorAPI = {
    registerLab: async (labData) => {
        const response = await publicApi.post('api/auth/provider/register', labData);
        return response.data;
    },
    uploadDocuments: async (formData) => {
        const response = await authApi.put('/api/auth/provider/upload-docs/lab', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    loginLab: async (credentials) => {
        const response = await publicApi.post('api/auth/provider/login', credentials);
        return response.data;
    },

    // Check whether the logged-in lab is a Standalone-Lab or Clinic-Lab (to configure dashboard tabs)
    getLabAccountType: async () => {
        const response = await authApi.get('/provider/labs/profile/account-type');
        return response.data;
    },

    getLabProfile: async () => {
        const response = await authApi.get('/api/auth/provider/profile');
        return response.data;
    },

    getTopbarDetail: async () => {
        const response = await authApi.get('/provider/labs/profile/header');
        return response.data;
    },

    // 1. Set or update lab slot configuration
    setLabSlots: async (slotData) => {
        const response = await authApi.post('/provider/availability/set-slots', slotData);
        return response.data;
    },

    // 2. Fetch lab slot configuration & generated time slots
    getLabSlots: async () => {
        const response = await authApi.get('/provider/availability/my-slots');
        return response.data;
    },

    // 3. Block / Hide a specific lab slot (e.g., lunch break/maintenance)
    // Accepts either "13:30" or { time: "13:30" }
    blockLabSlot: async (slotTime) => {
        const payload = typeof slotTime === 'string' ? { time: slotTime } : slotTime;
        const response = await authApi.post('/provider/availability/block-slot', payload);
        return response.data;
    },

    // 4. Unblock / Restore a previously blocked lab slot
    // Accepts either "13:30" or { time: "13:30" }
    unblockLabSlot: async (slotTime) => {
        const payload = typeof slotTime === 'string' ? { time: slotTime } : slotTime;
        const response = await authApi.post('/provider/availability/unblock-slot', payload);
        return response.data;
    },

    // =========================================================================
    // LAB VENDOR: PROFILE MANAGEMENT & ADMIN REVIEW REQUESTS
    // =========================================================================

    // --- 1. Get Lab Profile ---
    labVendorGetProfile: async () => {
        const response = await authApi.get('/provider/labs/profile');
        return response.data;
    },

    // --- 2. Update Lab Profile (Submits for Admin Approval, Multipart Form-Data) ---
    labVendorUpdateProfile: async (formData) => {
        // formData: FormData object containing optional fields:
        //   - Text fields: 'name', 'about', 'address', 'city', 'state', 'country', 'lat', 'lng', 
        //                  'alternatePhone', 'nablNumber', 'isHomeCollectionAvailable', 
        //                  'isRapidServiceAvailable', 'isInsuranceAccepted', 'acceptedInsurances', 'is24x7'
        //   - File fields: 'profileImage', 'signatureImage'
        const response = await authApi.put('/provider/labs/profile/update', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 3. Get Latest Profile Update Request Status ---
    labVendorGetProfileUpdateStatus: async () => {
        const response = await authApi.get('/provider/labs/profile/update-status');
        return response.data;
    },

    // =========================================================================
    // LAB VENDOR: COUPON MANAGEMENT
    // =========================================================================

    // --- 1. Create Lab Coupon ---
    labVendorCreateCoupon: async (data) => {
        // data: { 
        //   couponName: "LABHEALTH20", 
        //   discountPercentage: 20, 
        //   maxDiscount: 300, 
        //   expiryDate: "2026-12-31T23:59:59.000Z", 
        //   minOrderAmount: 799, 
        //   maxUsagePerUser: 2, 
        //   startDate: "2026-11-01T00:00:00.000Z" 
        // }
        const response = await authApi.post('/provider/coupons/add', data);
        return response.data;
    },

    // --- 2. Get All Lab Coupons (Including Global Admin Coupons) ---
    labVendorGetMyCoupons: async () => {
        const response = await authApi.get('/provider/coupons/list');
        return response.data;
    },

    // --- 3. Toggle Lab Coupon Status (Active / Inactive) ---
    labVendorToggleCoupon: async (id) => {
        // id: Coupon MongoDB Document _id
        const response = await authApi.patch(`/provider/coupons/toggle/${id}`);
        return response.data;
    },

    // --- 4. Update Lab Coupon ---
    labVendorUpdateCoupon: async (id, data) => {
        // id: Coupon MongoDB Document _id
        // data (all optional): { 
        //   couponName: "LABHEALTH20", 
        //   discountPercentage: 25, 
        //   maxDiscount: 400, 
        //   minOrderAmount: 999, 
        //   maxUsagePerUser: 2, 
        //   startDate: "...", 
        //   expiryDate: "2027-01-31T23:59:59.000Z", 
        //   isActive: true 
        // }
        const response = await authApi.put(`/provider/coupons/update/${id}`, data);
        return response.data;
    },

    // --- 5. Delete Lab Coupon ---
    labVendorDeleteCoupon: async (id) => {
        // id: Coupon MongoDB Document _id
        const response = await authApi.delete(`/provider/coupons/delete/${id}`);
        return response.data;
    },

    // =========================================================================
    // LAB VENDOR: PHLEBOTOMIST & DRIVER MANAGEMENT
    // =========================================================================

    // --- 1. Register Lab Phlebotomist / Driver (Multipart Form-Data) ---
    labVendorAddDriver: async (formData) => {
        // formData: FormData object containing:
        //   - Required: 'name', 'phone', 'username', 'password'
        //   - Optional: 'alternateNumber', 'vehicleType' ('Bike'|'Scooter'|'Van'), 'vehicleNumber', 'aadhaarNumber', 'address', 'city', 'state', 'country'
        //   - Files: 'profilePic', 'certificate', 'license', 'rcImage'
        const response = await authApi.post('/provider/driver/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 2. Get Lab Drivers & Phlebotomists (Paginated List) ---
    labVendorGetDriversList: async (params) => {
        // params (optional): { page: 1 }
        const response = await authApi.get('/provider/driver/list', { params });
        return response.data;
    },

    // --- 3. Search Lab Drivers & Phlebotomists ---
    labVendorSearchDrivers: async (data) => {
        // data: { query: "Rahul" }
        const response = await authApi.post('/provider/driver/search', data);
        return response.data;
    },

    // --- 4. Get Lab Driver Details By ID ---
    labVendorGetDriverDetailsById: async (id) => {
        // id: MongoDB Document _id
        const response = await authApi.get(`/provider/driver/details/${id}`);
        return response.data;
    },

    // --- 5. Update Lab Driver / Phlebotomist (Multipart Form-Data) ---
    labVendorUpdateDriver: async (id, formData) => {
        // id: MongoDB Document _id
        // formData: FormData object with optional updated text and replacement files ('profilePic', 'certificate', 'license', 'rcImage')
        const response = await authApi.put(`/provider/driver/update/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 6. Delete Lab Driver / Phlebotomist ---
    labVendorDeleteDriver: async (id) => {
        // id: MongoDB Document _id (Blocked if actively assigned to a home sample collection/pickup)
        const response = await authApi.delete(`/provider/driver/delete/${id}`);
        return response.data;
    },

    // --- 7. Toggle Lab Driver Status (Available / Busy / Offline) ---
    labVendorToggleDriverStatus: async (id, data) => {
        // id: MongoDB Document _id
        // data: { status: "Available" | "Busy" | "Offline" }
        const response = await authApi.patch(`/provider/driver/status/${id}`, data);
        return response.data;
    },

    // Step 1: Browse or search platform master tests created by Admin
    // Accepts query params object: { search: "CBC", mainCategory: "Pathology" }
    getMasterTests: async (params = {}) => {
        const response = await authApi.get('/provider/labs/services/tests/master-tests', {
            params,
        });
        return response.data;
    },

    // Step 2: Get single master test details by ID to auto-fill form
    getMasterTestDetails: async (masterTestId) => {
        const response = await authApi.get(`/provider/labs/services/tests/master-details/${masterTestId}`);
        return response.data;
    },

    // Step 3: Add a master test to vendor inventory with custom pricing & TAT
    saveLabTest: async (testData) => {
        const response = await authApi.post('/provider/labs/services/tests/save', testData);
        return response.data;
    },

    // Step 4: View active tests in lab's personal inventory
    // Accepts optional filter params object: { mainCategory: "Pathology" }
    getMyLabTests: async (params = {}) => {
        const response = await authApi.get('/provider/labs/services/tests/my-tests', {
            params,
        });
        return response.data;
    },

    // Step 5: Update custom pricing, discount, TAT, or service type in inventory
    updateLabTest: async (updateData) => {
        const response = await authApi.put('/provider/labs/services/update-test', updateData);
        return response.data;
    },

    // Step 6: Delete / Remove a test from the lab's personal inventory
    deleteLabTest: async (id) => {
        const response = await authApi.delete(`/provider/labs/services/delete/test/${id}`);
        return response.data;
    },


    // // Step 2: Create a custom lab package by selecting tests
    // // Supports both JSON object and FormData (if uploading a banner/photo)
    // saveLabPackage: async (packageData) => {
    //     const isFormData = packageData instanceof FormData;
    //     const response = await authApi.post('/provider/labs/services/packages/save', packageData, {
    //         headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    //     });
    //     return response.data;
    // },

    // // Step 3: Fetch all packages created by and listed under the logged-in lab
    // getMyLabPackages: async () => {
    //     const response = await authApi.get('/provider/labs/services/packages/my-packages');
    //     return response.data;
    // },

    // // Step 4: Update custom package details, tests list, pricing, or turnaround time
    // updateLabPackage: async (updateData) => {
    //     const response = await authApi.put('/provider/labs/services/update-package', updateData);
    //     return response.data;
    // },

    // // Step 5: Permanently delete a custom package from the lab's catalog
    // deleteLabPackage: async (id) => {
    //     const response = await authApi.delete(`/provider/labs/services/delete/package/${id}`);
    //     return response.data;
    // },


    // // 1. Lab Vendor: Link an Admin Master Package to inventory with custom MRP & discount
    // // packageData: { masterPackageId, mrp, discountPercent, reportTime }
    // addMasterPackageToLabInventory: async (packageData) => {
    //     const response = await authApi.post('/provider/labs/services/packages/save', packageData);
    //     return response.data;
    // },

    // // 2. Lab Vendor: Update custom pricing, discount %, or turnaround time for a listed package
    // // updateData: { id, mrp, discountPercent, reportTime }
    // updateLabPackagePrice: async (updateData) => {
    //     const response = await authApi.put('/provider/labs/services/update-package', updateData);
    //     return response.data;
    // },

    // // 3. Lab Vendor: View all active packages listed in lab's personal inventory
    // getMyLabInventoryPackages: async () => {
    //     const response = await authApi.get('/provider/labs/services/packages/my-packages');
    //     return response.data;
    // },

    // // 1. Browse master packages catalog (filter by Admin vs Vendor suggestions, search & category)
    // // params: { isAdminCreated: true, search: 'full body', category: 'Full Body' }
    // getMasterPackagesCatalog: async (params = {}) => {
    //     const response = await authApi.get('/provider/labs/services/packages/master-packages', {
    //         params,
    //     });
    //     return response.data;
    // },

    // 1. Fetch individual master tests to populate multi-select checkbox / dropdown for custom packages
    getMasterTestsForPackage: async (params = {}) => {
        const response = await authApi.get('/provider/labs/services/tests/master-tests', {
            params,
        });
        return response.data;
    },

    // 2. Browse master packages catalog (filter by Admin packages vs Vendor suggestions, search & category)
    // params: { isAdminCreated: true, search: 'full body', category: 'Full Body' }
    getMasterPackagesCatalog: async (params = {}) => {
        const response = await authApi.get('/provider/labs/services/packages/master-packages', {
            params,
        });
        return response.data;
    },

    // 3. Create a self-created custom package from selected test IDs
    // Supports JSON object or FormData (if uploading a banner/photo under key 'photos')
    createCustomLabPackage: async (packageData) => {
        const isFormData = packageData instanceof FormData;
        const response = await authApi.post('/provider/labs/services/packages/save', packageData, {
            headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
        });
        return response.data;
    },

    // 4. Add an existing Admin Master Package to lab's inventory with custom price & discount
    // packageData: { masterPackageId, mrp, discountPercent, reportTime }
    addMasterPackageToLab: async (packageData) => {
        const response = await authApi.post('/provider/labs/services/packages/save', packageData);
        return response.data;
    },

    // 5. Fetch all active packages listed under the logged-in lab (both custom & linked master packages)
    getMyLabPackages: async () => {
        const response = await authApi.get('/provider/labs/services/packages/my-packages');
        return response.data;
    },

    // 6. Update package details, custom pricing, discount %, turnaround time, or included tests
    // updateData: { id, mrp, discountPercent, reportTime, tests, packageName, ... }
    updateLabPackage: async (updateData) => {
        const response = await authApi.put('/provider/labs/services/update-package', updateData);
        return response.data;
    },

    // 7. Delete / Remove a package from the lab's personal inventory
    deleteLabPackage: async (id) => {
        const response = await authApi.delete(`/provider/labs/services/delete/package/${id}`);
        return response.data;
    },


    // ==========================================
    // STAGE 1: DASHBOARD & ORDER INGESTION
    // ==========================================

    // 1. Get paginated order list (filtered by tab, status, express priority)
    // params: { tab: 'Active', status: 'Confirmed', priority: 'Rapid', page: 1, limit: 20 }
    getLabOrders: async (params = {}) => {
        const response = await authApi.get('/provider/labs/orders', {
            params,
        });
        return response.data;
    },

    // 2. Get full order details (patient profiles, test line items, financials, tracking OTP)
    getLabOrderDetails: async (orderId) => {
        const response = await authApi.get(`/provider/labs/order-details/${orderId}`);
        return response.data;
    },

    // 3. Accept or reject an incoming lab booking inquiry
    // payload: { action: 'Accepted' } or { action: 'Rejected', reason: 'Out of capacity' }
    takeLabOrderAction: async (orderId, payload) => {
        const response = await authApi.patch(`/provider/labs/order-action/${orderId}`, payload);
        return response.data;
    },

    // Convenience helper: Accept an order
    acceptLabOrder: async (orderId) => {
        const response = await authApi.patch(`/provider/labs/order-action/${orderId}`, {
            action: 'Accepted',
            reason: '',
        });
        return response.data;
    },
    // Convenience helper: Reject an order with mandatory reason
    rejectLabOrder: async (orderId, reason) => {
        const response = await authApi.patch(`/provider/labs/order-action/${orderId}`, {
            action: 'Rejected',
            reason,
        });
        return response.data;
    },

    markLabSampleCollected: async (orderId, payload = {}) => {
        const response = await authApi.patch(`/provider/labs/sample-collected/${orderId}`, payload);
        return response.data;
    },
    markLabReportReady: async (orderId, payload = { reportIsReady: true }) => {
        const response = await authApi.patch(`/provider/labs/report-ready/${orderId}`, payload);
        return response.data;
    },



    // ==========================================
    // STAGE 2: PHLEBOTOMIST FLEET & ASSIGNMENT
    // ==========================================

    // 4. Get all registered phlebotomists who are currently online and eligible for dispatch
    getAvailablePhlebotomists: async () => {
        const response = await authApi.get('/provider/labs/available-phlebotomists');
        return response.data;
    },

    // 5. Initial Dispatch: Assign a phlebotomist to a confirmed booking
    // Accepts phlebotomistId string or object: { phlebotomistId: "..." }
    assignPhlebotomist: async (orderId, phlebotomistIdOrPayload) => {
        const payload = typeof phlebotomistIdOrPayload === 'string'
            ? { phlebotomistId: phlebotomistIdOrPayload }
            : phlebotomistIdOrPayload;
        const response = await authApi.patch(`/provider/labs/assign-staff/${orderId}`, payload);
        return response.data;
    },

    // 6. Reassign: Replace the currently assigned phlebotomist with a new driver
    // Accepts newPhlebotomistId string or object: { newPhlebotomistId: "..." }
    reassignPhlebotomist: async (orderId, newPhlebotomistIdOrPayload) => {
        const payload = typeof newPhlebotomistIdOrPayload === 'string'
            ? { newPhlebotomistId: newPhlebotomistIdOrPayload }
            : newPhlebotomistIdOrPayload;
        const response = await authApi.patch(`/provider/labs/reassign-staff/${orderId}`, payload);
        return response.data;
    },

    // 7. Get phlebotomist profile, vehicle details, and active booking timeline
    getPhlebotomistDetails: async (phlebotomistId) => {
        const response = await authApi.get(`/provider/labs/phlebotomist-detail/${phlebotomistId}`);
        return response.data;
    },















































    // lab by doctor 
    // 1. Get all lab test/package requests referred by clinic doctors to the Clinic Lab
    // params: { priority: 'Routine' | 'Urgent' | 'Emergency', status: 'Sent' | 'Sample Collected' | 'Report-Ready', search: '...', page: 1, limit: 20 }
    getClinicLabDoctorReferrals: async (params = {}) => {
        const response = await authApi.get('/api/clinic/lab/doctor-referrals', {
            params,
        });
        return response.data;
    },

    // 2. Get full details of a doctor-referred lab request by appointment ID or booking ID
    // appointmentId: MongoDB _id or custom bookingId (e.g., 'DI-ORD-742794')
    getClinicLabDoctorReferralDetails: async (appointmentId) => {
        const response = await authApi.get(`/api/clinic/lab/doctor-referrals/${appointmentId}`);
        return response.data;
    },
    // 3. Get Clinic Lab tests & packages catalog (Clinic Lab inventory + Master DB catalog with pricing)
    // params: { search: 'HbA1c', category: 'Pathology' }
    getClinicLabTestsCatalog: async (params = {}) => {
        const response = await authApi.get('/api/clinic/lab-panel/tests-catalog', {
            params,
        });
        return response.data;
    },

    // 4. Accept or Reject doctor-referred lab appointment request
    // payload: { action: 'Accept', notes?: '...' } OR { action: 'Reject', rejectionReason: '...' }
    respondToClinicLabReferral: async (appointmentId, payload) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/respond`,
            payload
        );
        return response.data;
    },

    // 5. Mark sample collected for an accepted lab referral (sets status: 'Sample-Collected' & records sampleCollectedAt)
    // payload: { isSampleCollected: true, notes?: 'Fasting blood sample collected at 9:15 AM' }
    markClinicLabSampleCollected: async (appointmentId, payload = { isSampleCollected: true }) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/sample-collected`,
            payload
        );
        return response.data;
    },

    // 6. Add/Update performed tests, prices, tick/untick availability (isTicked), testNote & payment info (paymentMode: 'Online'|'Offline')
    // Supports JSON payload or FormData (if attaching up to 10 'clinicalReports' files)
    // payload: { tests: [{ testId, packageId, name, price, isTicked, testNote, instructions }], testNote, paymentMode, paymentNotemessage, paymentStatus, notes, priority, status }
    addOrUpdateClinicLabTests: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.post(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/tests`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },

    // 7. Tick / Untick single test availability (recalculates totalLabAmount from only ticked tests)
    // testEntryId: Subdocument _id, testId, or packageId
    // payload: { isTicked: boolean, testNote?: '...', overallTestNote?: '...', price?: number }
    toggleClinicLabTestAvailability: async (appointmentId, testEntryId, payload = {}) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/tests/${testEntryId}/availability`,
            payload
        );
        return response.data;
    },

    // 8. Update lab referral status ('Sent', 'Sample-Collected', 'Report-Ready', 'Cancelled') & upload diagnostic report files
    // Supports JSON payload or FormData (if uploading report PDF/images via 'clinicalReports')
    // payload: { status: 'Report-Ready', notes: '...' } OR FormData
    updateClinicLabStatusAndReports: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/status`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },

    // 5. Sample Collection Action: Immediate collection or Schedule Later (clinicVisit vs homeCollection with home & rapid charges)
    // payload: { collectionMode: 'Scheduled-Later' | 'Sample-Collected', collectionType: 'clinicVisit' | 'homeCollection', scheduledDate: 'YYYY-MM-DD', scheduledTime: '09:00 AM - 10:00 AM', sampleAtHomeCharge: 150, rapidReportCharge: 100, isRapidReport: true, collectionAddress?: {...}, phlebotomistId?: '...', notes?: '...' }
    scheduleClinicLabCollection: async (appointmentId, payload) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/schedule-collection`,
            payload
        );
        return response.data;
    },

    // 6. Get all active Phlebotomists registered under this Clinic Lab for home collection dispatch
    // params: { status: 'Available' | 'Busy' | 'Offline', search: '...' }
    getClinicLabPhlebotomists: async (params = {}) => {
        const response = await authApi.get('/api/clinic/lab-panel/phlebotomists', {
            params,
        });
        return response.data;
    },

    // 7. Assign / Reassign Phlebotomist & update home collection transit tracking status
    // payload: { phlebotomistId: '...', trackingStatus?: 'Assigned' | 'On-The-Way' | 'Arrived' | 'Sample-Collected', otp?: '4821' }
    assignClinicLabPhlebotomist: async (appointmentId, payload) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/assign-phlebotomist`,
            payload
        );
        return response.data;
    },

    // 8. Mark sample collected (sets status: 'Sample-Collected', records sampleCollectedAt, and preserves home & rapid charges)
    // payload: { isSampleCollected: true, notes?: 'Fasting blood sample collected' }
    markClinicLabSampleCollected: async (appointmentId, payload = { isSampleCollected: true }) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/sample-collected`,
            payload
        );
        return response.data;
    },

    // 9. Add/Update performed tests, tick/untick availability, sampleAtHomeCharge, rapidReportCharge & payment info
    // Supports JSON payload or FormData (if attaching up to 10 'clinicalReports' files)
    // payload: { tests: [{ testId, packageId, name, price, isTicked, testNote, instructions }], collectionType, sampleAtHomeCharge, rapidReportCharge, isRapidReport, testNote, paymentMode, paymentNotemessage, paymentStatus, notes, priority, status }
    addOrUpdateClinicLabTests: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.post(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/tests`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },

    // 10. Tick / Untick single test availability (recalculates testsAmount & totalLabAmount including home/rapid surcharges)
    // testEntryId: Subdocument _id, testId, or packageId
    // payload: { isTicked: boolean, testNote?: '...', overallTestNote?: '...', price?: number }
    toggleClinicLabTestAvailability: async (appointmentId, testEntryId, payload = {}) => {
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/tests/${testEntryId}/availability`,
            payload
        );
        return response.data;
    },

    // 11. Update lab referral status ('Sent', 'Scheduled', 'Sample-Collected', 'Report-Ready', 'Cancelled') & upload diagnostic reports
    // Supports JSON payload or FormData (if uploading report PDF/images via 'clinicalReports')
    // payload: { status: 'Report-Ready', notes: '...' } OR FormData
    updateClinicLabStatusAndReports: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.patch(
            `/api/clinic/lab-panel/doctor-referrals/${appointmentId}/status`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },




    // 1. Get all patient-uploaded prescription inquiries assigned to the logged-in Lab Provider
    // params: { status: 'Pending Review' | 'Reviewing' | 'Bill Generated' | 'Rejected' | 'Paid' | 'Pending Payment' | 'Cancelled' | 'Expired' }
    getProviderLabPrescriptionRequests: async (params = {}) => {
        const response = await authApi.get('/provider/labs/prescription-request/list', {
            params,
        });
        return response.data;
    },

    // 2. Get full details of a single lab prescription request by MongoDB _id
    // id: MongoDB _id of the LabPrescriptionRequest (e.g., '67c91f2a1b2c3d4e5f6a7b80')
    getProviderLabPrescriptionRequestDetails: async (id) => {
        const response = await authApi.get(`/provider/labs/prescription-request/details/${id}`);
        return response.data;
    },

    // 3. Start manual verification of prescription (transitions status from 'Pending Review' to 'Reviewing')
    // id: MongoDB _id of the LabPrescriptionRequest (e.g., '67c91f2a1b2c3d4e5f6a7b80')
    startLabPrescriptionReview: async (id) => {
        const response = await authApi.post(`/provider/labs/prescription-request/start-review/${id}`);
        return response.data;
    },

    // 4. Submit verified test quotation & visit charges (sets status: 'Bill Generated' & sends push alert to patient)
    // id: MongoDB _id of the LabPrescriptionRequest (e.g., '67c91f2a1b2c3d4e5f6a7b80')
    // payload: { items: [{ name, pricePerUnit, mrp, quantity }], deliveryCharge?: 80 }
    submitLabReviewBill: async (id, payload) => {
        const response = await authApi.post(
            `/provider/labs/prescription-request/review/${id}`,
            payload
        );
        return response.data;
    },

    // 5. Reject prescription inquiry (sets status: 'Rejected' & releases held time slot immediately)
    // id: MongoDB _id of the LabPrescriptionRequest (e.g., '67c91f2a1b2c3d4e5f6a7b80')
    // reasonOrPayload: string reason e.g. 'Prescription image is blurry' or { reason: '...' }
    rejectLabPrescriptionRequest: async (id, reasonOrPayload) => {
        const payload = typeof reasonOrPayload === 'string'
            ? { reason: reasonOrPayload }
            : reasonOrPayload;
        const response = await authApi.post(
            `/provider/labs/prescription-request/reject/${id}`,
            payload
        );
        return response.data;
    },














    



    // ==============================================================
    // LAB REPORT GENERATION & LIMS PDF WORKFLOW
    // ==============================================================

    // API 1: Load booked tests & sub-parameters for a patient (auto-merges MasterReportTemplate + customParameters)
    // orderId: LabBooking MongoDB _id or bookingId (e.g., 'ORD-418233252')
    // patientId: Optional target patient ID (defaults to 'Self')
    getReportTemplatesForBooking: async (orderId, patientId = 'Self') => {
        const response = await authApi.get(`/provider/labs/report-templates/booking/${orderId}`, {
            params: { patientId },
        });
        return response.data;
    },

    // API 2: Search master report templates dropdown (to add extra tests to the LIMS report form)
    // search: search keyword string (e.g., 'Lipid')
    searchReportTemplatesDropdown: async (search = '') => {
        const response = await authApi.get('/provider/labs/report-templates/dropdown', {
            params: { search },
        });
        return response.data;
    },

    // API 3: Fetch parameter templates for selected extra tests
    // testNames: comma-separated string or array (e.g., 'Lipid Profile,Complete Blood Count (CBC)' or ['Lipid Profile'])
    // gender: 'Male' | 'Female' | 'Both' (default: 'Both')
    getReportTemplatesByTestNames: async (testNames, gender = 'Both') => {
        const testNamesStr = Array.isArray(testNames) ? testNames.join(',') : testNames;
        const response = await authApi.get('/provider/labs/report-templates', {
            params: { testNames: testNamesStr, gender },
        });
        return response.data;
    },

    // API 4: Add or update permanent custom sub-parameters under a LabTest item
    // payload: { labTestId?: '...', testName?: '...', parameters: [{ name, unit, minRef, maxRef, type, method, machine, interpretation }] }
    addCustomParameterToLabTest: async (payload) => {
        const response = await authApi.post('/provider/labs/report-templates/custom-parameter', payload);
        return response.data;
    },

    // API 5: Save draft test results & observed parameter readings (auto-transitions status to 'Testing')
    // orderId: LabBooking MongoDB _id or bookingId
    // payload: { patientId: 'Self', saveCustomToLabTest: boolean, testValues: [{ testName, mainCategory, parameters: [{ name, value, unit, minRef, maxRef, isCustom }] }] }
    saveDraftTestResults: async (orderId, payload) => {
        const response = await authApi.post(`/provider/labs/save-draft/${orderId}`, payload);
        return response.data;
    },

    // API 6: Reload saved draft test results for editing
    // orderId: LabBooking MongoDB _id or bookingId
    // patientId: Optional target patient ID (defaults to 'Self')
    getDraftTestResults: async (orderId, patientId = 'Self') => {
        const response = await authApi.get(`/provider/labs/get-draft/${orderId}`, {
            params: { patientId },
        });
        return response.data;
    },

    // API 7: Fetch enriched data for client-side 6-page Smart Report 3.0 PDF generation (evaluates NORMAL/ATTENTION & healthScore)
    // orderId: LabBooking MongoDB _id or bookingId
    // patientId: Optional target patient ID (defaults to 'Self')
    getReportDataForPdf: async (orderId, patientId = 'Self') => {
        const response = await authApi.get(`/provider/labs/get-report-data/${orderId}`, {
            params: { patientId },
        });
        return response.data;
    },

    // API 8: Upload client-compiled Smart Report PDF to server
    // orderId: LabBooking MongoDB _id or bookingId
    // fileOrFormData: raw File/Blob (PDF) or FormData containing 'reportFile'
    // patientId: Optional target patient ID (defaults to 'Self')
    uploadClientGeneratedPdf: async (orderId, fileOrFormData, patientId = 'Self') => {
        let formData;
        if (fileOrFormData instanceof FormData) {
            formData = fileOrFormData;
        } else {
            formData = new FormData();
            formData.append('reportFile', fileOrFormData);
            if (patientId) formData.append('patientId', patientId);
        }

        const response = await authApi.post(`/provider/labs/upload-client-pdf/${orderId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // API 9: Manual direct report file upload (Alternative PDF / Image file upload)
    // orderId: LabBooking MongoDB _id or bookingId
    // fileOrFormData: raw File/Blob or FormData containing single report file
    // patientId: Optional target patient ID (defaults to 'Self')
    uploadManualReportFile: async (orderId, fileOrFormData, patientId = 'Self') => {
        let formData;
        if (fileOrFormData instanceof FormData) {
            formData = fileOrFormData;
        } else {
            formData = new FormData();
            formData.append('reportFile', fileOrFormData);
            if (patientId) formData.append('patientId', patientId);
        }

        const response = await authApi.post(`/provider/labs/upload-report/${orderId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },




}

export default LabVendorAPI;