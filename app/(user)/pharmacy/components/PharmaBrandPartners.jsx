"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ChevronRight } from "lucide-react";

// Exact file paths matching your public/logos folder (case-sensitive)
const PHARMA_BRANDS = [
    {
        id: "abbott",
        name: "Abbott",
        logo: "/logos/Abbott.png",
        searchTerm: "Abbott",
    },
    {
        id: "sun-pharma",
        name: "Sun Pharma",
        logo: "/logos/sun_pharma.png",
        searchTerm: "Sun Pharma",
    },
    {
        id: "cipla",
        name: "Cipla",
        logo: "/logos/cipla.png",
        searchTerm: "Cipla",
    },
    {
        id: "dr-reddys",
        name: "Dr. Reddy's",
        logo: "/logos/dr_reddys.png",
        searchTerm: "Dr. Reddy",
    },
    {
        id: "gsk",
        name: "GSK",
        logo: "/logos/gsk.png",
        searchTerm: "GSK",
    },
    {
        id: "glenmark",
        name: "Glenmark",
        logo: "/logos/Glenmark.png",
        searchTerm: "Glenmark",
    },
    {
        id: "mankind",
        name: "Mankind Pharma",
        logo: "/logos/mankind.png",
        searchTerm: "Mankind",
    },
    {
        id: "alkem",
        name: "Alkem Laboratories",
        logo: "/logos/alkem.png",
        searchTerm: "Alkem",
    },
];

// Double-set loop guarantees seamless scrolling with zero gaps even on wide screens
const BRAND_LOOP = [...PHARMA_BRANDS, ...PHARMA_BRANDS];

const PharmaBrandPartners = ({ speedSeconds = 36 }) => {
    const router = useRouter();

    const handleBrandClick = (brand) => {
        router.push(
            `/pharmacy/allproductsandmedicines?search=${encodeURIComponent(
                brand.searchTerm
            )}`
        );
    };

    return (
        <section className="py-4 sm:py-14 lg:py-4 bg-white select-none overflow-hidden">
            {/* Scoped Infinite Marquee Keyframes */}
            <style>{`
        @keyframes pharmaCircleMarquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .pharma-circle-track {
          display: flex;
          width: max-content;
          animation: pharmaCircleMarquee ${speedSeconds}s linear infinite;
        }
        .pharma-circle-wrapper:hover .pharma-circle-track {
          animation-play-state: paused;
        }
      `}</style>

            {/* Exact width & padding alignment matching MedicineShowcase */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
                {/* --- HEADER BLOCK --- */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-6 sm:mb-8">
                    <div>
                        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/60 px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
                            <Sparkles size={11} className="text-indigo-600 fill-indigo-500" />
                            <span className="text-[9px] sm:text-[10px] font-black text-indigo-700 uppercase tracking-wider">
                                Authorized Partners
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
                            Brands We <span className="text-[#3d3f96]">Deal With</span>
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 sm:mt-2">
                            100% genuine medicines sourced directly from India&apos;s top
                            pharmaceutical companies
                        </p>
                    </div>

                    <Link
                        href="/pharmacy/allproductsandmedicines"
                        className="group text-[#3d3f96] font-bold text-[11px] sm:text-xs flex items-center gap-1.5 hover:text-[#2a2c7a] uppercase tracking-wider transition-colors shrink-0"
                    >
                        View All Brands
                        <ChevronRight
                            size={14}
                            className="group-hover:translate-x-1 transition-transform"
                        />
                    </Link>
                </div>

                {/* --- CONTINUOUSLY MOVING CIRCULAR LOGOS --- */}
                <div className="pharma-circle-wrapper relative w-full overflow-hidden py-4">
                    {/* Soft Left & Right Edge Fades */}
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-white via-white/85 to-transparent z-10" />
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-white via-white/85 to-transparent z-10" />

                    <div className="pharma-circle-track items-center">
                        {[...BRAND_LOOP, ...BRAND_LOOP].map((brand, idx) => (
                            <div
                                key={`${brand.id}-${idx}`}
                                className="px-2.5 sm:px-3.5 lg:px-4 shrink-0"
                            >
                                <button
                                    type="button"
                                    onClick={() => handleBrandClick(brand)}
                                    title={`Browse ${brand.name} medicines`}
                                    aria-label={`Browse ${brand.name} medicines`}
                                    className="group relative w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white border border-slate-200/90 hover:border-[#3d3f96] shadow-[0_8px_22px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_30px_rgba(61,63,150,0.16)] p-3.5 sm:p-4 lg:p-5 flex items-center justify-center transition-all duration-300 hover:-translate-y-1.5 hover:scale-105 active:scale-95 cursor-pointer overflow-hidden"
                                >
                                    {/* Subtle inner ring glow on hover */}
                                    <span className="pointer-events-none absolute inset-1 rounded-full border border-transparent group-hover:border-indigo-100 transition-colors" />

                                    <img
                                        src={brand.logo}
                                        alt={brand.name}
                                        loading="lazy"
                                        className="relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PharmaBrandPartners;