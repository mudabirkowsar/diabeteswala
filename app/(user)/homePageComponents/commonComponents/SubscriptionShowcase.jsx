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
} from 'lucide-react';
import UserAPI from '../../../services/UserAPI';

// Exact color themes inspired by your reference design (Coral, Hot Pink, Cerulean Blue, Emerald)
const TIER_THEMES = [
  {
    hex: '#f97848',
    hoverHex: '#e86636',
    textClass: 'text-[#f97848]',
    lineBg: 'bg-[#f97848]',
  },
  {
    hex: '#f63b78',
    hoverHex: '#e02864',
    textClass: 'text-[#f63b78]',
    lineBg: 'bg-[#f63b78]',
  },
  {
    hex: '#0992d6',
    hoverHex: '#047db9',
    textClass: 'text-[#0992d6]',
    lineBg: 'bg-[#0992d6]',
  },
  {
    hex: '#10b981',
    hoverHex: '#059669',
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

      // Free plan auto-activation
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

  // Build standardized 5-row checklist (Green Check for included, Red Cross for excluded)
  const buildCardChecklist = (plan) => {
    const b = plan?.benefits || {};
    return [
      {
        included: (b.freeDoctorAppointmentsCount ?? 0) > 0,
        label:
          (b.freeDoctorAppointmentsCount ?? 0) > 0
            ? `${b.freeDoctorAppointmentsCount} Free Doctor Consults`
            : 'Free Doctor Consults',
      },
      {
        included: (b.freeLabDeliveriesCount ?? 0) > 0,
        label:
          (b.freeLabDeliveriesCount ?? 0) > 0
            ? `${b.freeLabDeliveriesCount} Free Lab Collections`
            : 'Free Lab Collections',
      },
      {
        included: (b.freePharmacyDeliveriesCount ?? 0) > 0,
        label:
          (b.freePharmacyDeliveriesCount ?? 0) > 0
            ? `${b.freePharmacyDeliveriesCount} Free Med Deliveries`
            : 'Free Med Deliveries',
      },
      {
        included: (b.freeAmbulanceTripsCount ?? 0) > 0,
        label:
          (b.freeAmbulanceTripsCount ?? 0) > 0
            ? `${b.freeAmbulanceTripsCount} Free Ambulance Trip`
            : 'Free Ambulance Trip',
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
              Compare benefits side-by-side and unlock free doctor consults, home lab pickups, and priority deliveries.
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
          <div className="mb-8 bg-[#0e121a] text-white rounded-2xl p-4 sm:p-6 shadow-xl border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                Valid till <span className="text-white font-semibold">{formatDate(activeSubscription.endDate)}</span>
              </p>
            </div>

            {activeSubscription.remainingBenefits && (
              <div className="flex flex-wrap gap-2">
                <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                  <Stethoscope size={13} className="text-[#f97848]" />
                  {activeSubscription.remainingBenefits.freeDoctorAppointmentsCount ?? 0} Consults Left
                </span>
                <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                  <FlaskConical size={13} className="text-[#f63b78]" />
                  {activeSubscription.remainingBenefits.freeLabDeliveriesCount ?? 0} Lab Visits Left
                </span>
                <span className="bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                  <Pill size={13} className="text-[#0992d6]" />
                  {activeSubscription.remainingBenefits.freePharmacyDeliveriesCount ?? 0} Med Deliveries
                </span>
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
              const checklist = buildCardChecklist(plan);

              return (
                <div
                  key={plan._id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`flex flex-col justify-between bg-[#0d1118] text-white rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-[0_24px_55px_-12px_rgba(15,23,42,0.5)] shrink-0 w-full ${
                    isSpotlight
                      ? 'sm:w-[350px] md:w-[375px] lg:w-[405px] sm:min-h-[580px] lg:min-h-[620px] ring-1 ring-white/15'
                      : 'sm:w-[310px] md:w-[330px] lg:w-[355px] sm:min-h-[520px] lg:min-h-[555px]'
                  } ${isCurrentActive ? 'ring-2 ring-emerald-400' : ''}`}
                >
                  {/* Top Dark Content Section */}
                  <div
                    className={`flex-1 flex flex-col items-center text-center px-3 sm:px-8 ${
                      isSpotlight
                        ? 'pt-6 sm:pt-11 lg:pt-12 pb-4 sm:pb-6'
                        : 'pt-5 sm:pt-9 lg:pt-10 pb-3 sm:pb-5'
                    }`}
                  >
                    {/* Active Pill or Category Eyebrow */}
                    {isCurrentActive ? (
                      <span className="mb-2 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider">
                        Active Plan
                      </span>
                    ) : plan.categoryId?.name ? (
                      <span className="mb-1.5 text-[9px] sm:text-xs font-semibold uppercase tracking-widest text-slate-400">
                        {plan.categoryId.name}
                      </span>
                    ) : null}

                    {/* Colored Plan Title */}
                    <h3
                      className={`font-normal tracking-tight leading-snug line-clamp-2 ${theme.textClass} ${
                        isSpotlight
                          ? 'text-base sm:text-4xl lg:text-[38px]'
                          : 'text-sm sm:text-3xl lg:text-[32px]'
                      }`}
                    >
                      {plan.name}
                    </h3>

                    {/* Thin Colored Divider Line */}
                    <div
                      className={`w-12 sm:w-16 h-[2px] ${theme.lineBg} opacity-80 my-3 sm:my-4`}
                    />

                    {/* Big Bold Price */}
                    <div className="flex items-start justify-center gap-0.5 my-1 sm:my-2.5">
                      {!isFree && (
                        <span
                          className={`font-bold mt-1 sm:mt-2 ${theme.textClass} ${
                            isSpotlight
                              ? 'text-sm sm:text-2xl'
                              : 'text-xs sm:text-xl'
                          }`}
                        >
                          ₹
                        </span>
                      )}
                      <span
                        className={`font-extrabold tracking-tight leading-none ${theme.textClass} ${
                          isSpotlight
                            ? 'text-3xl sm:text-6xl lg:text-[64px]'
                            : 'text-2xl sm:text-5xl lg:text-[54px]'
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

                    {/* Green ✓ / Red ✕ Checklist */}
                    <ul className="w-full mt-5 sm:mt-8 space-y-2.5 sm:space-y-4 text-left">
                      {checklist.map((item, cIdx) => (
                        <li
                          key={cIdx}
                          className="flex items-center gap-2 sm:gap-3.5 text-[11px] sm:text-sm lg:text-[15px] font-medium"
                        >
                          {item.included ? (
                            <Check
                              size={15}
                              strokeWidth={3}
                              className="text-[#22c55e] shrink-0 sm:w-[18px] sm:h-[18px]"
                            />
                          ) : (
                            <X
                              size={15}
                              strokeWidth={3}
                              className="text-[#ef4444] shrink-0 sm:w-[18px] sm:h-[18px]"
                            />
                          )}
                          <span
                            className={`truncate ${
                              item.included ? 'text-slate-200' : 'text-slate-500'
                            }`}
                          >
                            {item.label}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Subtle Tap Hint */}
                    <span className="mt-4 sm:mt-6 text-[9px] sm:text-xs text-slate-500 hover:text-slate-300 transition-colors">
                      Tap for full features &amp; terms
                    </span>
                  </div>

                  {/* Wavy SVG Divider + Solid Colored Bottom CTA Button */}
                  <div className="mt-auto">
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

      {/* Full Plan Details & Terms Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dark Modal Header */}
            <div className="bg-[#0d1118] p-5 sm:p-6 text-white relative">
              <button
                onClick={() => setSelectedPlan(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>

              <div className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-2">
                <Sparkles size={11} className="text-amber-300" />
                {selectedPlan.categoryId?.name || 'Care Program'} • {selectedPlan.validityInDays} Days
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight pr-8">
                {selectedPlan.name}
              </h3>

              {selectedPlan.description && (
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  {selectedPlan.description}
                </p>
              )}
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