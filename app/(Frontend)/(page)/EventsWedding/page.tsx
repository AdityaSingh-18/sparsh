import React from 'react'
import WeddingHero from '../../../Component/Wedding/WeddingHero'
import EventCategories from '../../../Component/Wedding/EventCategories'
import StunningVenues from '../../../Component/Wedding/StunningVenues'
import EventPlanningProcess from '../../../Component/Wedding/EventPlanningProcess'
import EventGallery from '@/app/Component/Wedding/EventGallery'
import ReviewSection from '../../../Component/Boxes/ReviewSection'
export default function page() {
  return (
    <>
    <WeddingHero/>
    <EventCategories/>
    <StunningVenues/>
    <EventPlanningProcess/>
    <EventGallery/>
    <ReviewSection/>
    </>
  )
}
