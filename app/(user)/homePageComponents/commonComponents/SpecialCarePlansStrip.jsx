"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Stethoscope,
  FlaskConical,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const CARE_PLAN_THUMB =
  "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=400&auto=format&fit=crop";

const FALLBACK_CARE_THUMB =
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400&auto=format&fit=crop";

const CARE_PLAN_HIGHLIGHTS = [
  { label: "Doctor + Dietitian", icon: Stethoscope },
  { label: "HbA1c Labs Included", icon: FlaskConical },
  { label: "Priority Support", icon: CheckCircle2 },
];

function SpecialCarePlansStrip({ href = "/care-plans" }) {
  return (
    <section className="py-4 sm:py-5 bg-white select-none">
      {/* Exact width & padding alignment matching MedicineShowcase & DiabetesFoodStrip */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
        <Link
          href={href}
          className="group relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#eef1ff] via-[#f7f8ff] to-[#fff4f4] border border-indigo-200/80 hover:border-[#3d3f96]/50 px-4 py-4 sm:px-7 sm:py-5 lg:py-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6 overflow-hidden"
        >
          {/* Subtle Decorative Glow */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Left: Care Plan Thumbnail + Slanted Tag + Copy */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 relative z-10">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-white">
              <img
                src={CARE_PLAN_THUMB}
                alt="Special Diabetes Care Plans"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_CARE_THUMB;
                }}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-2.5 py-0.5 sm:py-1 rounded-md -skew-x-12 shadow-sm w-fit shrink-0">
                  <Sparkles size={11} className="skew-x-12 text-amber-300" />
                  <span className="skew-x-12 text-[10px] sm:text-[11px] font-black tracking-wide italic whitespace-nowrap">
                    Special Care Plans
                  </span>
                </span>

                <span className="text-[11px] sm:text-xs font-extrabold text-red-500">
                  Save up to 40% • 3M &amp; Annual Packs
                </span>
              </div>

              <h3 className="text-sm sm:text-base md:text-lg font-black text-slate-900 leading-snug truncate">
                All-in-One Sugar Control Plans with Specialist Visits &amp; Lab Panels
              </h3>

              <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-0.5 line-clamp-1">
                Scheduled Diabetologist follow-ups, dietitian meal guidance &amp; pharmacy savings
              </p>
            </div>
          </div>

          {/* Right: Feature Pills + CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end xl:items-center justify-between lg:justify-end gap-2.5 sm:gap-3 shrink-0 relative z-10">
            <div className="flex flex-wrap items-center gap-1.5">
              {CARE_PLAN_HIGHLIGHTS.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1 bg-white text-slate-700 border border-indigo-100 px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold whitespace-nowrap shadow-sm"
                  >
                    <ItemIcon
                      size={11}
                      className="text-[#3d3f96] shrink-0"
                    />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>

            <span className="inline-flex items-center justify-center gap-1.5 bg-[#3d3f96] group-hover:bg-red-500 text-white px-5 py-2.5 sm:py-3 rounded-xl text-xs font-black tracking-wide whitespace-nowrap transition-colors shadow-md shadow-indigo-900/15 shrink-0">
              <ShieldCheck size={14} />
              <span>View Plans</span>
              <ArrowRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}

export default SpecialCarePlansStrip;