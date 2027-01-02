'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  ArrowRight,
  Loader2,
  Check,
  X,
  AlertCircle,
  Crown,
  CalendarCheck,
  Stethoscope,
  FlaskConical,
  Pill,
  HeartPulse,
  FileText,
  Lock,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Building2,
  Activity,
  Truck,
  Tag,
} from 'lucide-react';
import UserAPI from '../../../services/UserAPI';

// Color themes inspired by your dark podium reference (Coral, Hot Pink, Cerulean Blue, Emerald)
const TIER_THEMES = [
  {
    hex: '#f97848',
    textClass: 'text-[#f97848]',
    lineBg: 'bg-[#f97848]',
  },
  {
    hex: '#f63b78',
    textClass: 'text-[#f63b78]',
    lineBg: 'bg-[#f63b78]',
  },
  {
    hex: '#0992d6',
    textClass: 'text-[#0992d6]',
    lineBg: 'bg-[#0992d6]',
  },
  {
    hex: '#10b981',
    textClass: 'text-[#10b981]',
    lineBg: 'bg-[#10b981]',
  },
];

function SubscriptionShowcase() {
  const router = useRouter();

  const [plans, setPlans] = useState([]);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error' | 'auth', message: string }

  // Safe image URL resolver for planImage / iconImage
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

  // Fetch active subscription status (if user is logged in)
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
        console.error('Error checking active subscription:', error);
      }
      setActiveSubscription(null);
    }
  }, []);

  // Fetch active plans + user subscription status on mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const plansRes = await UserAPI.getUserSubscriptionPlans();
        if (plansRes?.success && Array.isArray(plansRes.data)) {
          setPlans(plansRes.data);
        }
        await fetchActiveStatus();
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [fetchActiveStatus]);

  // Purchase handler (Free plan & Paid Razorpay plan)
  const handleSubscribe = async (plan) => {
    if (!plan?._id || processingPlanId) return;

    setFeedback(null);
    setProcessingPlanId(plan._id);

    try {
      const buyRes = await UserAPI.buyUserSubscription({ planId: plan._id });

      // Free plan auto-activation (price <= 0)
      if (buyRes?.isFreePlan) {
        setFeedback({
          type: 'success',
          message: buyRes.message || 'Free subscription plan activated successfully!',
        });
        await fetchActiveStatus();
        setSelectedPlan(null);
        setProcessingPlanId(null);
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
              setSelectedPlan(null);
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
      } else {
        setFeedback({
          type: 'error',
          message: errMsg,
        });
      }
      setProcessingPlanId(null);
    }
  };

  // Helper to get max discount percentage for quick badge on card
  const getMaxDiscount = (discounts = {}) => {
    const values = Object.values(discounts).filter((v) => typeof v === 'number' && v > 0);
    return values.length > 0 ? Math.max(...values) : 0;
  };

  // Build standardized checklist combining Free Counts + Discount Percentages
  const buildCardChecklist = (plan) => {
    const b = plan?.benefits || {};
    const d = plan?.discountPercentages || {};

    const docFree = b.freeDoctorAppointmentsCount ?? 0;
    const opdFree = b.freeClinicOOPDVisitCount ?? b.freeClinicOPDVisitCount ?? 0;
    const labFree = b.freeLabDeliveriesCount ?? 0;
    const pharmFree = b.freePharmacyDeliveriesCount ?? 0;
    const coachFree = b.freeDiabetecCoachCount ?? b.freeDiabeticCoachCount ?? 0;
    const ambFree = b.freeAmbulanceTripsCount ?? 0;

    const docDisc = d.doctorAppointment ?? 0;
    const opdDisc = d.clinicOpd ?? 0;
    const labDisc = Math.max(d.labTest ?? 0, d.labDelivery ?? 0);
    const pharmDisc = Math.max(d.pharmacy ?? 0, d.food ?? 0);
    const coachDisc = d.diabeticCoach ?? 0;
    const ambDisc = d.ambulance ?? 0;

    return [
      {
        included: docFree > 0 || docDisc > 0,
        label:
          docFree > 0 && docDisc > 0
            ? `${docFree} Free Doctor (${docDisc}% Off after)`
            : docFree > 0
            ? `${docFree} Free Doctor Consults`
            : docDisc > 0
            ? `${docDisc}% Off Doctor Consults`
            : 'Doctor Consult Benefits',
      },
      {
        included: opdFree > 0 || opdDisc > 0,
        label:
          opdFree > 0 && opdDisc > 0
            ? `${opdFree} Free Clinic OPD (${opdDisc}% Off)`
            : opdFree > 0
            ? `${opdFree} Free Clinic OPD Visits`
            : opdDisc > 0
            ? `${opdDisc}% Off Clinic OPD`
            : 'Clinic OPD Benefits',
      },
      {
        included: labFree > 0 || labDisc > 0,
        label:
          labFree > 0 && labDisc > 0
            ? `${labFree} Free Lab Visits (${labDisc}% Off)`
            : labFree > 0
            ? `${labFree} Free Lab Collections`
            : labDisc > 0
            ? `Up to ${labDisc}% Off Lab & Tests`
            : 'Lab & Test Benefits',
      },
      {
        included: pharmFree > 0 || pharmDisc > 0,
        label:
          pharmFree > 0 && pharmDisc > 0
            ? `${pharmFree} Free Meds (${pharmDisc}% Off)`
            : pharmFree > 0
            ? `${pharmFree} Free Pharmacy Deliveries`
            : pharmDisc > 0
            ? `${pharmDisc}% Off Pharmacy & Food`
            : 'Pharmacy & Food Benefits',
      },
      {
        included: coachFree > 0 || coachDisc > 0,
        label:
          coachFree > 0 && coachDisc > 0
            ? `${coachFree} Free Coach (${coachDisc}% Off)`
            : coachFree > 0
            ? `${coachFree} Free Diabetic Coach`
            : coachDisc > 0
            ? `${coachDisc}% Off Diabetic Coach`
            : 'Diabetic Coach Access',
      },
      {
        included: ambFree > 0 || ambDisc > 0,
        label:
          ambFree > 0 && ambDisc > 0
            ? `${ambFree} Free Ambulance (${ambDisc}% Off)`
            : ambFree > 0
            ? `${ambFree} Free Ambulance Trip`
            : ambDisc > 0
            ? `${ambDisc}% Off Ambulance`
            : 'Ambulance Support',
      },
      {
        included: Boolean(b.unlimitedCodAccess),
        label: 'Unlimited COD Unlocked',
      },
    ];
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const activePlanId = activeSubscription?.planId?._id || activeSubscription?.planId;

  // Prepare readable discount tags for Active Banner / Modal
  const getDiscountEntries = (discounts = {}) => {
    const labelMap = [
      { key: 'doctorAppointment', label: 'Doctor' },
      { key: 'clinicOpd', label: 'Clinic OPD' },
      { key: 'labTest', label: 'Lab Test' },
      { key: 'labDelivery', label: 'Lab Pickup' },
      { key: 'pharmacy', label: 'Pharmacy' },
      { key: 'food', label: 'Food' },
      { key: 'ambulance', label: 'Ambulance' },
      { key: 'diabeticCoach', label: 'Diabetic Coach' },
    ];
    return labelMap
      .filter((item) => (discounts?.[item.key] ?? 0) > 0)
      .map((item) => ({ ...item, value: discounts[item.key] }));
  };

  return (
    <section
      className="py-12 sm:py-16 lg:py-24 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(125deg, #fff5eb 0%, #fff0f5 52%, #f4f1ff 100%)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 pb-6 border-b border-slate-900/10 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#3d3f96] font-bold text-xs tracking-widest uppercase mb-2">
              <ShieldCheck size={16} className="text-red-500 fill-red-50" />
              Care Program Memberships
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Choose Your <span className="text-[#3d3f96]">Care Plan</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-normal mt-2 max-w-2xl">
              Enjoy free consultations, OPD visits &amp; home deliveries—plus guaranteed percentage discounts on every booking.
            </p>
          </div>

          <button
            onClick={() => router.push('/care-program')}
            className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#3d3f96] hover:text-white hover:bg-[#3d3f96] transition-all duration-300 group bg-white border border-slate-200 hover:border-[#3d3f96] shadow-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl whitespace-nowrap w-full sm:w-auto self-start md:self-end cursor-pointer active:scale-95"
          >
            <span>View All Programs</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Inline Feedback Alert */}
        {feedback && (
          <div
            className={`mb-6 p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm font-semibold shadow-sm ${
              feedback.type === 'success'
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
                aria-label="Close notification"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Active Subscription Status Banner */}
        {activeSubscription && (
          <div className="mb-8 bg-[#0d1118] text-white rounded-2xl p-4 sm:p-6 shadow-xl border border-white/10 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {getImageSrc(activeSubscription.planId?.planImage) && (
                  <img
                    src={getImageSrc(activeSubscription.planId.planImage)}
                    alt={activeSubscription.planId?.name || 'Active Plan'}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-white/15 shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-emerald-400">
                    <Crown size={14} className="text-amber-400" />
                    Active Care Plan
                  </div>
                  <h3 className="text-base sm:text-xl font-bold">
                    {activeSubscription.planId?.name || 'Active Subscription'}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <CalendarCheck size={13} className="text-emerald-400" />
                    Valid till{' '}
                    <span className="text-white font-semibold">
                      {formatDate(activeSubscription.endDate)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Remaining Free Quotas */}
              {activeSubscription.remainingBenefits && (
                <div className="flex flex-wrap gap-2">
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <Stethoscope size={13} className="text-[#f97848]" />
                    {activeSubscription.remainingBenefits.freeDoctorAppointmentsCount ?? 0} Consults
                  </span>
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <Building2 size={13} className="text-amber-300" />
                    {activeSubscription.remainingBenefits.freeClinicOOPDVisitCount ?? 0} OPD
                  </span>
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <FlaskConical size={13} className="text-[#f63b78]" />
                    {activeSubscription.remainingBenefits.freeLabDeliveriesCount ?? 0} Lab
                  </span>
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <Pill size={13} className="text-[#0992d6]" />
                    {activeSubscription.remainingBenefits.freePharmacyDeliveriesCount ?? 0} Meds
                  </span>
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <Activity size={13} className="text-emerald-400" />
                    {activeSubscription.remainingBenefits.freeDiabetecCoachCount ?? 0} Coach
                  </span>
                  <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <HeartPulse size={13} className="text-rose-400" />
                    {activeSubscription.remainingBenefits.freeAmbulanceTripsCount ?? 0} Ambulance
                  </span>
                </div>
              )}
            </div>

            {/* Active Percentage Discounts Strip */}
            {activeSubscription.discountPercentages &&
              getDiscountEntries(activeSubscription.discountPercentages).length > 0 && (
                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                    <Tag size={12} className="text-amber-400" />
                    Active Discounts:
                  </span>
                  {getDiscountEntries(activeSubscription.discountPercentages).map((item) => (
                    <span
                      key={item.key}
                      className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-300 text-[11px] font-semibold"
                    >
                      {item.value}% Off {item.label}
                    </span>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* Loading / Empty / Dark Podium Pricing Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-3 text-slate-600">
            <Loader2 className="animate-spin text-[#3d3f96]" size={38} />
            <p className="text-sm font-semibold">Loading care plans...</p>
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur rounded-2xl border border-slate-200 shadow-sm px-4">
            <p className="text-slate-600 font-medium text-sm sm:text-base">
              No care programs available right now.
            </p>
          </div>
        ) : (
          /* Mobile: 2-column grid. Tablet/Desktop: Larger centered podium (<=3 plans) or horizontal scroll (>3 plans) */
          <div
            className={`grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-7 lg:gap-9 py-4 sm:py-10 ${
              plans.length <= 3
                ? 'sm:justify-center'
                : 'sm:overflow-x-auto [&::-webkit-scrollbar]:hidden'
            }`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {plans.slice(0, 6).map((plan, idx) => {
              const theme = TIER_THEMES[idx % TIER_THEMES.length];
              const isSpotlight = idx === 1;
              const isCurrentActive = activePlanId === plan._id;
              const isProcessing = processingPlanId === plan._id;
              const price = Number(plan.price) || 0;
              const isFree = price <= 0;
              const maxDiscount = getMaxDiscount(plan.discountPercentages);
              const planImgSrc = getImageSrc(plan.planImage);
              const checklist = buildCardChecklist(plan);

              return (
                <div
                  key={plan._id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`group relative flex flex-col justify-between bg-[#0d1118] text-white rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-[0_24px_55px_-12px_rgba(15,23,42,0.5)] shrink-0 w-full ${
                    isSpotlight
                      ? 'sm:w-[350px] md:w-[375px] lg:w-[405px] sm:min-h-[610px] lg:min-h-[650px] ring-1 ring-white/15'
                      : 'sm:w-[310px] md:w-[330px] lg:w-[355px] sm:min-h-[550px] lg:min-h-[585px]'
                  } ${isCurrentActive ? 'ring-2 ring-emerald-400' : ''}`}
                >
                  {/* Top Dark Content Section with Plan Background Image */}
                  <div className="relative flex-1 flex flex-col items-center text-center overflow-hidden">
                    {/* Background Plan Image + Multi-Stop Gradient Scrim */}
                    {planImgSrc && (
                      <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        <img
                          src={planImgSrc}
                          alt={plan.name}
                          className="w-full h-full object-cover object-center opacity-50 group-hover:scale-105 group-hover:opacity-60 transition-all duration-700 ease-out"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(13,17,24,0.32) 0%, rgba(13,17,24,0.68) 34%, rgba(13,17,24,0.93) 64%, #0d1118 100%)',
                          }}
                        />
                      </div>
                    )}

                    {/* Foreground Content over Image */}
                    <div
                      className={`relative z-10 w-full flex-1 flex flex-col items-center px-3 sm:px-8 ${
                        isSpotlight
                          ? 'pt-6 sm:pt-10 lg:pt-11 pb-4 sm:pb-6'
                          : 'pt-5 sm:pt-8 lg:pt-9 pb-3 sm:pb-5'
                      }`}
                    >
                      {/* Category / Active Glass Badge */}
                      <div className="mb-2 min-h-[24px] flex items-center justify-center">
                        {isCurrentActive ? (
                          <span className="px-3 py-0.5 rounded-full bg-emerald-500/25 backdrop-blur-md text-emerald-300 border border-emerald-400/40 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider shadow-sm">
                            Active Plan
                          </span>
                        ) : plan.categoryId?.name ? (
                          <span className="px-3 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-200 truncate max-w-[160px] sm:max-w-[240px]">
                            {plan.categoryId.name}
                          </span>
                        ) : null}
                      </div>

                      {/* Colored Plan Title */}
                      <h3
                        className={`font-semibold tracking-tight leading-snug line-clamp-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${theme.textClass} ${
                          isSpotlight
                            ? 'text-base sm:text-3xl lg:text-[34px]'
                            : 'text-sm sm:text-2xl lg:text-[28px]'
                        }`}
                      >
                        {plan.name}
                      </h3>

                      {/* Thin Colored Divider Line */}
                      <div
                        className={`w-12 sm:w-16 h-[2px] ${theme.lineBg} opacity-90 my-2.5 sm:my-3.5 shadow-sm`}
                      />

                      {/* Big Bold Price */}
                      <div className="flex items-start justify-center gap-0.5 my-1 sm:my-2 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
                        {!isFree && (
                          <span
                            className={`font-bold mt-1 sm:mt-2 ${theme.textClass} ${
                              isSpotlight ? 'text-sm sm:text-2xl' : 'text-xs sm:text-xl'
                            }`}
                          >
                            ₹
                          </span>
                        )}
                        <span
                          className={`font-extrabold tracking-tight leading-none ${theme.textClass} ${
                            isSpotlight
                              ? 'text-3xl sm:text-6xl lg:text-[62px]'
                              : 'text-2xl sm:text-5xl lg:text-[52px]'
                          }`}
                        >
                          {isFree ? 'FREE' : price.toLocaleString('en-IN')}
                        </span>
                        <span
                          className={`font-bold self-end mb-0.5 sm:mb-1.5 ml-1 text-[10px] sm:text-sm ${theme.textClass}`}
                        >
                          /{plan.validityInDays}d
                        </span>
                      </div>

                      {/* Extra Percentage Discount Pill */}
                      {maxDiscount > 0 && (
                        <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[9px] sm:text-[11px] font-bold text-amber-300 shadow-sm">
                          <Tag size={10} />
                          Up to {maxDiscount}% Extra Off After Free Quota
                        </span>
                      )}

                      {/* Green ✓ / Red ✕ Checklist */}
                      <ul className="w-full mt-5 sm:mt-7 space-y-2 sm:space-y-3 text-left">
                        {checklist.map((item, cIdx) => (
                          <li
                            key={cIdx}
                            className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs lg:text-sm font-medium"
                          >
                            {item.included ? (
                              <Check
                                size={14}
                                strokeWidth={3}
                                className="text-[#22c55e] shrink-0 sm:w-[17px] sm:h-[17px]"
                              />
                            ) : (
                              <X
                                size={14}
                                strokeWidth={3}
                                className="text-[#ef4444] shrink-0 sm:w-[17px] sm:h-[17px]"
                              />
                            )}
                            <span
                              className={`truncate ${
                                item.included ? 'text-slate-100' : 'text-slate-500'
                              }`}
                            >
                              {item.label}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* Subtle Tap Hint */}
                      <span className="mt-4 sm:mt-5 text-[9px] sm:text-xs text-slate-400 group-hover:text-slate-200 transition-colors">
                        Tap for all discounts &amp; terms
                      </span>
                    </div>
                  </div>

                  {/* Wavy SVG Divider + Solid Colored Bottom CTA Button */}
                  <div className="mt-auto relative z-10 bg-[#0d1118]">
                    <svg
                      viewBox="0 0 300 24"
                      preserveAspectRatio="none"
                      className="w-full h-4 sm:h-6 lg:h-7 block -mb-px"
                    >
                      <path
                        d="M0,12 C15,24 30,0 45,12 C60,24 75,0 90,12 C105,24 120,0 135,12 C150,24 165,0 180,12 C195,24 210,0 225,12 C240,24 255,0 270,12 C285,24 295,6 300,12 L300,24 L0,24 Z"
                        fill={isCurrentActive ? '#10b981' : theme.hex}
                      />
                    </svg>

                    <button
                      type="button"
                      disabled={isCurrentActive || isProcessing || Boolean(activeSubscription)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSubscribe(plan);
                      }}
                      style={{
                        backgroundColor: isCurrentActive ? '#10b981' : theme.hex,
                      }}
                      className={`w-full py-3.5 sm:py-5 px-3 text-center text-xs sm:text-lg lg:text-xl font-bold tracking-wide text-white transition-opacity flex items-center justify-center gap-1.5 cursor-pointer ${
                        activeSubscription && !isCurrentActive
                          ? 'opacity-65 cursor-not-allowed'
                          : 'hover:opacity-95 active:opacity-90'
                      }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : isCurrentActive ? (
                        <span>Active Plan</span>
                      ) : activeSubscription ? (
                        <span className="text-[11px] sm:text-base">Plan Active</span>
                      ) : (
                        <span>{isFree ? 'Activate Free' : 'Buy Now'}</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full Plan Details, Discounts & Terms Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dark Modal Header with Background Plan Image */}
            <div className="bg-[#0d1118] p-5 sm:p-6 text-white relative overflow-hidden">
              {getImageSrc(selectedPlan.planImage) && (
                <div className="absolute inset-0 pointer-events-none">
                  <img
                    src={getImageSrc(selectedPlan.planImage)}
                    alt={selectedPlan.name}
                    className="w-full h-full object-cover opacity-35"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(13,17,24,0.45) 0%, rgba(13,17,24,0.92) 100%)',
                    }}
                  />
                </div>
              )}

              <div className="relative z-10">
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="absolute top-0 right-0 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={16} />
                </button>

                <div className="pr-10">
                  <div className="inline-flex items-center gap-1.5 bg-black/45 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-200 mb-2">
                    <Sparkles size={11} className="text-amber-300" />
                    {selectedPlan.categoryId?.name || 'Care Program'} • {selectedPlan.validityInDays} Days
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    {selectedPlan.name}
                  </h3>
                </div>

                {selectedPlan.description && (
                  <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
                    {selectedPlan.description}
                  </p>
                )}
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Covered Diseases */}
              {Array.isArray(selectedPlan.diseaseIds) && selectedPlan.diseaseIds.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Conditions Covered
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPlan.diseaseIds.map((d) => (
                      <span
                        key={d._id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold"
                      >
                        <HeartPulse size={12} />
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Free Quotas Grid (All 6 counts + Unlimited COD) */}
              {selectedPlan.benefits && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Complimentary Free Quotas
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-2.5 flex items-center gap-2">
                      <Stethoscope size={16} className="text-[#3d3f96] shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freeDoctorAppointmentsCount ?? 0} Free
                        </span>
                        <span className="text-[10px] text-slate-500">Doctor Consults</span>
                      </div>
                    </div>
                    <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 flex items-center gap-2">
                      <Building2 size={16} className="text-amber-600 shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freeClinicOOPDVisitCount ??
                            selectedPlan.benefits.freeClinicOPDVisitCount ??
                            0}{' '}
                          Free
                        </span>
                        <span className="text-[10px] text-slate-500">Clinic OPD</span>
                      </div>
                    </div>
                    <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 flex items-center gap-2">
                      <FlaskConical size={16} className="text-emerald-600 shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freeLabDeliveriesCount ?? 0} Free
                        </span>
                        <span className="text-[10px] text-slate-500">Lab Pickups</span>
                      </div>
                    </div>
                    <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-2.5 flex items-center gap-2">
                      <Pill size={16} className="text-sky-600 shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freePharmacyDeliveriesCount ?? 0} Free
                        </span>
                        <span className="text-[10px] text-slate-500">Med Deliveries</span>
                      </div>
                    </div>
                    <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-2.5 flex items-center gap-2">
                      <Activity size={16} className="text-teal-600 shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freeDiabetecCoachCount ??
                            selectedPlan.benefits.freeDiabeticCoachCount ??
                            0}{' '}
                          Free
                        </span>
                        <span className="text-[10px] text-slate-500">Diabetic Coach</span>
                      </div>
                    </div>
                    <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-2.5 flex items-center gap-2">
                      <HeartPulse size={16} className="text-rose-600 shrink-0" />
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900">
                          {selectedPlan.benefits.freeAmbulanceTripsCount ?? 0} Free
                        </span>
                        <span className="text-[10px] text-slate-500">Ambulance</span>
                      </div>
                    </div>
                  </div>

                  {selectedPlan.benefits.unlimitedCodAccess && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/70 px-3 py-1.5 rounded-xl w-full">
                      <Truck size={14} className="text-amber-600 shrink-0" />
                      <span>Unlimited Cash on Delivery (COD) Unlocked</span>
                    </div>
                  )}
                </div>
              )}

              {/* Guaranteed Percentage Discounts Grid */}
              {selectedPlan.discountPercentages &&
                getDiscountEntries(selectedPlan.discountPercentages).length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Guaranteed Percentage Discounts (Even After Free Quotas)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {getDiscountEntries(selectedPlan.discountPercentages).map((d) => (
                        <div
                          key={d.key}
                          className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center"
                        >
                          <span className="block text-sm font-black text-[#3d3f96]">
                            {d.value}% OFF
                          </span>
                          <span className="text-[10px] font-semibold text-slate-600">
                            {d.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Included Features */}
              {Array.isArray(selectedPlan.features) && selectedPlan.features.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Program Highlights
                  </h4>
                  <ul className="space-y-2">
                    {selectedPlan.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium"
                      >
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Terms & Conditions */}
              {selectedPlan.termsAndConditions && (
                <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl p-3 text-[11px] sm:text-xs text-slate-600 flex items-start gap-2">
                  <FileText size={14} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>{selectedPlan.termsAndConditions}</span>
                </div>
              )}
            </div>

            {/* Modal Checkout Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Total Payable
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-slate-900">
                      {Number(selectedPlan.price) <= 0
                        ? 'FREE'
                        : `₹${Number(selectedPlan.price).toLocaleString('en-IN')}`}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      / {selectedPlan.validityInDays} days
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    activePlanId === selectedPlan._id ||
                    processingPlanId === selectedPlan._id ||
                    Boolean(activeSubscription)
                  }
                  onClick={() => handleSubscribe(selectedPlan)}
                  className={`px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition-all cursor-pointer active:scale-95 ${
                    activePlanId === selectedPlan._id
                      ? 'bg-emerald-600 text-white cursor-default'
                      : activeSubscription
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-[#f63b78] hover:bg-[#0d1118] text-white shadow-lg'
                  }`}
                >
                  {processingPlanId === selectedPlan._id ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : activePlanId === selectedPlan._id ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Active Plan</span>
                    </>
                  ) : activeSubscription ? (
                    <span>Already Subscribed</span>
                  ) : (
                    <>
                      <span>{Number(selectedPlan.price) <= 0 ? 'Activate Free' : 'Buy Now'}</span>
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
              </div>

              {Number(selectedPlan.price) > 0 && (
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400">
                  <Lock size={10} />
                  <span>Secured by Razorpay • UPI, Cards &amp; NetBanking</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default SubscriptionShowcase;