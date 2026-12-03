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
        const token = localStorage.getItem('clinicToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

const ClinicAPI = {
    registerClinic: async (clinicData) => {
        const response = await publicApi.post('/api/auth/clinic/register', clinicData);
        return response.data;
    },
    uploadDocuments: async (formData) => {
        const response = await authApi.put('/api/auth/clinic/profile/update', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    loginClinic: async (credentials) => {
        const response = await publicApi.post('/api/auth/clinic/login', credentials);
        return response.data;
    },

    // ===================================================
    // --- CLINIC PROFILE & VERIFICATION APIS -----------
    // ===================================================
    getClinicProfile: async () => {
        const response = await authApi.get('/api/auth/clinic/profile');
        return response.data;
    },

    getClinicTopbarDetail: async () => {
        const response = await authApi.get('/api/auth/clinic/less-info');
        return response.data;
    },

    updateClinicProfile: async (formData) => {
        const response = await authApi.put('/api/auth/clinic/profile/update', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getClinicProfileUpdateStatus: async () => {
        const response = await authApi.get('/api/auth/clinic/profile/update-status');
        return response.data;
    },

    toggleClinicOnlineStatus: async (payload) => {
        const response = await authApi.patch('/api/auth/clinic/status/toggle', payload);
        return response.data;
    },

    // ===================================================
    // --- CLINIC AMBULANCE & DRIVER OPERATIONS APIS -----
    // ===================================================
    registerClinicAmbulance: async (formData) => {
        const response = await authApi.post('/api/clinic/ambulance/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getClinicAmbulancesList: async () => {
        const response = await authApi.get('/api/clinic/ambulance/my-ambulances');
        return response.data;
    },

    updateClinicAmbulance: async (id, formData) => {
        const response = await authApi.put(`/api/clinic/ambulance/update/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    toggleAmbulanceEmergencyStatus: async (id) => {
        const response = await authApi.patch(`/api/clinic/ambulance/toggle-status/${id}`);
        return response.data;
    },

    deleteClinicAmbulance: async (id) => {
        const response = await authApi.delete(`/api/clinic/ambulance/delete/${id}`);
        return response.data;
    },

    // ==========================================================
    // --- CLINIC TIMINGS, FACILITIES & 24/7 SHIFT APIS ---------
    // ==========================================================
    getClinicTimingsAndFacilities: async () => {
        const response = await authApi.get('/api/clinic/timings');
        return response.data;
    },

    createClinicTimingsAndFacilities: async (configData) => {
        const response = await authApi.post('/api/clinic/timings/create', configData);
        return response.data;
    },

    updateClinicTimingsAndFacilities: async (configData) => {
        const response = await authApi.put('/api/clinic/timings/update', configData);
        return response.data;
    },

    resetClinicTimingsAndFacilities: async () => {
        const response = await authApi.delete('/api/clinic/timings/delete');
        return response.data;
    },

    // ===================================================
    // --- CLINIC & VENDOR COUPON MANAGEMENT APIS -------
    // ===================================================

    // --- 1.1 Create Clinic Coupon ---
    createClinicCoupon: async (couponData) => {
        // couponData: { couponName, discountPercentage, maxDiscount, expiryDate, minOrderAmount, maxUsagePerUser, startDate }
        const response = await authApi.post('/provider/coupons/add', couponData);
        return response.data;
    },

    getClinicCouponsList: async () => {
        const response = await authApi.get('/provider/coupons/list');
        return response.data;
    },

    toggleClinicCouponStatus: async (id) => {
        const response = await authApi.patch(`/provider/coupons/toggle/${id}`);
        return response.data;
    },

    updateClinicCoupon: async (id, couponData) => {
        const response = await authApi.put(`/provider/coupons/update/${id}`, couponData);
        return response.data;
    },

    deleteClinicCoupon: async (id) => {
        const response = await authApi.delete(`/provider/coupons/delete/${id}`);
        return response.data;
    },

    // --- 1. Create Ambulance / Clinic Coupon ---
    createAmbulanceCoupon: async (data) => {
        // data: { couponName: "SAVE50", discountPercentage: 15, maxDiscount: 150, minOrderAmount: 300, maxUsagePerUser: 2, startDate: "2026-09-30", expiryDate: "2026-12-31", vendorType: "Ambulance" }
        const response = await authApi.post('/api/clinic/coupons/create', data);
        return response.data;
    },
    getAmbulanceFacilitiesList: async (params) => {
        // params (optional): { applicableFor: 'all', isActive: true, search: 'oxygen' }
        const response = await authApi.get('/admin/ambulance-facilities/list', { params });
        return response.data;
    },

    // --- 2. Get My Ambulance / Clinic Coupons (Panel Dashboard) ---
    getMyAmbulanceCoupons: async () => {
        const response = await authApi.get('/api/clinic/coupons/my-coupons');
        return response.data;
    },

    // --- 3. Update Ambulance / Clinic Coupon ---
    updateAmbulanceCoupon: async (id, data) => {
        // id: Coupon unique ObjectID (_id)
        // data: { discountPercentage: 20, maxDiscount: 200, minOrderAmount: 500 }
        const response = await authApi.put(`/api/clinic/coupons/update/${id}`, data);
        return response.data;
    },

    // --- 4. Toggle Ambulance / Clinic Coupon Active/Inactive Status ---
    toggleAmbulanceCouponStatus: async (id) => {
        // id: Coupon unique ObjectID (_id)
        const response = await authApi.patch(`/api/clinic/coupons/toggle-status/${id}`);
        return response.data;
    },

    // --- 5. Delete Ambulance / Clinic Coupon ---
    deleteAmbulanceCoupon: async (id) => {
        // id: Coupon unique ObjectID (_id)
        const response = await authApi.delete(`/api/clinic/coupons/delete/${id}`);
        return response.data;
    },

    // ===================================================
    // --- CLINIC DOCTOR MANAGEMENT & ONBOARDING APIS ----
    // ===================================================
    getClinicActiveSpecializations: async () => {
        const response = await publicApi.get('/admin/doctor-data/specializations');
        return response.data;
    },

    getClinicActiveQualifications: async () => {
        const response = await publicApi.get('/admin/doctor-data/qualifications');
        return response.data;
    },


    // ===================================================
    // --- CLINIC DOCTOR MANAGEMENT & ONBOARDING APIS ----
    // ===================================================

    // --- SECTION 1: Public Master Metadata (Dropdown APIs) ---

    // --- 1.1 Get Active Specializations (Dropdown Preload) ---
    getClinicActiveSpecializations: async () => {
        // Public API (No Token Required) - Populates Primary Specialization Select input
        const response = await publicApi.get('/admin/doctor-data/specializations');
        return response.data;
    },

    // --- 1.2 Get Active Qualifications (Dropdown Preload) ---
    getClinicActiveQualifications: async () => {
        // Public API (No Token Required) - Populates Educational Degrees Select input
        const response = await publicApi.get('/admin/doctor-data/qualifications');
        return response.data;
    },


    // --- SECTION 2: Clinic Doctor Management APIs ---

    // --- 2.1 Register New Clinic Doctor ---
    registerClinicDoctor: async (formData) => {
        // formData: Must be an instance of FormData to handle 3-Way Fees (clinicFee, onlineFee, homeFee), files, and JSON strings
        const response = await authApi.post('/api/clinic/doctors/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // --- 2.2 Get Clinic Doctor Directory ---
    getClinicDoctorsDirectory: async () => {
        // Fetches all doctors registered under the logged-in clinic's profile
        const response = await authApi.get('/api/clinic/doctors/my-doctors');
        return response.data;
    },

    // --- 2.3 Update Clinic Doctor Details & Documents ---
    updateClinicDoctor: async (id, formData) => {
        // id: Target Doctor unique ObjectID (_id)
        // formData: Must be an instance of FormData to handle optional file replacements and partial field updates
        const response = await authApi.put(`/api/clinic/doctors/update/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // --- 2.4 Toggle Doctor Duty Status ---
    toggleDoctorDutyStatus: async (id, statusPayload) => {
        // id: Target Doctor unique ObjectID (_id)
        // statusPayload: { dutyStatus: "On Duty" | "Off Duty" | "On Leave" | "Busy" }
        const response = await authApi.patch(`/api/clinic/doctors/${id}/duty-status`, statusPayload);
        return response.data;
    },

    // --- 2.5 Remove Doctor from Clinic (Unlink) ---
    removeDoctorFromClinic: async (id) => {
        // id: Target Doctor unique ObjectID (_id) to remove from the clinic directory
        const response = await authApi.delete(`/api/clinic/doctors/${id}`);
        return response.data;
    },


    // ===================================================
    // --- CLINIC WARD & BED MANAGEMENT APIS -------------
    // ===================================================

    createClinicWard: async (wardData) => {
        const response = await authApi.post('/api/clinic/wards/create', wardData);
        return response.data;
    },

    getClinicWardsList: async () => {
        const response = await authApi.get('/api/clinic/wards/list');
        return response.data;
    },

    getClinicWardBeds: async (wardId) => {
        const response = await authApi.get(`/api/clinic/wards/${wardId}/beds`);
        return response.data;
    },

    updateClinicWardBedsCapacity: async (bedsData) => {
        const response = await authApi.put('/api/clinic/wards/update-beds', bedsData);
        return response.data;
    },

    updateClinicWardInfo: async (wardId, wardData) => {
        const response = await authApi.put(`/api/clinic/wards/update/${wardId}`, wardData);
        return response.data;
    },

    updateClinicBedStatus: async (bedPayload) => {
        const response = await authApi.patch('/api/clinic/wards/bed/status', bedPayload);
        return response.data;
    },

    deleteClinicBed: async (bedId) => {
        const response = await authApi.delete(`/api/clinic/wards/bed/${bedId}`);
        return response.data;
    },

    deleteClinicWard: async (wardId) => {
        const response = await authApi.delete(`/api/clinic/wards/delete/${wardId}`);
        return response.data;
    },


    // ===================================================
    // --- CLINIC PORTAL - BOOKINGS & ADMISSIONS APIS ----
    // ===================================================

    getAllClinicBookings: async (params) => {
        const response = await authApi.get('/api/clinic/booking/all-bookings', { params });
        return response.data;
    },

    getClinicBookingDetails: async (bookingId) => {
        const response = await authApi.get(`/api/clinic/booking/booking/${bookingId}`);
        return response.data;
    },

    // ===================================================
    // --- CLINIC RECEPTION DESK BOOKING APIS -----------
    // ===================================================

    // --- 1. Create Appointment / IPD Bed Admission (By Clinic Desk) ---
    createClinicDeskBooking: async (bookingData) => {
        // bookingData: { userId, bookingType, consultationType, doctorId, wardId, bedId, stayDuration, startDate, endDate, appointmentDate, appointmentTime, symptoms, paymentMethod: 'COD', totalAmount, patient, address }
        const response = await authApi.post('/api/clinic/booking/create', bookingData);
        return response.data;
    },
    getClinicDoctorsAndBeds: async (clinicId) => {
        const response = await publicApi.get(`/api/user/clinics/${clinicId}/doctors-and-beds`);
        return response.data;
    },

    getClinicAllData: async () => {
        const response = await authApi.get(`api/clinic/booking/resources`);
        return response.data;
    },

    // 1. Add Clinic Pharmacy
    addPharmacy: async (formData) => {
        const response = await authApi.post('/api/clinic/pharmacy/add', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // 2. Get Clinic's Pharmacies List
    getMyPharmacies: async () => {
        const response = await authApi.get('/api/clinic/pharmacy/my-pharmacies');
        return response.data;
    },

    // 3. Get Pharmacy Full Details
    getPharmacyDetails: async (id) => {
        const response = await authApi.get(`/api/clinic/pharmacy/details/${id}`);
        return response.data;
    },

    // 4. Update Pharmacy Details
    updatePharmacy: async (id, formData) => {
        const response = await authApi.put(`/api/clinic/pharmacy/update/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    // 5. Toggle Status (Active / Inactive)
    togglePharmacyStatus: async (id) => {
        const response = await authApi.patch(`/api/clinic/pharmacy/toggle-status/${id}`);
        return response.data;
    },

    // 6. Delete Pharmacy
    deletePharmacy: async (id) => {
        const response = await authApi.delete(`/api/clinic/pharmacy/delete/${id}`);
        return response.data;
    },

    //Add Lab 
    addClinicLab: async (formData) => {
        const response = await authApi.post('/api/clinic/lab/add', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getMyClinicLabs: async () => {
        const response = await authApi.get('/api/clinic/lab/my-labs');
        return response.data;
    },

    getClinicLabDetails: async (id) => {
        const response = await authApi.get(`/api/clinic/lab/details/${id}`);
        return response.data;
    },

    updateClinicLab: async (id, formData) => {
        const response = await authApi.put(`/api/clinic/lab/update/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    toggleClinicLabStatus: async (id) => {
        const response = await authApi.patch(`/api/clinic/lab/toggle-status/${id}`);
        return response.data;
    },

    deleteClinicLab: async (id) => {
        const response = await authApi.delete(`/api/clinic/lab/delete/${id}`);
        return response.data;
    },

    // --- 1. Get Clinic Lab Timings & Slots ---
    getClinicLabTimingsAndSlots: async () => {
        const response = await authApi.get('/api/clinic/timings/lab');
        return response.data;
    },

    // --- 2. Update Clinic Lab Timings & Slots ---
    updateClinicLabTimingsAndSlots: async (data) => {
        // data: { is24x7: false, openingTime: "08:00 AM", closeTime: "08:00 PM", holiday: "Sunday", startTime: "08:00", endTime: "20:00", slotDuration: 30, maxClientsPerSlot: 2, morningSlots: true, afternoonSlots: true, eveningSlots: false, offDays: ["Sunday"], blockedDates: ["2026-10-02"], premiumSlots: [{ time: "08:00", extraFee: 100 }] }
        const response = await authApi.put('/api/clinic/timings/lab', data);
        return response.data;
    },

    // --- 3. Block / Hide Clinic Lab Slot ---
    blockClinicLabSlot: async (data) => {
        // data: { time: "10:30" }
        const response = await authApi.post('/api/clinic/timings/lab/block-slot', data);
        return response.data;
    },

    // --- 4. Unblock / Show Clinic Lab Slot ---
    unblockClinicLabSlot: async (data) => {
        // data: { time: "10:30" }
        const response = await authApi.post('/api/clinic/timings/lab/unblock-slot', data);
        return response.data;
    },

    // --- 1. Get Clinic Ambulance Time Slots ---
    getClinicAmbulanceSlots: async (params) => {
        // params (optional): { ambulanceId: '6a9e4316063d78a2c13991c2', date: '2026-09-30' }
        const response = await authApi.get('/api/clinic/ambulance-slots', { params });
        return response.data;
    },

    // --- 2. Set / Update Clinic Ambulance Slots ---
    updateClinicAmbulanceSlots: async (data) => {
        // data: { ambulanceId: "6a9e4316063d78a2c13991c2", startTime: "08:00", endTime: "20:00", slotDuration: 120, availableForEmergency: true, offDays: ["Sunday"], blockedDates: ["2026-10-02"], premiumSlots: [{ time: "08:00", extraFee: 100 }] }
        const response = await authApi.put('/api/clinic/ambulance-slots/update', data);
        return response.data;
    },

    // --- 3. Block / Hide Clinic Ambulance Slot ---
    blockClinicAmbulanceSlot: async (data) => {
        // data: { ambulanceId: "6a9e4316063d78a2c13991c2", time: "10:00" }
        const response = await authApi.post('/api/clinic/ambulance-slots/block-slot', data);
        return response.data;
    },

    // --- 4. Unblock / Show Clinic Ambulance Slot ---
    unblockClinicAmbulanceSlot: async (data) => {
        // data: { ambulanceId: "6a9e4316063d78a2c13991c2", time: "10:00" }
        const response = await authApi.post('/api/clinic/ambulance-slots/unblock-slot', data);
        return response.data;
    },



    // 1. Get available (free & approved) clinic doctors (prioritizes pre-selected doctor at index 0)
    // params: { appointmentId: '...', selectedDoctorId: '...', speciality: 'Cardiologist', search: 'Mudabir' }
    getAvailableClinicDoctors: async (params = {}) => {
        const response = await authApi.get('/api/clinic/doctors/available', {
            params,
        });
        return response.data;
    },

    // 2. Assign a clinic appointment to a free clinic doctor (or confirm pre-selected doctor)
    // payload: { appointmentId, doctorId, appointmentDate?: 'YYYY-MM-DD', appointmentTime?: '11:00 AM', notes?: '...' }
    assignAppointmentToDoctor: async (payload) => {
        const response = await authApi.put('/api/clinic/doctors/assign-appointment', payload);
        return response.data;
    },

    // 3. Reassign an existing appointment to a different free clinic doctor
    // payload: { appointmentId, newDoctorId, reason?: '...', appointmentDate?: '...', appointmentTime?: '...' }
    reassignAppointmentToDoctor: async (payload) => {
        const response = await authApi.put('/api/clinic/doctors/reassign-appointment', payload);
        return response.data;
    },



    // 1. Clinic: Get doctor's OPD configuration, cabin number, weekly roster & live time slots
    // date: Optional 'YYYY-MM-DD' string (defaults to today on the backend)
    getClinicDoctorOpdSettings: async (doctorId, date) => {
        const response = await authApi.get(`/api/clinic/doctors/opd-settings/${doctorId}`, {
            params: date ? { date } : undefined,
        });
        return response.data;
    },

    // 2. Clinic: Configure & sync doctor's OPD status, cabin room, consultation fees, slot duration & weekly shifts
    // opdData: { isOpdEnabled, cabinNumber, opdFee, slotDuration, startTime, endTime, availableDays, offDays, premiumSlots, unavailableSlots }
    configureClinicDoctorOpdSettings: async (doctorId, opdData) => {
        const response = await authApi.put(`/api/clinic/doctors/configure-opd/${doctorId}`, opdData);
        return response.data;
    },

    // 3. Clinic: General toggle to block or unblock a doctor's time slot (date-specific or recurring daily)
    // payload: { timeSlot: '11:30 AM', action: 'block' | 'unblock', date?: 'YYYY-MM-DD', reason?: 'Doctor in Ward Round' }
    toggleClinicDoctorOpdSlot: async (doctorId, payload) => {
        const response = await authApi.post(`/api/clinic/doctors/opd-slots/toggle-block/${doctorId}`, payload);
        return response.data;
    },

    // 4. Clinic: Convenience helper to block a slot (omit date for recurring daily block)
    blockClinicDoctorOpdSlot: async (doctorId, { timeSlot, date, reason }) => {
        const response = await authApi.post(`/api/clinic/doctors/opd-slots/toggle-block/${doctorId}`, {
            timeSlot,
            action: 'block',
            date,
            reason,
        });
        return response.data;
    },

    // 5. Clinic: Convenience helper to unblock a slot (omit date for recurring daily unblock)
    unblockClinicDoctorOpdSlot: async (doctorId, { timeSlot, date }) => {
        const response = await authApi.post(`/api/clinic/doctors/opd-slots/toggle-block/${doctorId}`, {
            timeSlot,
            action: 'unblock',
            date,
        });
        return response.data;
    },

    // 1. Clinic: Get doctor leave requests (all clinic doctors or a specific doctor)
    // params: { doctorId?: '...', status?: 'Pending' | 'Approved' | 'Rejected' }
    getClinicDoctorLeaveRequests: async (params = {}) => {
        const { doctorId, status } = params;
        const url = doctorId
            ? `/api/clinic/doctors/leaves/${doctorId}`
            : '/api/clinic/doctors/leaves';

        const response = await authApi.get(url, {
            params: status ? { status } : undefined,
        });
        return response.data;
    },

    // 2. Clinic: General responder to Approve or Reject a doctor's leave request
    // payload: { doctorId, leaveId, action: 'Approve' | 'Reject', rejectionReason?: '...' }
    respondToClinicDoctorLeave: async (payload) => {
        const response = await authApi.patch('/api/clinic/doctors/leaves/respond', payload);
        return response.data;
    },

    // 3. Clinic: Convenience helper to Approve a doctor's leave (auto-blocks booking dates)
    approveClinicDoctorLeave: async (doctorId, leaveId) => {
        const response = await authApi.patch('/api/clinic/doctors/leaves/respond', {
            doctorId,
            leaveId,
            action: 'Approve',
        });
        return response.data;
    },

    // 4. Clinic: Convenience helper to Reject a doctor's leave (rejectionReason is mandatory)
    rejectClinicDoctorLeave: async (doctorId, leaveId, rejectionReason) => {
        const response = await authApi.patch('/api/clinic/doctors/leaves/respond', {
            doctorId,
            leaveId,
            action: 'Reject',
            rejectionReason,
        });
        return response.data;
    },


    // Step 2A: Get doctor-referred cases queue for Clinic Reception
    // params: { status: 'Pending-Clinic-Booking' | 'Booked-And-Paid' | 'Completed' | 'Cancelled', search: '...', page: 1, limit: 20 }
    getClinicReferredCasesList: async (params = {}) => {
        const response = await authApi.get('/api/clinic/booking/referred-cases', {
            params,
        });
        return response.data;
    },

    // Step 2B: Get full details of a referred case (includes first doctor's vitals, diagnosis & prescriptions)
    // referralId: MongoDB _id or referralCode (e.g., 'CLN-REF-482190')
    getClinicReferredCaseDetails: async (referralId) => {
        const response = await authApi.get(`/api/clinic/booking/referred-cases/${referralId}`);
        return response.data;
    },

    // Step 2C: Check target referred doctor's available referred and regular time slots
    // doctorId: MongoDB _id of the target specialist doctor
    // date: Optional 'YYYY-MM-DD' string (defaults to today on the backend)
    getReferredDoctorAvailableSlots: async (doctorId, date) => {
        const response = await authApi.get(`/api/clinic/doctors/referred-slots/${doctorId}`, {
            params: date ? { date } : undefined,
        });
        return response.data;
    },

    // Step 2D: Collect fee payment at reception, book the chosen slot & confirm the referred OPD appointment
    // referralId: MongoDB _id or referralCode (e.g., 'CLN-REF-482190')
    // bookingData: { appointmentDate: 'YYYY-MM-DD', appointmentTime: '12:00 PM', paymentMethod?: 'Cash' | 'UPI' | 'Card', amount?: 800, transactionReference?: '...', notes?: '...' }
    confirmAndPayReferredCase: async (referralId, bookingData) => {
        const response = await authApi.post(
            `/api/clinic/booking/referred-cases/${referralId}/confirm-and-pay`,
            bookingData
        );
        return response.data;
    },



    // 1. Get live queue of active doctor-initiated bed admission holds with remaining countdown timers
    getPendingBedAdmissionHolds: async () => {
        const response = await authApi.get('/api/clinic/booking/admissions/pending-holds');
        return response.data;
    },

    // 2. Switch patient's held bed to another available bed before payment (recalculates deposit)
    // id: admissionAppointmentId or admissionBookingId (e.g., 'CLN-ADM-819203')
    // newBedIdOrPayload: MongoDB _id of the new bed (e.g. '6a993a4a79347346c5fdc9c6') or { newBedId: '...' }
    switchAdmissionHeldBed: async (id, newBedIdOrPayload) => {
        const payload = typeof newBedIdOrPayload === 'string'
            ? { newBedId: newBedIdOrPayload }
            : newBedIdOrPayload;
        const response = await authApi.patch(
            `/api/clinic/booking/admission/switch-bed/${id}`,
            payload
        );
        return response.data;
    },

    // 3. Collect admission deposit payment at reception counter, clear hold & officially allot bed (Occupied)
    // id: admissionAppointmentId or admissionBookingId (e.g., 'CLN-ADM-819203')
    // paymentData: { paymentMode?: 'Cash' | 'UPI' | 'Card', transactionReference?: 'UPI-4455667788', remarks?: '...' }
    collectAdmissionDepositAndAllotBed: async (id, paymentData = {}) => {
        const response = await authApi.patch(
            `/api/clinic/booking/admission/collect-payment/${id}`,
            paymentData
        );
        return response.data;
    },






    // Step 1: Get all IPD cases ready for final payment settlement & discharge (Discharge-Pending queue)
    getPendingIpdSettlements: async () => {
        const response = await authApi.get('/api/clinic/booking/ipd/pending-settlements');
        return response.data;
    },

    // Step 2: Collect final payment (or record refund), mark IPD appointment 'Completed' & release bed back to 'Available'
    // id: IPD Appointment MongoDB _id or custom bookingId (e.g., 'CLN-ADM-398989')
    // settlementData: { paymentMethod?: 'Cash' | 'UPI' | 'Card', collectedAmount?: 0, transactionReference?: 'SETTLE-IPD-9901', notes?: '...' }
    settleAndDischargeIpdCase: async (id, settlementData = {}) => {
        const response = await authApi.patch(
            `/api/clinic/booking/ipd/settle-and-discharge/${id}`,
            settlementData
        );
        return response.data;
    },




}

export default ClinicAPI;