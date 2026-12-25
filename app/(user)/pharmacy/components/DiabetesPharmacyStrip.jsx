"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Droplet,
  Activity,
  ShieldCheck,
  ShoppingBag,
  Utensils,
  ArrowRight,
} from "lucide-react";

const DIABETES_PHARMACY_CHIPS = [
  {
    label: "Insulin & Pens",
    icon: Droplet,
    href: "/pharmacy/allproductsandmedicines?search=Insulin",
  },
  {
    label: "Glucometers",
    icon: Activity,
    href: "/pharmacy/allproductsandmedicines?search=Glucometer",
  },
  {
    label: "Test Strips",
    icon: ShieldCheck,
    href: "/pharmacy/allproductsandmedicines?search=Test%20Strips",
  },
  {
    label: "Diabetic Food",
    icon: Utensils,
    href: "/pharmacy/allproductsandmedicines?category=Diabetic%20Food",
  },
];

function DiabetesPharmacyStrip() {
  const router = useRouter();

  return (
    <section className="py-3 sm:py-4 bg-white select-none">
      {/* Exact width & padding alignment matching MedicineShowcase */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">
        <div className="relative rounded-2xl bg-gradient-to-r from-[#eef1ff] via-[#f7f8ff] to-[#e9edff] border border-indigo-200/80 px-4 py-3 sm:px-6 sm:py-3.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-5 overflow-hidden">
          {/* Left: Slanted Tag + Compact Copy */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 bg-[#3d3f96] text-white px-2.5 py-1 rounded-md -skew-x-12 shadow-xs w-fit shrink-0">
              <Droplet
                size={11}
                className="skew-x-12 text-red-400 fill-red-400"
              />
              <span className="skew-x-12 text-[10px] sm:text-[11px] font-black tracking-wide italic whitespace-nowrap">
                Diabetes Store
              </span>
            </span>

            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                Monthly Sugar Meds, Cold-Chain Insulin &amp; Devices —{" "}
                <span className="text-red-500">Save up to 25%</span>
              </p>
              <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
                Batch-verified stock • Temperature-safe 24-hr delivery
              </p>
            </div>
          </div>

          {/* Right: Quick Category Chips + Shop All CTA */}
          <div className="flex items-center justify-between lg:justify-end gap-2 sm:gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {DIABETES_PHARMACY_CHIPS.map((chip) => {
                const ChipIcon = chip.icon;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => router.push(chip.href)}
                    className="inline-flex items-center gap-1 bg-white hover:bg-[#3d3f96] text-slate-700 hover:text-white border border-indigo-100 hover:border-[#3d3f96] px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-colors shadow-xs cursor-pointer shrink-0 active:scale-95"
                  >
                    <ChipIcon size={11} className="shrink-0" />
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/pharmacy/allproductsandmedicines"
              className="inline-flex items-center gap-1 bg-[#3d3f96] hover:bg-red-500 text-white px-3.5 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-black tracking-wide whitespace-nowrap transition-colors shadow-sm shrink-0"
            >
              <ShoppingBag size={12} className="hidden sm:inline" />
              <span>Shop All</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DiabetesPharmacyStrip;