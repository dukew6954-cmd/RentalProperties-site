'use client'

import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import BestHomesTucson from '@/components/BestHomesTucson'
import FeaturedProperties from '@/components/FeaturedProperties'
import FeaturedDestinations from '@/components/FeaturedDestinations'
import HowItWorks from '@/components/HowItWorks'
import Testimonials from '@/components/Testimonials'
import TravelInspiration from '@/components/TravelInspiration'
import Newsletter from '@/components/Newsletter'
import Footer from '@/components/Footer'
import { Property } from '@/data/properties'

export default function Home() {
  const router = useRouter()

  const handleViewDetails = (property: Property) => {
    router.push(`/property/${property.id}`)
  }

  return (
    <>
      <Navbar />
      <Hero />
      <BestHomesTucson onViewDetails={handleViewDetails} />
      <FeaturedProperties />
      <FeaturedDestinations />
      <HowItWorks />
      <Testimonials />
      <TravelInspiration />
      <Newsletter />
      <Footer />
    </>
  )
}
