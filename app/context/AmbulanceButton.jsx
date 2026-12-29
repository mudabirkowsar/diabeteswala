"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

/* 4.5s loop: speed in, brake, patient boards, speed away. */
const BTN_CSS = `
  .abtn-drive { animation: abtn-drive 4.5s infinite; }
  .abtn-tilt { transform-box: fill-box; transform-origin: 80% 100%; animation: abtn-tilt 4.5s infinite; }
  .abtn-road { animation: abtn-road .5s linear infinite; }
  .abtn-city { animation: abtn-city 3s linear infinite; }
  .abtn-wheel { transform-box: fill-box; transform-origin: center; animation: abtn-spin 4.5s infinite; }
  .abtn-speed { animation: abtn-speed 4.5s infinite; }
  .abtn-patient { animation: abtn-patient 4.5s infinite; }
  .abtn-red { animation: abtn-flash .4s steps(1) infinite; }
  .abtn-blue { animation: abtn-flash .4s steps(1) -.2s infinite; }

  @keyframes abtn-drive {
    0% { transform: translateX(-60px); animation-timing-function: cubic-bezier(.2,.7,.3,1); }
    32%, 62% { transform: translateX(16px); animation-timing-function: cubic-bezier(.6,0,.9,.5); }
    90%, 100% { transform: translateX(104px); }
  }
  @keyframes abtn-tilt {
    0%, 22%, 40%, 62%, 82%, 100% { transform: rotate(0); }
    31% { transform: rotate(3deg); }
    69% { transform: rotate(-4deg); }
  }
  @keyframes abtn-spin { 0% { transform: rotate(0); } 32%, 62% { transform: rotate(900deg); } 90%, 100% { transform: rotate(2160deg); } }
  @keyframes abtn-road { to { transform: translateX(-12px); } }
  @keyframes abtn-city { to { transform: translateX(-32px); } }
  @keyframes abtn-speed { 0%, 24% { opacity: 1; } 32%, 64% { opacity: 0; } 70%, 100% { opacity: 1; } }
  @keyframes abtn-patient {
    0%, 36% { transform: translateX(0); opacity: 1; }
    54%, 94% { transform: translateX(-16px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
  }
  @keyframes abtn-flash { 50% { opacity: .15; } }

  @media (prefers-reduced-motion: reduce) {
    .abtn-drive, .abtn-tilt, .abtn-road, .abtn-city, .abtn-wheel, .abtn-speed, .abtn-patient, .abtn-red, .abtn-blue { animation: none; }
    .abtn-drive { transform: translateX(16px); }
    .abtn-speed, .abtn-patient { opacity: 0; }
  }
`;

function MiniAmbulance() {
    return (
        <div aria-hidden="true" className="relative w-24 h-11 rounded-full overflow-hidden bg-gradient-to-b from-sky-200 to-sky-50 border border-white/60 shrink-0 shadow-inner">
            <style>{BTN_CSS}</style>
            <svg width="100%" height="100%" viewBox="0 0 96 44">
                {/* skyline, repeats every 32px */}
                <g className="abtn-city" fill="#a5b4d4" opacity=".7">
                    {[0, 32, 64, 96].map((x) => (
                        <path key={x} d={`M${x} 32 V20 h7 V32 M${x + 10} 32 V13 h8 V32 M${x + 22} 32 V24 h7 V32`} />
                    ))}
                </g>
                <rect y="32" width="96" height="12" fill="#334155" />
                <path className="abtn-road" d="M0 39 H120" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="7 5" />

                {/* patient waiting on the roadside */}
                <g className="abtn-patient">
                    <circle cx="70" cy="19" r="3.2" fill="#e8ab82" />
                    <path d="M70 23 V30 M70 30 L68 35 M70 30 L72 35 M70 25 L74 20" stroke="#3d3f96" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                </g>

                <g className="abtn-drive">
                    <path className="abtn-speed" d="M-12 18 H1 M-18 23 H2 M-10 28 H1" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
                    <g className="abtn-tilt">
                        <rect className="abtn-red" x="15" y="8" width="7" height="5" rx="1.5" fill="#ef4444" />
                        <rect className="abtn-blue" x="22" y="8" width="7" height="5" rx="1.5" fill="#2563eb" />
                        <rect x="4" y="12" width="30" height="21" rx="3" fill="#fff" stroke="#94a3b8" strokeWidth=".6" />
                        <path d="M34 16 H41 Q43 16 44 18 L48 24 Q50 25 50 27 V33 H34 Z" fill="#fff" stroke="#94a3b8" strokeWidth=".6" />
                        <path d="M36 18 H41 L45.5 24.5 H36 Z" fill="#1d4ed8" />
                        <rect x="4" y="26" width="46" height="3" fill="#dc2626" />
                        <rect x="4" y="29" width="46" height="1.3" fill="#facc15" />
                        <path d="M17 15 h4 v3 h3 v4 h-3 v3 h-4 v-3 h-3 v-4 h3 z" fill="#dc2626" />
                        <circle cx="49" cy="29" r="1.3" fill="#fde047" />
                    </g>
                    {[13, 41].map((x) => (
                        <g key={x}>
                            <circle cx={x} cy="33" r="5" fill="#0f172a" />
                            <circle cx={x} cy="33" r="2.8" fill="#cbd5e1" />
                            <path className="abtn-wheel" d={`M${x - 2.8} 33 H${x + 2.8} M${x} 30.2 V35.8`} stroke="#334155" strokeWidth=".9" />
                        </g>
                    ))}
                </g>
            </svg>
        </div>
    );
}

export default function AmbulanceButton() {
    const pathname = usePathname();

    // Clean trimmed check to avoid whitespace match bugs
    const currentPath = pathname?.trim();

    // Hide on the buy/checkout product page and ambulance page
    if (
        currentPath === "/ambulance" ||
        currentPath?.startsWith("/shop/cgmdevices/buyproduct") ||
        currentPath?.startsWith("/shop/cgmdevices/devicedetail") ||
        currentPath?.startsWith("/doctor/doctordetail")
    ) {
        return null;
    }

    return (
        /* bottom-20 clears the mobile tab bar; sm:bottom-6 is the desktop placement */
        <div className="fixed bottom-20 left-3 sm:bottom-6 sm:left-6 z-50 group select-none">
            {/* Outer Radiant Glow Rings */}
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 opacity-70 blur-md group-hover:opacity-100 group-hover:blur-lg transition-all duration-500 animate-pulse pointer-events-none" />

            <Link
                href="/ambulance"
                className="relative flex items-center p-1.5 sm:gap-2 sm:pr-2.5 sm:py-2 bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white rounded-full shadow-[0_10px_30px_rgba(225,29,72,0.4)] hover:shadow-[0_15px_40px_rgba(225,29,72,0.6)] border border-white/25 backdrop-blur-md transition-all duration-300 transform group-hover:scale-105 group-hover:-translate-y-1 active:scale-95 overflow-hidden"
                aria-label="Book Emergency Ambulance Service"
            >
                {/* Shimmer Light Reflection Effect on Hover */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

                <MiniAmbulance />

                {/* Text Content - hidden on mobile */}
                <div className="hidden sm:flex flex-col text-left pr-0.5">
                    <div className="flex items-center gap-1 leading-none mb-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                        <span className="text-[8px] font-black uppercase tracking-wider text-rose-100/90 font-mono">
                            24/7 Rapid SOS
                        </span>
                    </div>
                    <span className="text-[11px] font-extrabold tracking-wide text-white drop-shadow-sm uppercase whitespace-nowrap">
                        Diabeteswala on Wheels
                    </span>
                </div>

                {/* Arrow - hidden on mobile */}
                <div className="hidden sm:flex w-5 h-5 rounded-full bg-white/20 items-center justify-center shrink-0 group-hover:bg-white group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all duration-300">
                    <ArrowRight className="w-3 h-3" />
                </div>
            </Link>
        </div>
    );
}