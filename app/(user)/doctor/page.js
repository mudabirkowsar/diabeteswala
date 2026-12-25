import React from 'react'
import Hero from './components/Hero'
import DoctorPromoBanner from './components/DoctorPromoBanner'
import TrustFeatures from './components/TrustFeatures'
import DoctorShowcase from '../homePageComponents/commonComponents/DoctorShowcase'
import EndocrineInsights from './components/EndocrineInsights'
import ConsultationModes from './components/ConsultationModes'
import DoctorSpecialtyGrid from './components/DoctorSpecialtyGrid'
import DoctorProcessAndTrust from './components/DoctorProcessAndTrust'
import DoctorCarePlanBanner from './components/DoctorCarePlanBanner'
import DoctorReviewsAndFaq from './components/DoctorReviewsAndFaq'
import DiabetesCareBanners from './components/DiabetesCareBanners'
import SpecialCarePlansStrip from '../homePageComponents/commonComponents/SpecialCarePlansStrip'
import DiabetesOnWheelsStrip from '../homePageComponents/commonComponents/DiabetesOnWheelsStrip'
import DiabeticHealthQuiz from './components/DiabeticHealthQuiz'

function page() {
    return (
        <>
            <Hero />
            <DoctorShowcase />
            <DoctorSpecialtyGrid />
            <DiabetesCareBanners />
            <DoctorProcessAndTrust />
            <DoctorCarePlanBanner />
            {/* <EndocrineInsights /> */}
            <ConsultationModes />
            <DiabeticHealthQuiz/> 
            <DiabetesOnWheelsStrip />
            {/* <DoctorPromoBanner /> */}
            {/* <TrustFeatures /> */}
            <DoctorReviewsAndFaq />
        </>
    )
}

export default page
