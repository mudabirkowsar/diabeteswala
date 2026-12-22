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
        const token = localStorage.getItem('pharmacyToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

const PharmacyVendorAPI = {
    registerPharmacy: async (pharmacyData) => {
        const response = await publicApi.post('/api/auth/provider/register', pharmacyData);
        return response.data;
    },

    uploadDocuments: async (formData) => {
        const response = await authApi.put('/api/auth/provider/upload-docs/pharmacy', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    loginPharmacy: async (credentials) => {
        const response = await publicApi.post('/api/auth/provider/login', credentials);
        return response.data;
    },

    // Check whether the logged-in pharmacy is a Standalone Pharmacy or Clinic-attached Pharmacy
    // Used by frontend to configure dashboard tabs (e.g. showDriversTab, showDoctorReferralsTab)
    getPharmacyAccountType: async () => {
        const response = await authApi.get('/provider/pharmacy/profile/account-type');
        return response.data;
    },

    // --- Get Pharmacy Dashboard Real-Time Metrics & Counters ---
    getPharmacyDashboardStats: async () => {
        const response = await authApi.get('/provider/pharmacy/orders/dashboard-stats');
        return response.data;
    },

    // --- 1. Get Pharmacy Provider Profile ---
    getPharmacyProfile: async () => {
        const response = await authApi.get('/provider/pharmacy/profile');
        return response.data;
    },
    // --- 1. Get Pharmacy Basic Profile ---
    getPharmacyBasicProfile: async () => {
        const response = await authApi.get('/provider/pharmacy/profile/basic');
        return response.data;
    },

    // --- 2. Update Pharmacy Provider Profile (Multipart Form-Data) ---
    updatePharmacyProfile: async (formData) => {
        // formData: FormData object containing optional text fields (name, about, address, city, state, country, lat, lng, cinNumber, gstNumber, tanNumber, panNumber, drugLicenseNumber, foodLicenseNumber, issuingAuthority, drugLicenseType, isHomeDeliveryAvailable, isRapidServiceAvailable, isInsuranceAccepted, acceptedInsurances, is24x7) and file attachments ('profileImage', 'signatureImage', 'drugLicenses', 'pharmacyImages')
        const response = await authApi.put('/provider/pharmacy/profile/update', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    //manage coupon
    // --- 1. Create Provider Coupon ---
    createProviderCoupon: async (data) => {
        // data: { couponName: "PHARMA15", discountPercentage: 15, maxDiscount: 200, minOrderAmount: 500, maxUsagePerUser: 2, startDate: "2026-11-01", expiryDate: "2026-12-31" }
        const response = await authApi.post('/provider/coupons/add', data);
        return response.data;
    },

    // --- 2. Get All Provider Coupons (Registry) ---
    getProviderCouponsList: async () => {
        const response = await authApi.get('/provider/coupons/list');
        return response.data;
    },

    // --- 3. Toggle Provider Coupon Active/Inactive Status ---
    toggleProviderCouponStatus: async (id) => {
        // id: Coupon unique ObjectID (_id)
        const response = await authApi.patch(`/provider/coupons/toggle/${id}`);
        return response.data;
    },

    // --- 4. Update Provider Coupon ---
    updateProviderCoupon: async (id, data) => {
        // id: Coupon unique ObjectID (_id)
        // data (all optional): { discountPercentage: 20, maxDiscount: 250, minOrderAmount: 600, expiryDate: "2027-01-31", couponName: "...", maxUsagePerUser: 2, startDate: "...", isActive: true }
        const response = await authApi.put(`/provider/coupons/update/${id}`, data);
        return response.data;
    },

    // --- 5. Delete Provider Coupon ---
    deleteProviderCoupon: async (id) => {
        // id: Coupon unique ObjectID (_id)
        const response = await authApi.delete(`/provider/coupons/delete/${id}`);
        return response.data;
    },

    // --- 6. Get Coupon Vendor Types Enum (Public Helper) ---
    getProviderCouponVendorTypes: async () => {
        const response = await publicApi.get('/provider/coupons/enum-types');
        return response.data;
    },


    //manage timing 
    // --- 1. Set / Configure Pharmacy Delivery Slots & Availability ---
    setPharmacyAvailabilitySlots: async (data) => {
        // data: { startTime: "10:00", endTime: "22:00", slotDuration: 60, morningSlots: true, afternoonSlots: true, eveningSlots: true, premiumSlots: [{ time: "21:00", extraFee: 40 }], unavailableSlots: ["14:00"], offDays: ["Sunday"], blockedDates: ["2026-10-25"] }
        const response = await authApi.post('/provider/availability/set-slots', data);
        return response.data;
    },

    // --- 2. Get My Pharmacy Slots Configuration & Live Slots ---
    getMyPharmacySlots: async () => {
        const response = await authApi.get('/provider/availability/my-slots');
        return response.data;
    },

    // --- 3. Block / Hide Specific Pharmacy Delivery Slot ---
    blockPharmacySlot: async (data) => {
        // data: { time: "14:00" }
        const response = await authApi.post('/provider/availability/block-slot', data);
        return response.data;
    },

    // --- 4. Unblock / Show Previously Blocked Pharmacy Delivery Slot ---
    unblockPharmacySlot: async (data) => {
        // data: { time: "14:00" }
        const response = await authApi.post('/provider/availability/unblock-slot', data);
        return response.data;
    },

    // manage medicines 
    // --- 1. Search Master Medicines (Global Catalog) ---
    searchMasterMedicines: async (params) => {
        // params (optional): { query: 'dolo', page: 1, limit: 10 }
        const response = await authApi.get('/provider/pharmacy/inventory/getMaster', { params });
        return response.data;
    },

    // --- 2. Get Master Medicine Full Details by ID ---
    getMasterMedicineDetailsById: async (id) => {
        // id: Master medicine unique ObjectID (_id)
        const response = await authApi.get(`/provider/pharmacy/inventory/getMaster/details/${id}`);
        return response.data;
    },

    // --- 3. Add Medicine Batch to Store Inventory (With Compliance & Return/Replace Rules) ---
    addMedicineBatchToPharmacyInventory: async (data) => {
        // data: { medicineId: "670a1e204b1234ef56789012", batch_number: "DL-2026-B1", mrp: 33.56, vendor_price: 29.50, stock_quantity: 100, expiry_date: "2028-12-31", manufacturing_date: "2026-05-10", hsn_number: "30049099", packaging: "strip of 15 tablets", isReturnAllowed: true, isReplacementAllowed: true }
        const response = await authApi.post('/provider/pharmacy/inventory/add', data);
        return response.data;
    },

    // --- 4. Get My Pharmacy Inventory (All Batches with Master MRP) ---
    getMyPharmacyInventoryList: async () => {
        const response = await authApi.get('/provider/pharmacy/inventory/my-list');
        return response.data;
    },

    // --- 5. Get My Non-Prescription Inventory (OTC Items Only) ---
    getMyPharmacyOtcInventoryList: async () => {
        const response = await authApi.get('/provider/pharmacy/inventory/my-otc-list');
        return response.data;
    },

    // --- 6. Update Inventory Item (Batch, Stock, MRP & Toggles) ---
    updatePharmacyInventoryItem: async (id, data) => {
        // id: MedicineInventory unique ObjectID (_id)
        // data (all optional): { vendor_price: 28.00, stock_quantity: 75, mrp: 33.56, batch_number: "DL-2026-B2", expiry_date: "2029-01-31", manufacturing_date: "2026-06-01", hsn_number: "30049099", isReturnAllowed: false, isReplacementAllowed: true }
        const response = await authApi.put(`/provider/pharmacy/inventory/update/${id}`, data);
        return response.data;
    },

    // --- 7. Delete Inventory Item (With Combo Offers Cascade Cleanup) ---
    deletePharmacyInventoryItem: async (id) => {
        // id: MedicineInventory unique ObjectID (_id)
        const response = await authApi.delete(`/provider/pharmacy/inventory/delete/${id}`);
        return response.data;
    },

    // --- 8. Request New Medicine Add to Master Database ---
    requestNewMedicineToMaster: async (data) => {
        // data: { name: "Crocin 650 Advance Tablet", manufacturers: "GlaxoSmithKline Pharmaceuticals Ltd", salt_composition: "Paracetamol (650mg)", packaging: "strip of 15 tablets", mrp: "35.00", best_price: "31.50", description: "Used to relieve pain and reduce fever.", prescription_required: "No", image_url: ["https://example.com/crocin.jpg"] }
        const response = await authApi.post('/provider/pharmacy/inventory/request-add', data);
        return response.data;
    },

    // --- 9. Request Admin to Increase Master Reference MRP ---
    requestMasterMedicineMrpIncrease: async (data) => {
        // data: { medicineId: "670a1e204b1234ef56789012", proposedMrp: 38.50, reason: "Manufacturer released updated batch with higher printed MRP." }
        const response = await authApi.post('/provider/pharmacy/inventory/request-mrp-increase', data);
        return response.data;
    },

    // --- 10. Request Admin to Add New HSN Code ---
    requestNewHsnCode: async (data) => {
        // data: { hsnCode: "30049080", description: "Antidiabetic herbal formulations", suggestedTaxPercent: 12, reason: "New Ayurvedic diabetes management syrup batch arrived." }
        const response = await authApi.post('/provider/pharmacy/inventory/hsn-request/create', data);
        return response.data;
    },

    getAllActiveHsnCodes: async () => {
        const response = await publicApi.get('/admin/pharmacy/tax-config/hsn/list');
        return response.data;
    },

    // --- 11. Get My Submitted HSN Requests History ---
    getMyHsnRequestsHistory: async () => {
        const response = await authApi.get('/provider/pharmacy/inventory/hsn-request/my-requests');
        return response.data;
    },

    //manage driver

    // --- 1. Register / Add Pharmacy Delivery Driver (Multipart Form-Data) ---
    addPharmacyDriver: async (formData) => {
        // formData: FormData object containing text fields ('name', 'phone', 'username', 'password', 'vehicleType', 'vehicleNumber', 'aadhaarNumber', 'address') and file attachments ('profilePic', 'license', 'rcImage', 'certificate')
        const response = await authApi.post('/provider/driver/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 2. Get All Pharmacy Drivers (List with Pagination) ---
    getPharmacyDriversList: async (params) => {
        // params (optional): { page: 1 }
        const response = await authApi.get('/provider/driver/list', { params });
        return response.data;
    },

    // --- 3. Search Pharmacy Drivers ---
    searchPharmacyDrivers: async (data) => {
        // data: { query: "Ramesh" }
        const response = await authApi.post('/provider/driver/search', data);
        return response.data;
    },

    // --- 4. Get Single Pharmacy Driver Details by ID ---
    getPharmacyDriverDetailsById: async (id) => {
        // id: Driver unique ObjectID (_id)
        const response = await authApi.get(`/provider/driver/details/${id}`);
        return response.data;
    },

    // --- 5. Update Pharmacy Driver Information (Multipart Form-Data) ---
    updatePharmacyDriver: async (id, formData) => {
        // id: Driver unique ObjectID (_id)
        // formData: FormData object with optional updated text fields ('name', 'vehicleNumber', 'vehicleType', 'address') and replacement files ('profilePic', 'license')
        const response = await authApi.put(`/provider/driver/update/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // --- 6. Toggle Pharmacy Driver Status (Available / Busy / Offline) ---
    togglePharmacyDriverStatus: async (id, data) => {
        // id: Driver unique ObjectID (_id)
        // data: { status: "Available" | "Busy" | "Offline" }
        const response = await authApi.patch(`/provider/driver/status/${id}`, data);
        return response.data;
    },

    // --- 7. Delete Pharmacy Driver ---
    deletePharmacyDriver: async (id) => {
        // id: Driver unique ObjectID (_id)
        const response = await authApi.delete(`/provider/driver/delete/${id}`);
        return response.data;
    },

    // --- 1. Save / Create Store Delivery Charges (Pharmacy & Lab) ---
    saveStoreDeliveryCharges: async (data) => {
        // data: { fixedPrice: 40, fixedDistance: 5, pricePerKM: 10, fastDeliveryExtra: 25, isRapidAvailable: true, packagingCharge: 15, freeDeliveryThreshold: 500, taxPercentage: 5, city: "Noida", state: "Uttar Pradesh" }
        const response = await authApi.post('/provider/delivery-charges/store/save', data);
        return response.data;
    },

    // --- 2. Update Store Delivery Charges (Partial Update) ---
    updateStoreDeliveryCharges: async (data) => {
        // data (optional fields): { fixedPrice: 35, freeDeliveryThreshold: 450, isRapidAvailable: false, pricePerKM: 10, packagingCharge: 15 }
        const response = await authApi.put('/provider/delivery-charges/store/update', data);
        return response.data;
    },

    // --- 3. Get Store Delivery Charges Settings ---
    getMyStoreDeliveryCharges: async () => {
        const response = await authApi.get('/provider/delivery-charges/store/my-charges');
        return response.data;
    },

    // =========================================================================
    // MANAGE PHARMACY ORDERS & FULFILLMENT
    // =========================================================================

    // --- 1. Get Regular Orders List ---
    getPharmacyOrders: async (params) => {
        // params (optional): { status: "Placed", orderType: "General" | "Prescription", returnStatus: "Requested" | "Approved" | "All", page: 1, limit: 20 }
        const response = await authApi.get('/provider/pharmacy/orders/list', { params });
        return response.data;
    },

    // --- 2. Get Rapid Orders List (1-Hour Express Delivery) ---
    getPharmacyRapidOrders: async (params) => {
        // params (optional): { status: "Pending", orderType: "General" | "Prescription", returnStatus: "Requested" | "Approved" | "All", page: 1, limit: 20 }
        const response = await authApi.get('/provider/pharmacy/orders/rapid-list', { params });
        return response.data;
    },

    // --- 3. Get Available Drivers ---
    getAvailableDrivers: async () => {
        const response = await authApi.get('/provider/pharmacy/orders/available-drivers');
        return response.data;
    },

    // --- 4. Get Universal Order Details ---
    getPharmacyOrderDetails: async (orderId) => {
        // orderId: MongoDB Document _id or Custom Tracking ID (e.g. "DW-MED-701046641")
        const response = await authApi.get(`/provider/pharmacy/orders/details/${orderId}`);
        return response.data;
    },

    // --- 5. Manually Assign Driver ---
    assignDriverManual: async (data) => {
        // data: { orderId: "6adee5bd4c456f5a0b415d93", driverId: "6718d105e1fc7d77a0c55555" }
        const response = await authApi.post('/provider/pharmacy/orders/assign-manual', data);
        return response.data;
    },

    // --- 6. Reassign Driver ---
    reassignDriverManual: async (data) => {
        // data: { orderId: "6adee5bd4c456f5a0b415d93", newDriverId: "6718d105e1fc7d77a0c55556", isReturnReassignment: false }
        const response = await authApi.post('/provider/pharmacy/orders/reassign', data);
        return response.data;
    },

    // --- 7. Update Order Status & Delivery Progress ---
    updateOrderStatus: async (orderId, data) => {
        // orderId: MongoDB Document _id or Custom Tracking ID (e.g. "DW-MED-701046641")
        // data: { 
        //   status?: "Pending" | "Placed" | "Under Review" | "Packed" | "Shipped" | "Delivered" | "Cancelled", 
        //   deliveryStatus?: "PendingAssignment" | "Assigned" | "Accepted" | "PickedUp" | "OutForDelivery" | "ReachedLocation" | "Delivered" 
        // }
        const response = await authApi.patch(`/provider/pharmacy/orders/status/${orderId}`, data);
        return response.data;
    },



    // =========================================================================
    // PHARMACY VENDOR: PRESCRIPTION REQUESTS & BILLING
    // =========================================================================

    // --- 1. Get Prescription Requests List ---
    getProviderPrescriptionRequests: async (params) => {
        // params (optional): { status: "Pending Review" | "Reviewing" | "Bill Generated" | "Paid" | "Rejected" }
        const response = await authApi.get('/provider/pharmacy/orders/prescription-request/list', { params });
        return response.data;
    },

    // --- 2. Get Single Prescription Request Details ---
    getProviderPrescriptionRequestDetails: async (requestId) => {
        // requestId: Ticket tracking identifier (e.g. "REQ-58BC59")
        const response = await authApi.get(`/provider/pharmacy/orders/prescription-request/details/${requestId}`);
        return response.data;
    },

    // --- 3. Start Prescription Review (Transition to "Reviewing") ---
    startPrescriptionReview: async (requestId) => {
        // requestId: Ticket tracking identifier (e.g. "REQ-58BC59")
        const response = await authApi.post(`/provider/pharmacy/orders/prescription-request/start-review/${requestId}`);
        return response.data;
    },

    // --- 4. Submit Pharmacist Review & Generate Bill ---
    submitPharmacistReview: async (requestId, data) => {
        // requestId: Ticket tracking identifier (e.g. "REQ-58BC59")
        // data: {
        //   deliveryCharge: 40,
        //   items: [
        //     {
        //       medicineId: "6a82ae9fff6a9a9e81ad6f3f",
        //       name: "DOLO 650 TABLET",
        //       mrp: 34,
        //       pricePerUnit: 2,
        //       quantity: 15
        //     }
        //   ]
        // }
        const response = await authApi.post(`/provider/pharmacy/orders/prescription-request/review/${requestId}`, data);
        return response.data;
    },

    // --- 5. Reject Prescription Request ---
    rejectPrescriptionRequest: async (requestId, data) => {
        // requestId: Ticket tracking identifier (e.g. "REQ-58BC59")
        // data (optional): { reason: "Prescription is illegible. Please re-upload a clear photo." }
        const response = await authApi.post(`/provider/pharmacy/orders/prescription-request/reject/${requestId}`, data);
        return response.data;
    },

    // =========================================================================
    // CANCELLED & RETURNED ORDERS MANAGEMENT
    // =========================================================================

    // --- Get Cancelled & Returned/Replacement Orders Ledger ---
    getCancelledAndReturnedOrders: async (params) => {
        // params (optional): { 
        //   type: "Cancelled" | "Return" | "Replacement", 
        //   page: 1, 
        //   limit: 20 
        // }
        const response = await authApi.get('/provider/pharmacy/orders/cancelled-and-returned', { params });
        return response.data;
    },











    // 1. Get all medicine referrals sent by clinic doctors to this Clinic Pharmacy
    // params: { status: 'Sent' | 'Dispensed', search: '...', page: 1, limit: 20 }
    getClinicPharmacyDoctorReferrals: async (params = {}) => {
        const response = await authApi.get('/api/clinic/pharmacy/doctor-referrals', {
            params,
        });
        return response.data;
    },

    // 2. Get full details of a single doctor-referred pharmacy request (includes tick/untick status, medicineNote & payment)
    // appointmentId: MongoDB _id or custom bookingId (e.g., 'DI-ORD-742794')
    getClinicPharmacyDoctorReferralDetails: async (appointmentId) => {
        const response = await authApi.get(`/api/clinic/pharmacy/doctor-referrals/${appointmentId}`);
        return response.data;
    },

    // 3. Get master medicines catalog enriched with live Clinic Pharmacy inventory stock, batch, expiry & prices
    // params: { search: 'Acivir', page: 1, limit: 50, all: 'false' }
    getClinicPharmacyMedicinesCatalog: async (params = {}) => {
        const response = await authApi.get('/api/clinic/pharmacy/medicines-catalog', {
            params,
        });
        return response.data;
    },

    // 4. Accept or Reject incoming doctor-referred pharmacy request
    // payload: { action: 'Accept', notes?: '...' } OR { action: 'Reject', rejectionReason: '...' }
    respondToPharmacyDoctorReferral: async (appointmentId, payload) => {
        const response = await authApi.patch(
            `/api/clinic/pharmacy/doctor-referrals/${appointmentId}/respond`,
            payload
        );
        return response.data;
    },

    // 5. Add/Update medicines, tick/untick availability (isTicked), medicineNote & payment details (paymentMode: 'Online'|'Offline')
    // Supports JSON payload or FormData (if uploading invoice files via 'clinicalReports')
    // payload: { medicines: [{ _id, medicineId, name, unitPrice, quantity, isTicked, medicineNote }], medicineNote, paymentMode, paymentNotemessage, paymentStatus, notes, status }
    savePharmacyMedicinesAndPayment: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.post(
            `/api/clinic/pharmacy/doctor-referrals/${appointmentId}/medicines`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },

    // 6. Tick / Untick single medicine availability + set medicineNote (recalculates totalPharmacyAmount automatically)
    // medicineEntryId: Subdocument _id or Master medicineId
    // payload: { isTicked: boolean, medicineNote?: '...', overallMedicineNote?: '...', unitPrice?: number }
    toggleMedicineAvailability: async (appointmentId, medicineEntryId, payload = {}) => {
        const response = await authApi.patch(
            `/api/clinic/pharmacy/doctor-referrals/${appointmentId}/medicines/${medicineEntryId}/availability`,
            payload
        );
        return response.data;
    },

    // 7. Update pharmacy status ('Sent', 'Dispensed', 'Cancelled') & optionally upload bill/invoice files
    // Supports JSON payload or FormData (if attaching up to 10 'clinicalReports' files)
    // payload: { status: 'Dispensed', notes: '...' } OR FormData
    updatePharmacyReferralStatus: async (appointmentId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.patch(
            `/api/clinic/pharmacy/doctor-referrals/${appointmentId}/status`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },









    // --- 1. Fetch Store Medicine Inventory ---
    getStoreMedicineInventory: async () => {
        const response = await authApi.get('/provider/pharmacy/inventory/my-list');
        return response.data;
    },

    // --- 2. Create Direct Pharmacy Order (Counter / Walk-in / Phone-in) ---
    // data: { customerName, customerPhone, customerEmail?, collectionType: 'Home Delivery' | 'Self Pickup', address?, deliveryCharge?, paymentMethod?, driverId?, anyInstruction?, medicines: [{ name, price, quantity, mrp, inventoryId, medicineId, hsn_number }] }
    createDirectPharmacyOrder: async (data) => {
        const response = await authApi.post('/provider/pharmacy/orders/create-direct', data);
        return response.data;
    },

    // --- 4. Get Pharmacy-Created Orders List ---
    // params: { page: 1, limit: 20, status?: 'Placed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled', search?: '...' }
    getPharmacyCreatedOrdersList: async (params = {}) => {
        const response = await authApi.get('/provider/pharmacy/orders/pharmacy-created/list', {
            params,
        });
        return response.data;
    },

    // --- 5. Get Pharmacy-Created Single Order Details ---
    // orderId: MongoDB Document _id or custom order tracking code (e.g., 'DW-DIR-123456789')
    getPharmacyCreatedOrderDetails: async (orderId) => {
        const response = await authApi.get(`/provider/pharmacy/orders/pharmacy-created/details/${orderId}`);
        return response.data;
    },
    // Poll / Check Razorpay Dynamic UPI QR code payment status for a direct pharmacy order
    // orderId: Customer order code (e.g., 'DW-DIR-892104523') or MongoDB document _id
    checkPharmacyQRPaymentStatus: async (orderId) => {
        const response = await authApi.get(`/provider/pharmacy/orders/check-qr-payment/${orderId}`);
        return response.data;
    },





    // Step 3: Generate A4 Tax Invoice bill & save PDF on server
    // orderId: Order MongoDB _id or custom orderId (e.g. 'MED-95640F' / 'DW-DIR-829104')
    generatePharmacyOrderBill: async (orderId) => {
        const response = await authApi.post(`/provider/pharmacy/orders/generate-bill/${orderId}`);
        return response.data;
    },

    // Step 4: Fetch structured Tax Invoice JSON details (for in-app UI preview / print modal)
    // orderId: Order MongoDB _id or custom orderId
    getPharmacyOrderInvoiceDetails: async (orderId) => {
        const response = await authApi.get(`/provider/pharmacy/orders/invoice/${orderId}`);
        return response.data;
    },

    // Step 5: Download Tax Invoice PDF file (Pharmacy Panel stream)
    // Returns binary blob so frontend can trigger native browser download
    downloadPharmacyOrderInvoicePdf: async (orderId) => {
        const response = await authApi.get(`/provider/pharmacy/orders/invoice/download/${orderId}`, {
            responseType: 'blob',
        });
        return response.data;
    },






    getPharmacyDeliveryWorkbench: async (params = {}) => {
        const response = await authApi.get('/provider/pharmacy/orders/assign-delivery', {
            params,
        });
        return response.data;
    },

    getPharmacyUnassignedOrders: async (params = {}) => {
        const response = await authApi.get('/provider/pharmacy/orders/unassigned-orders', {
            params,
        });
        return response.data;
    },
    // Screen 2: Get driver fleet management stats & active driver tracking table
    getPharmacyDriverFleetTracking: async () => {
        const response = await authApi.get('/provider/pharmacy/orders/track-drivers');
        return response.data;
    },

    // Screen 3: Live Driver Tracker Modal (5-step timeline, order specs, recipient details & reassign lock)
    // driverId: Driver MongoDB _id
    getPharmacyDriverLiveTracking: async (driverId) => {
        const response = await authApi.get(`/provider/pharmacy/orders/track-driver/${driverId}`);
        return response.data;
    },









    // ==========================================
    // PHARMACY COMBO / BOGO OFFERS ENDPOINTS
    // ==========================================

    // 1. Create / Deploy a new Buy-X-Get-Y (BOGO) Combo Offer
    // payload: FormData containing campaignDisplayName, medicineId, buyQty, getFreeQty, startDate, expiryDate, projectedPromoMargin, and images[] (files)
    // Note: Accepts raw FormData or plain Object (auto-converts to FormData)
    createComboOffer: async (payload) => {
        let formData;
        if (payload instanceof FormData) {
            formData = payload;
        } else {
            formData = new FormData();
            Object.keys(payload).forEach((key) => {
                if (key === 'images' && Array.isArray(payload.images)) {
                    payload.images.forEach((file) => formData.append('images', file));
                } else if (payload[key] !== undefined && payload[key] !== null) {
                    formData.append(key, payload[key]);
                }
            });
        }

        const response = await authApi.post('/provider/pharmacy/combo-offers', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // 2. Get all combo / BOGO offers created by the logged-in pharmacy (sorted newest first)
    getMyComboOffers: async () => {
        const response = await authApi.get('/provider/pharmacy/combo-offers/my-offers');
        return response.data;
    },

    // 3. Toggle combo offer active/paused status
    // offerId: PharmacyComboOffer MongoDB _id
    toggleComboOfferStatus: async (offerId) => {
        const response = await authApi.patch(`/provider/pharmacy/combo-offers/${offerId}/toggle`);
        return response.data;
    },

    // 4. Update campaign details and optionally replace images
    // offerId: PharmacyComboOffer MongoDB _id
    // payload: FormData (if uploading new images) or JSON object { campaignDisplayName, buyQty, getFreeQty, startDate, expiryDate, isActive }
    updateComboOffer: async (offerId, payload) => {
        const isFormData = payload instanceof FormData;
        const response = await authApi.put(
            `/provider/pharmacy/combo-offers/${offerId}`,
            payload,
            {
                headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
            }
        );
        return response.data;
    },

    // 5. Permanently delete a combo offer
    // offerId: PharmacyComboOffer MongoDB _id
    deleteComboOffer: async (offerId) => {
        const response = await authApi.delete(`/provider/pharmacy/combo-offers/${offerId}`);
        return response.data;
    },

    // 6. Fetch store inventory batches with search (useful to pick target medicineId for combo offers)
    // params: { search?: 'Shelcal' }
    getMyInventoryBatches: async (params = {}) => {
        const response = await authApi.get('/provider/pharmacy/inventory/my-list', {
            params,
        });
        return response.data;
    },




}

export default PharmacyVendorAPI;