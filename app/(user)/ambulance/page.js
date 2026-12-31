import React from 'react'
import Hero from './components/Hero'
import EmergencyServices from './components/EmergencyServices'
import AmbulancesList from '../homePageComponents/commonComponents/AmbulancesList'
import EmergencyFirstAidGuide from './components/EmergencyFirstAidGuide'
import AmbulanceAndPlansBanners from './components/AmbulanceAndPlansBanners'

function page() {
    return (
        <>
            <Hero />
            <AmbulancesList />
            <EmergencyFirstAidGuide />
            <AmbulanceAndPlansBanners />
            <EmergencyServices />
        </>
    )
}

export default page
