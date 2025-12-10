'use client'

import { motion, useInView } from 'framer-motion'
import { useRef, useState, useEffect, ReactElement } from 'react'
import { useRouter } from 'next/navigation'

interface FeaturedDestinationsProps {
  onCategoryClick?: (category: {
    propertyType?: string[]
    amenities?: string[]
  }) => void
}

interface Destination {
  name: string
  location: string
  image: string
  searchQuery: string
}

const destinations: Destination[] = [
  { 
    name: 'Scottsdale',
    location: 'Arizona',
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&q=80',
    searchQuery: 'Scottsdale, Arizona'
  },
  { 
    name: 'Tucson',
    location: 'Arizona',
    image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
    searchQuery: 'Tucson, Arizona'
  },
  { 
    name: 'Miami Beach',
    location: 'Florida',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    searchQuery: 'Miami Beach, Florida'
  },
  { 
    name: 'Aspen',
    location: 'Colorado',
    image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80',
    searchQuery: 'Aspen, Colorado'
  },
  { 
    name: 'New York',
    location: 'New York',
    image: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80',
    searchQuery: 'New York, New York'
  },
  { 
    name: 'Boston',
    location: 'Massachusetts',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    searchQuery: 'Boston, Massachusetts'
  },
]

export default function FeaturedDestinations({ onCategoryClick }: FeaturedDestinationsProps) {
  const ref = useRef(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const router = useRouter()
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScrollability = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  useEffect(() => {
    checkScrollability()
    const container = scrollContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollability)
      window.addEventListener('resize', checkScrollability)
      return () => {
        container.removeEventListener('scroll', checkScrollability)
        window.removeEventListener('resize', checkScrollability)
      }
    }
  }, [destinations])

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.8
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  const handleCategoryClick = (destination: Destination) => {
    router.push(`/search?location=${encodeURIComponent(destination.searchQuery)}`)
  }

  return (
    <section id="destinations" ref={ref} className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-secondary mb-4">
            Popular destinations for you
          </h2>
          <p className="text-lg text-gray-600">
            Discover unique stays in these amazing cities
          </p>
        </motion.div>

        <div className="relative">
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all hover:scale-110 hidden md:flex items-center justify-center"
              aria-label="Scroll left"
            >
              <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all hover:scale-110 hidden md:flex items-center justify-center"
              aria-label="Scroll right"
            >
              <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {destinations.map((destination, index) => (
              <motion.div
                key={destination.name}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative h-64 w-80 flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => handleCategoryClick(destination)}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url(${destination.image})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-colors" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors">
                    {destination.name}
                  </h3>
                  <p className="text-white/90 text-sm mt-1">
                    {destination.location}
                  </p>
                  <p className="text-white/80 text-xs mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to explore →
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
