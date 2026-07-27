import React from 'react'
import PoolHeroBaneer from '../../../Component/Pool/PoolHeroBaneer'
import PoolExperience from '../../../Component/Pool/PoolExperience'
import PoolFacilities from '../../../Component/Pool/PoolFacilities'
import PoolGalleryDining from '../../../Component/Pool/PoolGalleryDining'
import PoolEventsAndPackages from '../../../Component/Pool/PoolEventsAndPackages'
import ReviewSection from '../../../Component/Boxes/ReviewSection'


export default function page() {
  return (
    <>
      <PoolHeroBaneer/>
      <PoolExperience/>
      <PoolFacilities/>
      <PoolGalleryDining/>
      <PoolEventsAndPackages/>
      <ReviewSection/>
    </>
  )
}