"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  ArrowRight,
  Heart,
  AlertCircle,
  RotateCcw,
  FileText,
  BadgePercent
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UserAPI from '../../../services/UserAPI'; // Adjust relative path as needed
import { useNotification } from '../../../context/NotificationContext'; // Adjust path as needed

// Motion configurations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 }
  }
};

// Deterministic fallback images
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=400&auto=format&fit=crop",
  "https://png.pngtree.com/png-clipart/20240619/original/pngtree-drug-capsule-pill-from-prescription-in-drugstore-pharmacy-for-treatment-health-png-image_15366552.png",
  "https://img.magnific.com/free-vector/isometric-gastroenterology-composition-with-view-medication-with-tubes-pills-illustration_1284-63536.jpg?semt=ais_test_b&w=740&q=80",
  "https://img.magnific.com/free-vector/blue-capsules-pot-drug-icon_18591-82034.jpg?semt=ais_test_b&w=740&q=80",
  "https://images.unsplash.com/photo-1628771065518-0d82f1938462?q=80&w=400&auto=format&fit=crop",
];

function LatestAddedMedicines() {
  const router = useRouter();
  const { showNotification } = useNotification();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchLatestMedicines = async () => {
      try {
        setLoading(true);
        setError(false);
        // Call the newly documented API endpoint
        const response = await UserAPI.getLatestAddedMedicines({ page: 1, limit: 10 });

        if (response && response.success) {
          setMedicines(response.data || []);
        } else {
          setError(true);
        }
      } catch (err) {
        setError(true);
        if (showNotification) {
          showNotification(err.message || "Failed to load recently added medicines.", "error");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLatestMedicines();
  }, [showNotification]);

  const getProductImage = (item, index) => {
    if (item.image_url && Array.isArray(item.image_url) && item.image_url.length > 0) {
      return item.image_url[0];
    }
    return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  };

  return (
    <section className="py-12 sm:py-16 lg:py-4 bg-gradient-to-b from-white to-[#fdfeff]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16">

        {/* --- HEADER BLOCK --- */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-black text-emerald-700 uppercase tracking-wider">
                Fresh Inventory
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
              Newly Added <span className="text-[#3d3f96]">Medicines</span>
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 sm:mt-2">
              Recently stocked genuine medications directly verified from trusted chemist partners
            </p>
          </div>

          <Link
            href="/pharmacy/allproductsandmedicines"
            className="group text-[#3d3f96] font-bold text-[11px] sm:text-xs flex items-center gap-1.5 hover:text-[#2a2c7a] uppercase tracking-wider transition-colors shrink-0"
          >
            Explore All
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* --- LOADING SKELETONS --- */}
        {loading && (
          <div className="flex overflow-x-auto gap-4 sm:gap-5 pb-6 sm:pb-10 scrollbar-none px-1">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex-none w-[300px] sm:w-[390px] bg-white rounded-xl border border-slate-200/80 p-3 flex gap-3.5 animate-pulse"
              >
                <div className="w-[105px] sm:w-[130px] h-[145px] sm:h-[160px] bg-slate-100 rounded-lg shrink-0" />
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-200 rounded w-1/3" />
                    <div className="h-4 bg-slate-200 rounded w-4/5" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-5 bg-slate-100 rounded w-full" />
                  </div>
                  <div className="h-8 bg-slate-200 rounded-lg w-full mt-3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- ERROR STATE --- */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-rose-50/60 border border-rose-100">
            <AlertCircle className="text-rose-500 mb-3" size={32} />
            <h3 className="text-base font-black text-slate-800">Unable to load new arrivals</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">
              We couldn't connect to our inventory servers. Please refresh or try again shortly.
            </p>
          </div>
        )}

        {/* --- EMPTY STATE --- */}
        {!loading && !error && medicines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-white border border-slate-200/80">
            <p className="text-sm font-bold text-slate-500">No recently added medicines found.</p>
          </div>
        )}

        {/* --- MEDICINES CAROUSEL (HORIZONTAL SPLIT CARD STYLE) --- */}
        {!loading && !error && medicines.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="flex overflow-x-auto gap-4 sm:gap-5 pb-6 sm:pb-10 
              [&::-webkit-scrollbar]:hidden 
              [-ms-overflow-style:none] 
              [scrollbar-width:none]
              px-1 scroll-smooth snap-x snap-mandatory sm:snap-none"
          >
            {medicines.map((med, index) => {
              const productImage = getProductImage(med, index);
              const hasDiscount = med.discont_percent && med.discont_percent !== "0%" && med.discont_percent !== "0";
              const isRxRequired = (med.prescription_required || "").toUpperCase() === "YES";
              const medicineId = med._id || med.medicineId;

              return (
                <motion.div
                  key={medicineId || index}
                  variants={cardVariants}
                  onClick={() => router.push(`/pharmacy/productdetail/${medicineId}`)}
                  className="flex-none w-[305px] sm:w-[395px] bg-white rounded-xl border border-slate-200/80 hover:border-[#3d3f96]/40 shadow-[0_3px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_32px_rgba(61,63,150,0.11)] hover:-translate-y-0.5 transition-all duration-300 group flex overflow-hidden snap-start cursor-pointer"
                >
                  {/* Left Framed Media Panel */}
                  <div className="relative w-[112px] sm:w-[142px] shrink-0 bg-slate-50/80 border-r border-slate-100 p-2 flex flex-col">
                    <div className="relative w-full h-full min-h-[152px] sm:min-h-[168px] rounded-lg overflow-hidden bg-white border border-slate-100">
                      <img
                        src={productImage}
                        alt={med.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />

                      {/* Discount Tag */}
                      {hasDiscount && (
                        <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 bg-rose-600 text-white text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded shadow-sm uppercase tracking-wide">
                          <BadgePercent size={9} />
                          {med.discont_percent} OFF
                        </span>
                      )}

                      {/* Rx / OTC Pill */}
                      <div className="absolute bottom-1.5 left-1.5">
                        {isRxRequired ? (
                          <span className="inline-flex items-center gap-0.5 bg-amber-500/95 backdrop-blur-sm text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded shadow-xs uppercase">
                            <FileText size={8} />
                            Rx Req
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 bg-emerald-600/95 backdrop-blur-sm text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded shadow-xs uppercase">
                            OTC
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Content Column */}
                  <div className="flex-1 min-w-0 p-3 sm:p-4 flex flex-col justify-between">
                    <div>
                      {/* Top Row: Category Tag + Wishlist Button */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[8px] sm:text-[9px] font-black text-[#3d3f96] bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider truncate">
                          {med.primary_use || "General Care"}
                        </span>

                        <button
                          type="button"
                          aria-label="Add to wishlist"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                        >
                          <Heart size={13} className="stroke-[2.5]" />
                        </button>
                      </div>

                      {/* Medicine Name */}
                      <h3
                        className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#3d3f96] transition-colors line-clamp-1 leading-snug mt-1.5"
                        title={med.name}
                      >
                        {med.name}
                      </h3>

                      {/* Manufacturer */}
                      <p className="text-[9px] sm:text-[10px] text-slate-400 font-semibold truncate mt-0.5">
                        By {med.manufacturers || "Healthcare Ltd"}
                      </p>

                      {/* Salt Composition */}
                      <p
                        className="text-[9px] sm:text-[10px] text-slate-600 font-medium truncate mt-2 bg-slate-50 px-2 py-1 rounded-md border border-slate-100"
                        title={med.salt_composition}
                      >
                        🧪 {med.salt_composition || "Active formulation"}
                      </p>

                      {/* Packaging & Return Indicator */}
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium truncate">
                          {med.packaging || "1 unit per pack"}
                        </span>
                        {med.isReturnAllowed && (
                          <span className="inline-flex items-center gap-0.5 text-[8px] sm:text-[9px] font-bold text-indigo-600 shrink-0">
                            <RotateCcw size={9} />
                            Returnable
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Pricing + Compact CTA Row */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
                        <span className="text-sm sm:text-base font-black text-slate-900 leading-none">
                          ₹{med.best_price}
                        </span>
                        {parseFloat(med.mrp) > parseFloat(med.best_price) && (
                          <span className="text-[9px] sm:text-[11px] text-slate-400 line-through font-bold">
                            ₹{med.mrp}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="bg-indigo-50 group-hover:bg-[#3d3f96] text-[#3d3f96] group-hover:text-white py-1.5 px-3 rounded-lg font-bold text-[10px] sm:text-xs inline-flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowRight
                          size={12}
                          className="group-hover:translate-x-0.5 transition-transform stroke-[2.5]"
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

      </div>
    </section>
  );
}

export default LatestAddedMedicines;