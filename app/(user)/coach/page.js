import React from 'react'
import Hero from './components/Hero'
import CoachShowcase from '../homePageComponents/commonComponents/CoachShowcase'
import CGMShowcase from '../homePageComponents/commonComponents/CGMShowcase'
import CgmSpikeExplorer from './components/CgmSpikeExplorer'
import CgmOutcomesAndFaq from './components/CgmOutcomesAndFaq'
import HbA1cCalculator from './components/HbA1cCalculator'

function page() {
    return (
        <>
            <Hero />
            <CGMShowcase />
            <CgmSpikeExplorer />
            <HbA1cCalculator />
            <CoachShowcase />
            <CgmOutcomesAndFaq />
        </>
    )
}

export default page