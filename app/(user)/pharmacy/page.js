import React from 'react'
import Hero from './components/Hero'
import MedicineShowcase from '../homePageComponents/commonComponents/MedicineShowcase'
import LatestAddedMedicines from '../homePageComponents/commonComponents/LatestAddedMedicines'
import HighestDiscountMedicines from '../homePageComponents/commonComponents/HighestDiscountMedicines'
import NearbyPharmacies from '../homePageComponents/commonComponents/NearbyPharmacies'
import CGMDevices from './components/CGMDevices'
import SkinCare from './components/SkinCare'
import BOGOoffers from './components/BOGOoffers'

function page() {
  return (
    <>
      <Hero />
      <MedicineShowcase />
      <LatestAddedMedicines />
      <BOGOoffers />
      <SkinCare />
      <HighestDiscountMedicines />
      <CGMDevices />
      <NearbyPharmacies />

    </>
  )
}

export default page
