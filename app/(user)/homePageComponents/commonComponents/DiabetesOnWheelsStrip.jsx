"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldAlert,
  HeartPulse,
  Clock,
  Activity,
  Navigation,
  ArrowRight,
} from "lucide-react";

const WHEELS_THUMB =
  "https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=400&auto=format&fit=crop";

const FALLBACK_WHEELS_THUMB =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=400&auto=format&fit=crop";

const WHEELS_HIGHLIGHTS = [
  { label: "24x7 Rapid Dispatch", icon: Clock },
  { label: "Oxygen & ECG Ready", icon: HeartPulse },
  { label: "Mobile Sugar Care", icon: Activity },
];

function DiabetesOnWheelsStrip({ href = "/ambulance" }) {
  return (
    <section className="py-4 sm:py-5 bg-white select-none">
      {/* Exact width & padding alignment matching MedicineShowcase, DiabetesFoodStrip & SpecialCarePlansStrip */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
        <Link
          href={href}
          className="group relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-red-50/90 via-[#fff7f7] to-[#eef1ff] border border-red-200/80 hover:border-red-400/70 px-4 py-4 sm:px-7 sm:py-5 lg:py-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6 overflow-hidden"
        >
          {/* Subtle Decorative Glow */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Left: Ambulance / Mobile Care Thumbnail + Slanted Tag + Copy */}
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 relative z-10">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-white relative">
              <img
                src={WHEELS_THUMB}
                alt="Diabetes on Wheels 24x7 Ambulance and Mobile Care"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_WHEELS_THUMB;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Live 24x7 Pulse Dot */}
              <span className="absolute top-1.5 left-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border border-white" />
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 bg-red-500 text-white px-2.5 py-0.5 sm:py-1 rounded-md -skew-x-12 shadow-sm w-fit shrink-0">
                  <ShieldAlert size={11} className="skew-x-12 text-amber-200" />
                  <span className="skew-x-12 text-[10px] sm:text-[11px] font-black tracking-wide italic whitespace-nowrap">
                    Diabetes on Wheels
                  </span>
                </span>

                <span className="text-[11px] sm:text-xs font-extrabold text-[#3d3f96]">
                  24x7 Ambulance &amp; Mobile Clinic
                </span>
              </div>

              <h3 className="text-sm sm:text-base md:text-lg font-black text-slate-900 leading-snug truncate">
                Emergency Ambulances &amp; Mobile Diabetes Care at Your Doorstep
              </h3>

              <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-0.5 line-clamp-1">
                Rapid sugar crisis stabilization, oxygen-equipped transport &amp; mobile screening vans
              </p>
            </div>
          </div>

          {/* Right: Feature Pills + CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end xl:items-center justify-between lg:justify-end gap-2.5 sm:gap-3 shrink-0 relative z-10">
            <div className="flex flex-wrap items-center gap-1.5">
              {WHEELS_HIGHLIGHTS.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1 bg-white text-slate-700 border border-red-100 px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold whitespace-nowrap shadow-sm"
                  >
                    <ItemIcon
                      size={11}
                      className="text-red-500 shrink-0"
                    />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>

            <span className="inline-flex items-center justify-center gap-1.5 bg-red-500 group-hover:bg-[#3d3f96] text-white px-5 py-2.5 sm:py-3 rounded-xl text-xs font-black tracking-wide whitespace-nowrap transition-colors shadow-md shadow-red-900/15 shrink-0">
              <Navigation size={13} />
              <span>Book Ambulance</span>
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

export default DiabetesOnWheelsStrip;