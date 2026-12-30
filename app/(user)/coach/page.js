import React from 'react'
import Hero from './components/Hero'
import CoachShowcase from '../homePageComponents/commonComponents/CoachShowcase'
import CGMShowcase from '../homePageComponents/commonComponents/CGMShowcase'
import CgmSpikeExplorer from './components/CgmSpikeExplorer'
import CgmOutcomesAndFaq from './components/CgmOutcomesAndFaq'
import HbA1cCalculator from './components/HbA1cCalculator'
import EducatorAndCoachRoles from './components/EducatorAndCoachRoles'

function page() {
    return (
        <>
            <Hero />
            <CoachShowcase />
            <EducatorAndCoachRoles />
            <CGMShowcase />
            <CgmSpikeExplorer />
            <HbA1cCalculator />
            <CgmOutcomesAndFaq />
        </>
    )
}

export default page