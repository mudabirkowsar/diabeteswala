import React from 'react'
import Hero from './components/Hero'
import MedicineShowcase from '../homePageComponents/commonComponents/MedicineShowcase'
import LatestAddedMedicines from '../homePageComponents/commonComponents/LatestAddedMedicines'
import HighestDiscountMedicines from '../homePageComponents/commonComponents/HighestDiscountMedicines'
import NearbyPharmacies from '../homePageComponents/commonComponents/NearbyPharmacies'

function page() {
  return (
    <>
      <Hero />
      <MedicineShowcase />
      <LatestAddedMedicines />
      <HighestDiscountMedicines />
      <NearbyPharmacies />
    </>
  )
}

export default page
