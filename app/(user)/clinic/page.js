import React from 'react'
import Hero from './components/Hero'
import ClinicShowcase from '../homePageComponents/commonComponents/ClinicShowcase'
import ClinicAdBanner from './components/ClinicAdBanner'
import HowItWorks from './components/HowItWorks'
import DiabetesRiskWidget from './components/DiabetesRiskWidget'
import TrustStatsAndCallback from './components/TrustStatsAndCallback'
import OpdVsEmergencyTriage from './components/OpdVsEmergencyTriage'
import NetworkCareExplorer from './components/NetworkCareExplorer'
import HowBookingWorks from './components/HowBookingWorks'
import SponsoredClinicSpotlight from './components/SponsoredClinicSpotlight'
import DiabetesOnWheelsStrip from '../homePageComponents/commonComponents/DiabetesOnWheelsStrip'

function page() {
  return (
    <>
      <Hero />
      <HowBookingWorks />
      <ClinicShowcase />
      {/* <SponsoredClinicSpotlight/> */}
      <DiabetesRiskWidget />
      <HowItWorks />
      <DiabetesOnWheelsStrip />
      <ClinicAdBanner />
      {/* <NetworkCareExplorer /> */}
      {/* <OpdVsEmergencyTriage /> */}
      <TrustStatsAndCallback />
    </>
  )
}

export default page
