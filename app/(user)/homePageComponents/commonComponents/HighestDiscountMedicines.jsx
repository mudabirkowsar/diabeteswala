"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  ChevronRight,
  ArrowRight,
  Heart,
  AlertCircle,
  FileText,
  TrendingDown
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UserAPI from '../../../services/UserAPI'; // Adjust relative path as needed
import { useNotification } from '../../../context/NotificationContext'; // Adjust path as needed

// Motion staggered animations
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

// Fallback images in case API returns an empty array
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=400&auto=format&fit=crop",
  "https://png.pngtree.com/png-clipart/20240619/original/pngtree-drug-capsule-pill-from-prescription-in-drugstore-pharmacy-for-treatment-health-png-image_15366552.png",
  "https://img.magnific.com/free-vector/isometric-gastroenterology-composition-with-view-medication-with-tubes-pills-illustration_1284-63536.jpg?semt=ais_test_b&w=740&q=80",
  "https://img.magnific.com/free-vector/blue-capsules-pot-drug-icon_18591-82034.jpg?semt=ais_test_b&w=740&q=80",
  "https://images.unsplash.com/photo-1628771065518-0d82f1938462?q=80&w=400&auto=format&fit=crop",
];

const HighestDiscountMedicines = () => {
  const router = useRouter();
  const { showNotification } = useNotification();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchDiscountedMedicines = async () => {
      try {
        setLoading(true);
        setError(false);
        // Call the highest discount medicines API
        const response = await UserAPI.getHighestDiscountMedicines({ page: 1, limit: 10 });

        if (response && response.success) {
          setMedicines(response.data || []);
        } else {
          setError(true);
        }
      } catch (err) {
        setError(true);
        if (showNotification) {
          showNotification(err.message || "Failed to load discount deals. Please try again.", "error");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDiscountedMedicines();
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
            {/* Super Saver Highlight Tag */}
            <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-100 px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
              <Flame size={12} className="text-rose-600 fill-rose-500 animate-pulse" />
              <span className="text-[9px] sm:text-[10px] font-black text-rose-700 uppercase tracking-wider">
                Mega Savings Zone
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
              Highest <span className="text-rose-600">Discount Deals</span>
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1.5 sm:mt-2">
              Maximum markdown on genuine daily medications sourced directly from active partner chemists
            </p>
          </div>

          <Link
            href="/pharmacy/allproductsandmedicines"
            className="group text-rose-600 font-bold text-[11px] sm:text-xs flex items-center gap-1.5 hover:text-rose-700 uppercase tracking-wider transition-colors shrink-0"
          >
            See All Deals
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* --- LOADING SKELETONS --- */}
        {loading && (
          <div className="flex overflow-x-auto gap-3 sm:gap-5 pb-6 sm:pb-10 scrollbar-none px-1">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="flex-none w-[calc(50%-6px)] min-w-[calc(50%-6px)] max-w-[calc(50%-6px)] sm:w-[270px] sm:min-w-[270px] bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col animate-pulse"
              >
                <div className="h-7 bg-slate-200 w-full" />
                <div className="p-3 sm:p-4 space-y-3">
                  <div className="w-full h-32 sm:h-40 bg-slate-100 rounded-lg" />
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-11 bg-slate-200 rounded-lg w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- ERROR STATE --- */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-rose-50/50 border border-rose-100">
            <AlertCircle className="text-rose-500 mb-3" size={32} />
            <h3 className="text-base font-black text-slate-800">Unable to load discount deals</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">
              Failed to retrieve discounted batch pricing. Please refresh or try again later.
            </p>
          </div>
        )}

        {/* --- EMPTY STATE --- */}
        {!loading && !error && medicines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-sm font-bold text-slate-500">No discounted medicines currently available.</p>
          </div>
        )}

        {/* --- HORIZONTAL CAROUSEL (PROMO DEAL-TICKET CARD DESIGN) --- */}
        {!loading && !error && medicines.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="flex overflow-x-auto gap-3 sm:gap-5 pb-6 sm:pb-10 
              [&::-webkit-scrollbar]:hidden 
              [-ms-overflow-style:none] 
              [scrollbar-width:none]
              px-1 scroll-smooth snap-x snap-mandatory sm:snap-none"
          >
            {medicines.map((med, index) => {
              const productImage = getProductImage(med, index);
              const medicineId = med._id || med.Id;
              const isRxRequired = (med.prescription_required || "").toUpperCase() === "YES";

              // Pricing & Savings math
              const bestPriceNum = parseFloat(med.best_price || med.minimumPrice || 0);
              const mrpNum = parseFloat(med.mrp || med.minimumMRP || 0);
              const savingsAmount = mrpNum > bestPriceNum ? Math.round(mrpNum - bestPriceNum) : 0;
              const discountLabel = med.discont_percent || `${med.discountPercentage || 0}%`;

              return (
                <motion.div
                  key={medicineId || index}
                  variants={cardVariants}
                  onClick={() => router.push(`/pharmacy/productdetail/${medicineId}`)}
                  className="flex-none w-[calc(50%-6px)] min-w-[calc(50%-6px)] max-w-[calc(50%-6px)] sm:w-[270px] sm:min-w-[270px] sm:max-w-[270px] bg-white rounded-xl border border-slate-200/85 hover:border-rose-300 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_34px_rgba(225,29,72,0.12)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between overflow-hidden snap-start cursor-pointer"
                >
                  <div>
                    {/* Top Promo Ribbon Header */}
                    <div className="bg-gradient-to-r from-rose-600 to-orange-500 px-2.5 sm:px-3.5 py-1.5 flex items-center justify-between gap-1 text-white">
                      <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-black uppercase tracking-wider truncate">
                        <Flame size={11} className="fill-white shrink-0" />
                        {discountLabel} OFF
                      </span>
                      {savingsAmount > 0 && (
                        <span className="inline-flex items-center gap-0.5 bg-white/20 backdrop-blur-xs text-white text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">
                          <TrendingDown size={9} />
                          Save ₹{savingsAmount}
                        </span>
                      )}
                    </div>

                    {/* Padded Studio Image Frame */}
                    <div className="p-2 sm:p-2.5 pb-0">
                      <div className="relative h-32 sm:h-40 w-full rounded-lg bg-slate-50 border border-slate-100 overflow-hidden">
                        <img
                          src={productImage}
                          alt={med.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          loading="lazy"
                        />

                        {/* Rx / OTC Pill */}
                        <div className="absolute bottom-2 left-2 z-10">
                          {isRxRequired ? (
                            <span className="inline-flex items-center gap-0.5 bg-amber-500/95 backdrop-blur-sm text-white text-[7px] sm:text-[8px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                              <FileText size={8} /> Rx
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 bg-emerald-600/95 backdrop-blur-sm text-white text-[7px] sm:text-[8px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                              OTC
                            </span>
                          )}
                        </div>

                        {/* Wishlist Button */}
                        <button
                          type="button"
                          aria-label="Add to wishlist"
                          onClick={(e) => e.stopPropagation()}
                          className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white backdrop-blur-md rounded-lg text-slate-400 hover:text-rose-500 hover:scale-105 active:scale-95 transition-all shadow-xs border border-slate-200/60"
                        >
                          <Heart size={13} className="sm:w-[14px] sm:h-[14px] stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-2.5 sm:p-3.5 flex flex-col flex-grow justify-between min-w-0">
                    <div className="min-w-0">
                      {/* Primary Indication or Category */}
                      <span className="text-[8px] sm:text-[9px] font-black text-rose-600 uppercase tracking-wider truncate block">
                        {med.primary_use || med.bread_crumb?.split('>')[0] || "Health & Wellness"}
                      </span>

                      {/* Medicine Brand Name */}
                      <h3
                        className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 truncate group-hover:text-rose-600 transition-colors leading-snug"
                        title={med.name}
                      >
                        {med.name}
                      </h3>

                      {/* Manufacturer & Packaging */}
                      <div className="text-[8px] sm:text-[9px] text-slate-400 font-medium truncate mt-0.5">
                        {med.manufacturers || "Pharma Lab"} • {med.packaging || "Standard pack"}
                      </div>

                      {/* Active Salt Formulation */}
                      <p
                        className="mt-2 text-[8px] sm:text-[9px] text-slate-600 font-semibold truncate bg-slate-50 px-2 py-1 rounded-md border border-slate-100"
                        title={med.salt_composition}
                      >
                        {med.salt_composition || "Standard Formula"}
                      </p>
                    </div>

                    {/* Highlighted Deal Price Ticket + Split Grab CTA */}
                    <div className="mt-3 bg-rose-50/60 group-hover:bg-rose-50 border border-rose-100 rounded-lg p-2 sm:p-2.5 flex items-center justify-between gap-1.5 transition-colors">
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm sm:text-base font-black text-slate-900 leading-none truncate">
                          ₹{med.best_price}
                        </span>
                        {mrpNum > bestPriceNum && (
                          <span className="text-[9px] sm:text-[10px] text-slate-400 line-through font-bold mt-0.5">
                            ₹{med.mrp}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="bg-rose-600 group-hover:bg-rose-700 text-white py-1.5 px-2 sm:px-3 rounded-md font-bold text-[10px] sm:text-xs inline-flex items-center gap-1 shadow-xs transition-all shrink-0 cursor-pointer"
                      >
                        <span>Grab</span>
                        <span className="hidden sm:inline">Deal</span>
                        <ArrowRight
                          size={11}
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
};

export default HighestDiscountMedicines;