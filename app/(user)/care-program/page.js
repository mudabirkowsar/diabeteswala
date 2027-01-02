'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  ArrowLeft,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Crown,
  CalendarCheck,
  Stethoscope,
  Building2,
  FlaskConical,
  Pill,
  Activity,
  HeartPulse,
  Truck,
  Tag,
  FileText,
  Lock,
  Sparkles,
  Clock,
  Utensils,
  Filter,
  ChevronRight,
} from 'lucide-react';
import UserAPI from '../../services/UserAPI';

const TIER_THEMES = [
  { hex: '#f97848', textClass: 'text-[#f97848]', badgeBg: 'bg-[#f97848]/15 text-[#f97848]' },
  { hex: '#f63b78', textClass: 'text-[#f63b78]', badgeBg: 'bg-[#f63b78]/15 text-[#f63b78]' },
  { hex: '#0992d6', textClass: 'text-[#0992d6]', badgeBg: 'bg-[#0992d6]/15 text-[#0992d6]' },
  { hex: '#3d3f96', textClass: 'text-[#3d3f96]', badgeBg: 'bg-[#3d3f96]/15 text-[#3d3f96]' },
];

function CareProgramPage() {
  const router = useRouter();

  const [plans, setPlans] = useState([]);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error' | 'auth', message: string }

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [selectedDiseaseId, setSelectedDiseaseId] = useState('ALL');

  // Resolve backend image URLs safely
  const getImageSrc = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
      return imgPath;
    }
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
    return `${baseUrl}${imgPath}`;
  };

  // Load Razorpay Checkout script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Fetch logged-in user's active subscription status
  const fetchActiveStatus = useCallback(async () => {
    try {
      const res = await UserAPI.getUserActiveSubscriptionStatus();
      if (res?.success && res?.hasActivePlan && res?.data) {
        setActiveSubscription(res.data);
      } else {
        setActiveSubscription(null);
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        console.error('Error fetching active subscription status:', error);
      }
      setActiveSubscription(null);
    }
  }, []);

  // Fetch all active plans & active status
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const plansRes = await UserAPI.getUserSubscriptionPlans();
        if (plansRes?.success && Array.isArray(plansRes.data)) {
          setPlans(plansRes.data);
        }
        await fetchActiveStatus();
      } catch (error) {
        console.error('Error loading care programs:', error);
        setFeedback({
          type: 'error',
          message: error?.response?.data?.message || 'Failed to load care programs.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [fetchActiveStatus]);

  // Extract unique categories & diseases for filter controls
  const categories = useMemo(() => {
    const map = new Map();
    plans.forEach((p) => {
      if (p?.categoryId?._id && p?.categoryId?.name) {
        map.set(p.categoryId._id, p.categoryId);
      }
    });
    return Array.from(map.values());
  }, [plans]);

  const diseases = useMemo(() => {
    const map = new Map();
    plans.forEach((p) => {
      if (Array.isArray(p.diseaseIds)) {
        p.diseaseIds.forEach((d) => {
          if (d?._id && d?.name) {
            map.set(d._id, d);
          }
        });
      }
    });
    return Array.from(map.values());
  }, [plans]);

  // Filtered plans
  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesCategory =
        selectedCategoryId === 'ALL' || plan?.categoryId?._id === selectedCategoryId;

      const matchesDisease =
        selectedDiseaseId === 'ALL' ||
        (Array.isArray(plan?.diseaseIds) &&
          plan.diseaseIds.some((d) => d._id === selectedDiseaseId));

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        plan?.name?.toLowerCase().includes(q) ||
        plan?.description?.toLowerCase().includes(q) ||
        plan?.categoryId?.name?.toLowerCase().includes(q) ||
        (Array.isArray(plan?.features) &&
          plan.features.some((f) => f.toLowerCase().includes(q))) ||
        (Array.isArray(plan?.diseaseIds) &&
          plan.diseaseIds.some((d) => d.name?.toLowerCase().includes(q)));

      return matchesCategory && matchesDisease && matchesSearch;
    });
  }, [plans, selectedCategoryId, selectedDiseaseId, searchQuery]);

  // Purchase & Razorpay Verification Handler
  const handleSubscribe = async (plan) => {
    if (!plan?._id || processingPlanId) return;

    setFeedback(null);
    setProcessingPlanId(plan._id);

    try {
      const buyRes = await UserAPI.buyUserSubscription({ planId: plan._id });

      // Free plan (price <= 0)
      if (buyRes?.isFreePlan) {
        setFeedback({
          type: 'success',
          message: buyRes.message || 'Free subscription plan activated successfully!',
        });
        await fetchActiveStatus();
        setProcessingPlanId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Paid plan -> Razorpay Checkout
      if (!buyRes?.razorpayOrderId || !buyRes?.key_id) {
        throw new Error(buyRes?.message || 'Unable to initialize payment order.');
      }

      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error('Failed to load Razorpay payment gateway. Please try again.');
      }

      const options = {
        key: buyRes.key_id,
        amount: buyRes.amount,
        currency: 'INR',
        name: buyRes.planDetails?.category?.name || 'Care Program',
        description: buyRes.planDetails?.name || plan.name,
        order_id: buyRes.razorpayOrderId,
        theme: { color: '#3d3f96' },
        handler: async (rzpResponse) => {
          try {
            const verifyRes = await UserAPI.verifyUserSubscriptionPayment({
              subscriptionId: buyRes.subscriptionId,
              razorpayOrderId: rzpResponse.razorpay_order_id,
              razorpayPaymentId: rzpResponse.razorpay_payment_id,
              razorpaySignature: rzpResponse.razorpay_signature,
            });

            if (verifyRes?.success) {
              setFeedback({
                type: 'success',
                message: verifyRes.message || 'Subscription activated successfully!',
              });
              await fetchActiveStatus();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setFeedback({
                type: 'error',
                message: verifyRes?.message || 'Payment verification failed.',
              });
            }
          } catch (verifyErr) {
            setFeedback({
              type: 'error',
              message:
                verifyErr?.response?.data?.message ||
                'Payment verification failed. Please contact support.',
            });
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => setProcessingPlanId(null),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setFeedback({
          type: 'error',
          message: response?.error?.description || 'Payment failed. Please try again.',
        });
        setProcessingPlanId(null);
      });
      rzp.open();
    } catch (error) {
      const status = error?.response?.status;
      const errMsg = error?.response?.data?.message || error?.message || 'Something went wrong.';

      if (status === 401) {
        setFeedback({
          type: 'auth',
          message: 'Please log in to subscribe to a care program.',
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setFeedback({
          type: 'error',
          message: errMsg,
        });
      }
      setProcessingPlanId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getValidityProgress = (start, end) => {
    if (!start || !end) return { daysLeft: 0, percent: 100 };
    const now = Date.now();
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    const total = Math.max(e - s, 1);
    const remaining = Math.max(e - now, 0);
    const daysLeft = Math.ceil(remaining / (1000 * 60 * 60 * 24));
    const percent = Math.min(100, Math.max(5, Math.round((remaining / total) * 100)));
    return { daysLeft, percent };
  };

  // All 8 discount items helper
  const getDiscountItems = (discounts = {}) => [
    { key: 'doctorAppointment', label: 'Doctor Consult', value: discounts.doctorAppointment ?? 0, icon: Stethoscope },
    { key: 'clinicOpd', label: 'Clinic OPD', value: discounts.clinicOpd ?? 0, icon: Building2 },
    { key: 'labTest', label: 'Lab Tests', value: discounts.labTest ?? 0, icon: FlaskConical },
    { key: 'labDelivery', label: 'Lab Pickup', value: discounts.labDelivery ?? 0, icon: Truck },
    { key: 'pharmacy', label: 'Pharmacy', value: discounts.pharmacy ?? 0, icon: Pill },
    { key: 'food', label: 'Health Food', value: discounts.food ?? 0, icon: Utensils },
    { key: 'ambulance', label: 'Ambulance', value: discounts.ambulance ?? 0, icon: HeartPulse },
    { key: 'diabeticCoach', label: 'Diabetic Coach', value: discounts.diabeticCoach ?? 0, icon: Activity },
  ];

  const activePlanId = activeSubscription?.planId?._id || activeSubscription?.planId;
  const validityStats = activeSubscription
    ? getValidityProgress(activeSubscription.startDate, activeSubscription.endDate)
    : null;

  return (
    <main
      className="min-h-screen py-8 sm:py-12 lg:py-16"
      style={{
        background: 'linear-gradient(135deg, #fff5eb 0%, #fff0f5 50%, #f4f1ff 100%)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Top Back Navigation & Page Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#3d3f96] bg-white/80 backdrop-blur border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm transition-colors mb-5 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-900/10">
            <div>
              <div className="inline-flex items-center gap-2 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-2">
                <ShieldCheck size={16} className="text-red-500 fill-red-50" />
                Complete Care Program Directory
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                All Health <span className="text-[#3d3f96]">Care Programs</span>
              </h1>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
                Explore complete plan benefits—including free appointments, home collections, diabetic coaching, unlimited COD, and guaranteed percentage discounts.
              </p>
            </div>

            {!loading && (
              <div className="text-xs sm:text-sm font-bold text-slate-600 bg-white/90 border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm self-start lg:self-end">
                Showing <span className="text-[#3d3f96]">{filteredPlans.length}</span> of {plans.length} Plans
              </div>
            )}
          </div>
        </div>

        {/* Feedback Alert Banner */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm font-semibold shadow-sm ${feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
              }`}
          >
            <div className="flex items-center gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle size={18} className="shrink-0 text-red-500" />
              )}
              <span>{feedback.message}</span>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              {feedback.type === 'auth' && (
                <button
                  onClick={() => router.push('/login')}
                  className="bg-[#3d3f96] text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  Login Now
                </button>
              )}
              <button
                onClick={() => setFeedback(null)}
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
                aria-label="Close alert"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Active Membership Dashboard Card */}
        {activeSubscription && (
          <div className="mb-8 bg-[#0d1118] text-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-white/10 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                {getImageSrc(activeSubscription.planId?.planImage) && (
                  <img
                    src={getImageSrc(activeSubscription.planId.planImage)}
                    alt={activeSubscription.planId?.name || 'Active Plan'}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/15 shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                      <Crown size={12} className="text-amber-400" />
                      Active Subscription
                    </span>
                    {validityStats && (
                      <span className="text-xs font-semibold text-slate-300">
                        {validityStats.daysLeft} days remaining
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    {activeSubscription.planId?.name || 'Active Care Plan'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarCheck size={13} className="text-emerald-400" />
                      Activated: <strong className="text-white">{formatDate(activeSubscription.startDate)}</strong>
                    </span>
                    <span>
                      Expires: <strong className="text-white">{formatDate(activeSubscription.endDate)}</strong>
                    </span>
                  </div>
                  {validityStats && (
                    <div className="h-1.5 w-full max-w-sm bg-white/15 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full"
                        style={{ width: `${validityStats.percent}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Remaining Quotas */}
              {activeSubscription.remainingBenefits && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-[#f97848]">
                      {activeSubscription.remainingBenefits.freeDoctorAppointmentsCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Doctor Consults Left</span>
                  </div>
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-amber-300">
                      {activeSubscription.remainingBenefits.freeClinicOOPDVisitCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Clinic OPD Left</span>
                  </div>
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-[#f63b78]">
                      {activeSubscription.remainingBenefits.freeLabDeliveriesCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Lab Pickups Left</span>
                  </div>
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-[#0992d6]">
                      {activeSubscription.remainingBenefits.freePharmacyDeliveriesCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Med Deliveries Left</span>
                  </div>
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-emerald-400">
                      {activeSubscription.remainingBenefits.freeDiabetecCoachCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Coach Sessions Left</span>
                  </div>
                  <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-xl">
                    <span className="block text-sm font-extrabold text-rose-400">
                      {activeSubscription.remainingBenefits.freeAmbulanceTripsCount ?? 0}
                    </span>
                    <span className="text-[11px] text-slate-300">Ambulance Left</span>
                  </div>
                </div>
              )}
            </div>

            {/* Active Percentage Discounts */}
            {activeSubscription.discountPercentages && (
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                  <Tag size={12} className="text-amber-400" />
                  Your Active Discounts:
                </span>
                {getDiscountItems(activeSubscription.discountPercentages)
                  .filter((d) => d.value > 0)
                  .map((item) => (
                    <span
                      key={item.key}
                      className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-300 text-xs font-semibold"
                    >
                      {item.value}% Off {item.label}
                    </span>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Search & Filter Toolbar */}
        {!loading && plans.length > 0 && (
          <div className="mb-8 bg-white/90 backdrop-blur rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plans, features, or conditions (e.g. Diabetes)..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/30 focus:border-[#3d3f96]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Disease Filter Dropdown */}
              {diseases.length > 0 && (
                <div className="flex items-center gap-2">
                  <Filter size={15} className="text-slate-400 shrink-0" />
                  <select
                    value={selectedDiseaseId}
                    onChange={(e) => setSelectedDiseaseId(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3d3f96]/30 cursor-pointer"
                  >
                    <option value="ALL">All Conditions</option>
                    {diseases.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Category Filter Pills */}
            {categories.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                <button
                  onClick={() => setSelectedCategoryId('ALL')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${selectedCategoryId === 'ALL'
                      ? 'bg-[#0d1118] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategoryId(cat._id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${selectedCategoryId === cat._id
                        ? 'bg-[#0d1118] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Loading / Empty / Full-Detail Plan Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-600">
            <Loader2 className="animate-spin text-[#3d3f96]" size={40} />
            <p className="text-sm font-semibold">Loading full care program details...</p>
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="text-center py-20 bg-white/90 rounded-3xl border border-slate-200 shadow-sm px-4">
            <p className="text-slate-700 font-bold text-base">No matching care plans found.</p>
            <p className="text-slate-500 text-sm mt-1">
              Try clearing your search or selecting a different category/condition.
            </p>
            {(searchQuery || selectedCategoryId !== 'ALL' || selectedDiseaseId !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategoryId('ALL');
                  setSelectedDiseaseId('ALL');
                }}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#3d3f96] text-white text-xs font-bold cursor-pointer hover:bg-slate-900"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {filteredPlans.map((plan, idx) => {
              const theme = TIER_THEMES[idx % TIER_THEMES.length];
              const isCurrentActive = activePlanId === plan._id;
              const isProcessing = processingPlanId === plan._id;
              const price = Number(plan.price) || 0;
              const isFree = price <= 0;
              const perDay =
                !isFree && plan.validityInDays > 0
                  ? Math.max(1, Math.round(price / plan.validityInDays))
                  : null;
              const planImgSrc = getImageSrc(plan.planImage);
              const b = plan.benefits || {};
              const discountItems = getDiscountItems(plan.discountPercentages || {});

              const benefitQuotas = [
                {
                  label: 'Doctor Appointments',
                  count: b.freeDoctorAppointmentsCount ?? 0,
                  icon: Stethoscope,
                  color: 'text-[#3d3f96] bg-indigo-50 border-indigo-100',
                },
                {
                  label: 'Clinic OPD Visits',
                  count: b.freeClinicOOPDVisitCount ?? b.freeClinicOPDVisitCount ?? 0,
                  icon: Building2,
                  color: 'text-amber-600 bg-amber-50 border-amber-100',
                },
                {
                  label: 'Lab Home Collections',
                  count: b.freeLabDeliveriesCount ?? 0,
                  icon: FlaskConical,
                  color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
                },
                {
                  label: 'Pharmacy Deliveries',
                  count: b.freePharmacyDeliveriesCount ?? 0,
                  icon: Pill,
                  color: 'text-sky-600 bg-sky-50 border-sky-100',
                },
                {
                  label: 'Diabetic Coach',
                  count: b.freeDiabetecCoachCount ?? b.freeDiabeticCoachCount ?? 0,
                  icon: Activity,
                  color: 'text-teal-600 bg-teal-50 border-teal-100',
                },
                {
                  label: 'Ambulance Trips',
                  count: b.freeAmbulanceTripsCount ?? 0,
                  icon: HeartPulse,
                  color: 'text-rose-600 bg-rose-50 border-rose-100',
                },
              ];

              return (
                <article
                  key={plan._id}
                  className={`flex flex-col bg-white rounded-3xl overflow-hidden shadow-xl border transition-all duration-300 hover:-translate-y-1 ${isCurrentActive
                      ? 'border-emerald-500 ring-2 ring-emerald-500/25'
                      : 'border-slate-200/80 hover:shadow-2xl'
                    }`}
                >
                  {/* 1. Dark Hero Top Section with Plan Image, Title, Category & Price */}
                  <div className="bg-[#0d1118] text-white pt-6 px-6 pb-4 relative">
                    {/* Top Row: Image + Category + Active Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {planImgSrc ? (
                          <img
                            src={planImgSrc}
                            alt={plan.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-white/15 bg-white/5 shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                            <Sparkles size={22} className="text-amber-300" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            {plan.categoryId?.name || 'Care Program'}
                          </span>
                          <h2
                            className={`text-xl sm:text-2xl font-extrabold leading-snug ${theme.textClass}`}
                          >
                            {plan.name}
                          </h2>
                        </div>
                      </div>

                      {isCurrentActive && (
                        <span className="bg-emerald-400 text-slate-950 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase shrink-0">
                          Active
                        </span>
                      )}
                    </div>

                    {plan.categoryId?.description && (
                      <p className="text-[11px] text-slate-400 mt-2.5 line-clamp-2">
                        {plan.categoryId.description}
                      </p>
                    )}

                    {/* Price & Validity Row */}
                    <div className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className={`text-3xl sm:text-4xl font-black ${theme.textClass}`}>
                            {isFree ? 'FREE' : `₹${price.toLocaleString('en-IN')}`}
                          </span>
                          {perDay && (
                            <span className="text-xs text-slate-400 font-semibold">
                              (~₹{perDay}/day)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-200">
                        <Clock size={13} className="text-amber-300" />
                        <span>{plan.validityInDays} Days Validity</span>
                      </div>
                    </div>
                  </div>

                  {/* Wavy Divider into Detailed White Body */}
                  <div className="bg-[#0d1118]">
                    <svg
                      viewBox="0 0 300 20"
                      preserveAspectRatio="none"
                      className="w-full h-4 block -mb-px"
                    >
                      <path
                        d="M0,10 C15,20 30,0 45,10 C60,20 75,0 90,10 C105,20 120,0 135,10 C150,20 165,0 180,10 C195,20 210,0 225,10 C240,20 255,0 270,10 C285,20 295,5 300,10 L300,20 L0,20 Z"
                        fill="#ffffff"
                      />
                    </svg>
                  </div>

                  {/* 2. Complete Plan Details Body */}
                  <div className="flex-1 p-5 sm:p-6 space-y-5 bg-white">
                    {/* Description */}
                    {plan.description && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {plan.description}
                      </p>
                    )}

                    {/* Covered Diseases */}
                    {Array.isArray(plan.diseaseIds) && plan.diseaseIds.length > 0 && (
                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Conditions Covered
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {plan.diseaseIds.map((disease) => {
                            const dIcon = getImageSrc(disease.iconImage);
                            return (
                              <span
                                key={disease._id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold"
                              >
                                {dIcon ? (
                                  <img
                                    src={dIcon}
                                    alt={disease.name}
                                    className="w-4 h-4 rounded-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <HeartPulse size={12} />
                                )}
                                {disease.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* All 6 Free Benefit Quotas + Unlimited COD */}
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                        Complimentary Free Quotas
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {benefitQuotas.map((item) => {
                          const IconComp = item.icon;
                          const hasQuota = item.count > 0;
                          return (
                            <div
                              key={item.label}
                              className={`rounded-xl p-2.5 border flex items-center gap-2 ${hasQuota
                                  ? item.color
                                  : 'bg-slate-50 border-slate-100 text-slate-400 opacity-70'
                                }`}
                            >
                              <IconComp size={15} className="shrink-0" />
                              <div className="min-w-0">
                                <span className="block text-xs font-extrabold text-slate-900 leading-tight">
                                  {hasQuota ? `${item.count} Free` : 'Not Included'}
                                </span>
                                <span className="block text-[10px] text-slate-600 truncate">
                                  {item.label}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {b.unlimitedCodAccess && (
                        <div className="mt-2.5 flex items-center gap-2 bg-amber-50 border border-amber-200/80 text-amber-800 px-3 py-2 rounded-xl text-xs font-bold">
                          <Truck size={15} className="text-amber-600 shrink-0" />
                          <span>Unlimited Cash on Delivery (COD) Unlocked</span>
                        </div>
                      )}
                    </div>

                    {/* All 8 Guaranteed Percentage Discounts */}
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                        <Tag size={12} className="text-[#3d3f96]" />
                        Guaranteed Percentage Discounts
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {discountItems.map((d) => {
                          const DIcon = d.icon;
                          const hasDiscount = d.value > 0;
                          return (
                            <div
                              key={d.key}
                              className={`rounded-xl p-2 border text-center ${hasDiscount
                                  ? 'bg-indigo-50/60 border-indigo-100'
                                  : 'bg-slate-50 border-slate-100 opacity-60'
                                }`}
                            >
                              <div className="flex items-center justify-center gap-1 mb-0.5">
                                <DIcon
                                  size={11}
                                  className={hasDiscount ? 'text-[#3d3f96]' : 'text-slate-400'}
                                />
                                <span
                                  className={`text-xs font-black ${hasDiscount ? 'text-[#3d3f96]' : 'text-slate-400'
                                    }`}
                                >
                                  {hasDiscount ? `${d.value}% OFF` : '—'}
                                </span>
                              </div>
                              <span className="block text-[10px] font-semibold text-slate-600 truncate">
                                {d.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Plan Features List */}
                    {Array.isArray(plan.features) && plan.features.length > 0 && (
                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Key Features &amp; Highlights
                        </h3>
                        <ul className="space-y-1.5">
                          {plan.features.map((feat, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium"
                            >
                              <CheckCircle2
                                size={15}
                                className="text-emerald-600 shrink-0 mt-0.5"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Terms & Conditions */}
                    {plan.termsAndConditions && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-[11px] text-slate-600 flex items-start gap-2">
                        <FileText size={14} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-700">Terms: </strong>
                          {plan.termsAndConditions}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 3. Sticky Bottom CTA Footer */}
                  <div className="p-5 pt-0 bg-white space-y-2">
                    <button
                      type="button"
                      disabled={isCurrentActive || isProcessing || Boolean(activeSubscription)}
                      onClick={() => handleSubscribe(plan)}
                      style={{
                        backgroundColor: isCurrentActive
                          ? '#10b981'
                          : activeSubscription
                            ? '#e2e8f0'
                            : theme.hex,
                      }}
                      className={`w-full py-3.5 px-5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${isCurrentActive
                          ? 'text-white cursor-default shadow-md'
                          : activeSubscription
                            ? 'text-slate-500 cursor-not-allowed'
                            : 'text-white shadow-lg hover:opacity-95'
                        }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          <span>Processing Payment...</span>
                        </>
                      ) : isCurrentActive ? (
                        <>
                          <CheckCircle2 size={17} />
                          <span>Currently Active Plan</span>
                        </>
                      ) : activeSubscription ? (
                        <span>Another Plan Already Active</span>
                      ) : (
                        <>
                          <span>
                            {isFree
                              ? 'Activate Free Plan'
                              : `Subscribe Now • ₹${price.toLocaleString('en-IN')}`}
                          </span>
                          <ChevronRight size={17} />
                        </>
                      )}
                    </button>

                    {!isFree && !activeSubscription && (
                      <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400">
                        <Lock size={10} />
                        <span>Secured by Razorpay • Instant Activation</span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default CareProgramPage;