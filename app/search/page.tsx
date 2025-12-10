'use client'

import { Suspense, useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { allProperties, Property } from '@/data/properties'
import PropertyCard from '@/components/PropertyCard'
import PropertyMap from '@/components/PropertyMap'
import Filters, { FilterState } from '@/components/Filters'
import DatePicker from '@/components/DatePicker'
import Navbar from '@/components/Navbar'

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [activeFilters, setActiveFilters] = useState<FilterState>({
    priceRange: [0, 1000],
    propertyType: [],
    amenities: [],
  })
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const [searchLocation, setSearchLocation] = useState('')
  const [searchCheckIn, setSearchCheckIn] = useState('')
  const [searchCheckOut, setSearchCheckOut] = useState('')
  const [searchGuests, setSearchGuests] = useState('1')
  const [showGuestsDropdown, setShowGuestsDropdown] = useState(false)
  const guestsRef = useRef<HTMLDivElement>(null)

  const location = searchParams.get('location') || ''
  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''
  const guests = searchParams.get('guests') || '1'

  useEffect(() => {
    let filtered = allProperties

    if (location) {
      filtered = filtered.filter(p =>
        p.location.toLowerCase().includes(location.toLowerCase())
      )
    }

    if (activeFilters.priceRange[0] > 0 || activeFilters.priceRange[1] < 1000) {
      filtered = filtered.filter(p =>
        p.price >= activeFilters.priceRange[0] && p.price <= activeFilters.priceRange[1]
      )
    }

    if (activeFilters.propertyType.length > 0) {
      filtered = filtered.filter(p =>
        p.propertyType && activeFilters.propertyType.includes(p.propertyType)
      )
    }

    if (activeFilters.amenities.length > 0) {
      filtered = filtered.filter(p =>
        p.amenities && activeFilters.amenities.some(a => p.amenities!.includes(a))
      )
    }

    setProperties(filtered)
  }, [location, activeFilters])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (guestsRef.current && !guestsRef.current.contains(event.target as Node)) {
        setShowGuestsDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleViewDetails = (property: Property) => {
    router.push(`/property/${property.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)
  }

  const handleFilterApply = (filters: FilterState) => {
    setActiveFilters(filters)
  }

  const handleClearFilters = () => {
    setActiveFilters({
      priceRange: [0, 1000],
      propertyType: [],
      amenities: [],
    })
  }

  const activeFilterCount = activeFilters.propertyType.length + activeFilters.amenities.length + (activeFilters.priceRange[0] > 0 || activeFilters.priceRange[1] < 1000 ? 1 : 0)

  const handleNewSearch = () => {
    setSearchLocation(location)
    setSearchCheckIn(checkIn)
    setSearchCheckOut(checkOut)
    setSearchGuests(guests)
    setIsSearchModalOpen(true)
  }

  const handleSearchSubmit = () => {
    const params = new URLSearchParams()
    if (searchLocation) params.set('location', searchLocation)
    if (searchCheckIn) params.set('checkIn', searchCheckIn)
    if (searchCheckOut) params.set('checkOut', searchCheckOut)
    if (searchGuests) params.set('guests', searchGuests)
    router.push(`/search?${params.toString()}`)
    setIsSearchModalOpen(false)
  }

  const guestOptions = Array.from({ length: 16 }, (_, i) => i + 1)

  return (
    <>
      <Navbar />
      <div className="pt-24 min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-secondary mb-2">
                {location ? `Properties in ${location}` : 'All Properties'}
              </h1>
              <p className="text-gray-600">
                {properties.length} {properties.length === 1 ? 'property' : 'properties'} found
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsFiltersOpen(true)}
                className="px-6 py-3 bg-white border-2 border-gray-300 rounded-xl font-semibold text-secondary hover:bg-gray-50 transition-all flex items-center gap-2 relative"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
                {activeFilterCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <button
                onClick={handleNewSearch}
                className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all"
              >
                New Search
              </button>
            </div>
          </div>

          {(checkIn || checkOut) && (
            <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-600">
              {checkIn && (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Check-in: {new Date(checkIn).toLocaleDateString()}
                </span>
              )}
              {checkOut && (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Check-out: {new Date(checkOut).toLocaleDateString()}
                </span>
              )}
              {guests && (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {guests} {guests === '1' ? 'guest' : 'guests'}
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {properties.length > 0 ? (
                properties.map((property, index) => (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    onClick={() => setSelectedProperty(property)}
                  >
                    <PropertyCard
                      property={property}
                      index={index}
                      isInView={true}
                      onViewDetails={handleViewDetails}
                    />
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">No properties found matching your criteria.</p>
                  <button
                    onClick={handleClearFilters}
                    className="mt-4 px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 h-[calc(100vh-8rem)]">
                <PropertyMap
                  properties={properties}
                  selectedProperty={selectedProperty}
                  onPropertyClick={handleViewDetails}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Filters
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        onApply={handleFilterApply}
        activeFilters={activeFilters}
      />

      <AnimatePresence>
        {isSearchModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setIsSearchModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="relative bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 px-8 py-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold text-secondary mb-1">Search Properties</h2>
                      <p className="text-gray-600 text-sm">Find your perfect vacation rental</p>
                    </div>
                    <button
                      onClick={() => setIsSearchModalOpen(false)}
                      className="p-2 hover:bg-white/80 rounded-full transition-colors"
                    >
                      <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Location */}
                    <div className="md:col-span-2 lg:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Location
                      </label>
                      <input
                        type="text"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        placeholder="Where are you going?"
                        className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-base"
                      />
                    </div>

                    {/* Check-in */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Check-in
                      </label>
                      <div className="border-2 border-gray-300 rounded-xl px-4 py-4 hover:border-primary transition-colors">
                        <DatePicker
                          value={searchCheckIn}
                          onChange={setSearchCheckIn}
                          placeholder="Add dates"
                        />
                      </div>
                    </div>

                    {/* Check-out */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Check-out
                      </label>
                      <div className="border-2 border-gray-300 rounded-xl px-4 py-4 hover:border-primary transition-colors">
                        <DatePicker
                          value={searchCheckOut}
                          onChange={setSearchCheckOut}
                          placeholder="Add dates"
                          minDate={searchCheckIn ? new Date(new Date(searchCheckIn).getTime() + 24 * 60 * 60 * 1000) : undefined}
                        />
                      </div>
                    </div>

                    {/* Guests */}
                    <div ref={guestsRef} className="md:col-span-2 lg:col-span-1">
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Guests
                      </label>
                      <div
                        className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl cursor-pointer flex items-center justify-between hover:border-primary transition-colors"
                        onClick={() => setShowGuestsDropdown(!showGuestsDropdown)}
                      >
                        <span className="text-secondary font-medium">{searchGuests} {searchGuests === '1' ? 'guest' : 'guests'}</span>
                        <svg className={`w-5 h-5 text-gray-400 transition-transform ${showGuestsDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      {showGuestsDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-64 overflow-y-auto"
                        >
                          {guestOptions.map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => {
                                setSearchGuests(num.toString())
                                setShowGuestsDropdown(false)
                              }}
                              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center justify-between border-b border-gray-100 last:border-b-0 ${
                                searchGuests === num.toString() ? 'bg-primary/5' : ''
                              }`}
                            >
                              <span className="text-base font-medium text-secondary">
                                {num} {num === 1 ? 'guest' : 'guests'}
                              </span>
                              {searchGuests === num.toString() && (
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-8 py-6 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-4">
                  <button
                    onClick={() => setIsSearchModalOpen(false)}
                    className="px-6 py-3 border-2 border-gray-300 text-secondary font-semibold rounded-xl hover:bg-gray-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSearchSubmit}
                    className="flex-1 md:flex-none px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <span>Search</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-lg">Loading...</div></div>}>
      <SearchContent />
    </Suspense>
  )
}
