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

/* One 12s loop: arrive, patient 1 boards, drive, patient 2 boards, leave. */
const ROAD_CSS = `
  .dow-amb { left: -190px; animation: dow-drive 12s cubic-bezier(.45,0,.35,1) infinite; }
  .dow-wheel { transform-box: fill-box; transform-origin: center; animation: dow-spin 12s cubic-bezier(.45,0,.35,1) infinite; }
  .dow-body { animation: dow-bounce .45s ease-in-out infinite alternate; }
  .dow-p1 { left: 30%; animation: dow-board1 12s ease-in-out infinite; }
  .dow-p2 { left: 70%; animation: dow-board2 12s ease-in-out infinite; }
  .dow-wave { transform-origin: 13px 24px; animation: dow-wave .7s ease-in-out infinite alternate; }
  .dow-red { animation: dow-flash .6s steps(1) infinite; }
  .dow-blue { animation: dow-flash .6s steps(1) -.3s infinite; }

  @keyframes dow-drive {
    0% { left: -190px; }
    22%, 36% { left: calc(30% - 76px); }
    56%, 70% { left: calc(70% - 76px); }
    92%, 100% { left: calc(100% + 20px); }
  }
  @keyframes dow-spin {
    0% { transform: rotate(0); }
    22%, 36% { transform: rotate(900deg); }
    56%, 70% { transform: rotate(1800deg); }
    92%, 100% { transform: rotate(2700deg); }
  }
  @keyframes dow-board1 {
    0%, 23% { opacity: 1; transform: translateY(0) scale(1); }
    30% { opacity: 1; transform: translateY(10px) scale(.92); }
    34%, 94% { opacity: 0; transform: translateY(14px) scale(.85); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes dow-board2 {
    0%, 57% { opacity: 1; transform: translateY(0) scale(1); }
    64% { opacity: 1; transform: translateY(10px) scale(.92); }
    68%, 94% { opacity: 0; transform: translateY(14px) scale(.85); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes dow-bounce { to { transform: translateY(1px); } }
  @keyframes dow-wave { to { transform: rotate(18deg); } }
  @keyframes dow-flash { 50% { opacity: .2; } }

  @media (prefers-reduced-motion: reduce) {
    .dow-amb, .dow-wheel, .dow-body, .dow-p1, .dow-p2, .dow-wave, .dow-red, .dow-blue { animation: none; }
    .dow-amb { left: calc(50% - 85px); }
  }
`;

function Patient({ className, shirt, pants, hair, cane }) {
  return (
    <div className={`absolute bottom-10 -ml-4 z-10 ${className}`}>
      <svg width="36" height="68" viewBox="0 0 36 68">
        <ellipse cx="18" cy="65" rx="13" ry="2.5" fill="#000" opacity=".18" />
        <path d="M14 42 L13 62 M22 42 L23 62" stroke={pants} strokeWidth="6" strokeLinecap="round" />
        <path d="M10 64 H15 M22 64 H27" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
        <path d="M11 24 Q18 19 25 24 L26 44 H10 Z" fill={shirt} />
        <rect x="16" y="17" width="5" height="6" fill="#d99a73" />
        <circle cx="18" cy="12" r="7.5" fill="#e8ab82" />
        <path d="M10.5 12 Q9 2 19 3.500 Q27 4 25.5 13 Q23 7 18 8 Q13 8 10.5 12 Z" fill={hair} />
        <circle cx="15.5" cy="12.5" r=".9" fill="#1f2937" />
        <circle cx="21" cy="12.5" r=".9" fill="#1f2937" />
        <path d="M16 16 Q18 17 20 16" stroke="#8a4b32" fill="none" />
        <path className="dow-wave" d="M13 25 L5 22 L4 11" stroke={shirt} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M24 26 L29 40" stroke={shirt} strokeWidth="4.5" strokeLinecap="round" />
        {cane && <path d="M29 40 L32 64" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </div>
  );
}

function Ambulance() {
  return (
    <div className="dow-amb absolute bottom-1 z-20">
      <svg width="170" height="92" viewBox="0 0 170 92">
        <defs>
          <linearGradient id="dowPaint" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#d5dde8" />
          </linearGradient>
          <linearGradient id="dowGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#bfe3ff" />
            <stop offset="1" stopColor="#1e3a5f" />
          </linearGradient>
        </defs>
        <ellipse cx="85" cy="86" rx="82" ry="4" fill="#000" opacity=".3" />
        <g className="dow-body">
          <rect className="dow-red" x="112" y="5" width="12" height="8" rx="3" fill="#ef4444" />
          <rect className="dow-blue" x="125" y="5" width="12" height="8" rx="3" fill="#2563eb" />
          <rect x="4" y="8" width="104" height="66" rx="7" fill="url(#dowPaint)" stroke="#94a3b8" />
          <path d="M108 13 H135 Q142 14 147 22 L158 40 Q167 43 167 51 V74 H108 Z" fill="url(#dowPaint)" stroke="#94a3b8" />
          <path d="M115 19 H134 Q138 20 142 25 L151 40 H115 Z" fill="url(#dowGlass)" />
          <circle cx="129" cy="31" r="4.500" fill="#334155" />
          <path d="M122 40 Q129 32 136 40 Z" fill="#334155" />
          <path d="M113 17 V72 M48 13 V72 M80 13 V72" stroke="#94a3b8" fill="none" />
          <rect x="54" y="18" width="20" height="14" rx="3" fill="url(#dowGlass)" />
          <rect x="117" y="46" width="8" height="2.500" rx="1" fill="#64748b" />
          <rect x="4" y="50" width="163" height="9" fill="#dc2626" />
          <path d="M4 59 H167 V63 H4 Z" fill="#facc15" />
          <path d="M22 19 h9 v7 h7 v9 h-7 v7 h-9 v-7 h-7 v-9 h7 z" fill="#dc2626" />
          <text x="56" y="46" fontSize="9" fontWeight="900" fill="#b91c1c" fontFamily="Arial">AMBULANCE</text>
          <text x="10" y="70" fontSize="7" fontWeight="700" fill="#3d3f96" fontFamily="Arial">Diabeteswala on Wheels</text>
          <rect x="160" y="47" width="7" height="7" rx="2" fill="#fde68a" />
          <rect x="4" y="44" width="4" height="12" fill="#f97316" />
          <rect x="1" y="71" width="168" height="5" rx="2" fill="#475569" />
        </g>
        {[32, 138].map((x) => (
          <g key={x}>
            <circle cx={x} cy="74" r="14" fill="#111827" />
            <g className="dow-wheel">
              <circle cx={x} cy="74" r="8" fill="#cbd5e1" />
              <path d={`M${x - 7} 74 H${x + 7} M${x} 67 V81 M${x - 5} 69 L${x + 5} 79 M${x + 5} 69 L${x - 5} 79`} stroke="#475569" strokeWidth="1.3" />
              <circle cx={x} cy="74" r="2.500" fill="#334155" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function RoadScene() {
  return (
    <div aria-hidden="true" className="relative h-40 -mx-4 sm:-mx-7 -mb-4 sm:-mb-5 lg:-mb-6 overflow-hidden pointer-events-none bg-gradient-to-b from-transparent to-sky-100">
      <style>{ROAD_CSS}</style>
      {/* city skyline */}
      <svg className="absolute bottom-14 left-0 w-full h-16" preserveAspectRatio="xMidYMax slice">
        <defs>
          <pattern id="dowCity" width="190" height="64" patternUnits="userSpaceOnUse">
            <path d="M0 64 V30 H28 V64 M34 64 V12 H62 V64 M70 64 V38 H108 V64 M116 64 V22 H140 V64 M150 64 V42 H182 V64" fill="#c7d2e5" />
            <path d="M40 20 h5 M51 20 h5 M40 30 h5 M51 30 h5 M121 30 h5 M131 30 h5 M121 40 h5 M131 40 h5" stroke="#fff" strokeWidth="4" />
            <circle cx="166" cy="34" r="9" fill="#86b98a" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dowCity)" />
      </svg>
      {/* footpath, road and lane markings */}
      <div className="absolute inset-x-0 bottom-10 h-4 bg-stone-300 border-b-4 border-stone-400" />
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-slate-600 to-slate-800">
        <div className="absolute inset-x-0 top-1/2 h-1 bg-[repeating-linear-gradient(90deg,#fff_0_24px,transparent_24px_44px)] opacity-70" />
      </div>
      <Patient className="dow-p1" shirt="#3d3f96" pants="#475569" hair="#9ca3af" cane />
      <Patient className="dow-p2" shirt="#0d9488" pants="#1e3a8a" hair="#1f2937" />
      <Ambulance />
    </div>
  );
}

function DiabetesOnWheelsStrip({ href = "/ambulance" }) {
  return (
    <section className="py-4 sm:py-5 bg-white select-none">
      {/* Exact width & padding alignment matching MedicineShowcase, DiabetesFoodStrip & SpecialCarePlansStrip */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
        <Link
          href={href}
          className="group relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-red-50/90 via-[#fff7f7] to-[#eef1ff] border border-red-200/80 hover:border-red-400/70 px-4 py-4 sm:px-7 sm:py-5 lg:py-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col gap-3 overflow-hidden"
        >
          {/* Subtle Decorative Glow */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
            {/* Left: Thumbnail + Slanted Tag + Copy */}
            <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 relative z-10">
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bg-white relative">
                <img
                  src={WHEELS_THUMB}
                  alt="Diabeteswala on Wheels 24x7 Ambulance and Mobile Care"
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
                      Diabeteswala on Wheels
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
                      <ItemIcon size={11} className="text-red-500 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                  );
                })}
              </div>

              <span className="inline-flex items-center justify-center gap-1.5 bg-red-500 group-hover:bg-[#3d3f96] text-white px-5 py-2.5 sm:py-3 rounded-xl text-xs font-black tracking-wide whitespace-nowrap transition-colors shadow-md shadow-red-900/15 shrink-0">
                <Navigation size={13} />
                <span>Book Ambulance</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>

          <RoadScene />
        </Link>
      </div>
    </section>
  );
}

export default DiabetesOnWheelsStrip;