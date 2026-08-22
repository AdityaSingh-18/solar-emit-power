import React from 'react' 
import Herobanner from '@/app/component/Frontend/Herobanner'
import SolarOverview from '@/app/component/Frontend/Section/SolarOverview'
import DocumentChecklistSection from '@/app/component/Frontend/Section/DocumentChecklistSection'
import WhyUsSection from '@/app/component/Frontend/Section/WhyUsSection'
import PartnerEarningsSection from '../component/Frontend/Section/PartnerEarningsSection'
export default function page() {
  return (
    <div> 
      <Herobanner/>
      <SolarOverview/> 
      <WhyUsSection/>
      <DocumentChecklistSection/>
      <PartnerEarningsSection/>
    </div>
  )
}
