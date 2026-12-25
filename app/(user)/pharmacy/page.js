import React from 'react'
import Hero from './components/Hero'
import MedicineShowcase from '../homePageComponents/commonComponents/MedicineShowcase'
import LatestAddedMedicines from '../homePageComponents/commonComponents/LatestAddedMedicines'
import HighestDiscountMedicines from '../homePageComponents/commonComponents/HighestDiscountMedicines'
import NearbyPharmacies from '../homePageComponents/commonComponents/NearbyPharmacies'
import CGMDevices from './components/CGMDevices'
import SkinCare from './components/SkinCare'
import BOGOoffers from './components/BOGOoffers'
import AddBanners from './components/AddBanners'
import DiabeticFoodBanner from './components/DiabeticFoodBanner'
import PharmaBrandPartners from './components/PharmaBrandPartners'
import DiabetesPharmacyStrip from './components/DiabetesPharmacyStrip'
import SpecialCarePlansStrip from '../homePageComponents/commonComponents/SpecialCarePlansStrip'

function page() {
  return (
    <>
      <Hero />
      <AddBanners />
      <MedicineShowcase />
      <DiabeticFoodBanner />
      <LatestAddedMedicines />
      <PharmaBrandPartners />
      <BOGOoffers />
      <DiabetesPharmacyStrip />
      <SkinCare />
      <SpecialCarePlansStrip />
      <HighestDiscountMedicines />
      <CGMDevices />
      <NearbyPharmacies />

    </>
  )
}

export default page
