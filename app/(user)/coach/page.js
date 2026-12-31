import React from 'react'
import Hero from './components/Hero'
import CoachShowcase from '../homePageComponents/commonComponents/CoachShowcase'
import CGMShowcase from '../homePageComponents/commonComponents/CGMShowcase'
import CgmSpikeExplorer from './components/CgmSpikeExplorer'
import CgmOutcomesAndFaq from './components/CgmOutcomesAndFaq'
import HbA1cCalculator from './components/HbA1cCalculator'
import EducatorAndCoachRoles from './components/EducatorAndCoachRoles'
import BecomeDiabetesCoach from './components/BecomeDiabetesCoach'
import DiabetesCoachBanners from './components/DiabetesCoachBanners'

function page() {
    return (
        <>
            <Hero />
            <CoachShowcase />
            <EducatorAndCoachRoles />
            <DiabetesCoachBanners />
            <CGMShowcase />
            <CgmSpikeExplorer />
            <HbA1cCalculator />
            <CgmOutcomesAndFaq />
            <BecomeDiabetesCoach />
        </>
    )
}

export default page