'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

export interface FilterState {
  priceRange: [number, number]
  propertyType: string[]
  amenities: string[]
}

interface FiltersProps {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: FilterState) => void
  activeFilters: FilterState
}

const propertyTypes = ['House', 'Apartment', 'Condo', 'Villa', 'Cabin']
const amenities = [
  'WiFi',
  'Kitchen',
  'Pool',
  'Hot Tub',
  'Fireplace',
  'Parking',
  'Air Conditioning',
  'Washer/Dryer',
  'Pet Friendly',
  'Beach Access',
  'Lake Access',
  'Mountain View',
  'Desert View',
  'City View',
  'Golf Course View',
]

export default function Filters({ isOpen, onClose, onApply, activeFilters }: FiltersProps) {
  const [priceRange, setPriceRange] = useState<[number, number]>(activeFilters.priceRange || [0, 1000])
  const [propertyType, setPropertyType] = useState<string[]>(activeFilters.propertyType || [])
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(activeFilters.amenities || [])

  const togglePropertyType = (type: string) => {
    setPropertyType(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
  }

  const handleApply = () => {
    onApply({
      priceRange,
      propertyType,
      amenities: selectedAmenities,
    })
    onClose()
  }

  const handleReset = () => {
    setPriceRange([0, 1000])
    setPropertyType([])
    setSelectedAmenities([])
    onApply({
      priceRange: [0, 1000],
      propertyType: [],
      amenities: [],
    })
  }

  const activeFilterCount = propertyType.length + selectedAmenities.length + (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-secondary">Filters</h2>
                {activeFilterCount > 0 && (
                  <span className="bg-primary text-white text-sm font-semibold px-2.5 py-0.5 rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-8">
              <div>
                <h3 className="text-lg font-semibold text-secondary mb-4">Price Range</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <label className="block text-sm text-gray-600 mb-2">Min Price</label>
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm text-gray-600 mb-2">Max Price</label>
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    ${priceRange[0]} - ${priceRange[1]} per night
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-secondary mb-4">Property Type</h3>
                <div className="flex flex-wrap gap-3">
                  {propertyTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => togglePropertyType(type)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        propertyType.includes(type)
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-secondary hover:bg-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-secondary mb-4">Amenities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {amenities.map((amenity) => (
                    <button
                      key={amenity}
                      onClick={() => toggleAmenity(amenity)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-left transition-all ${
                        selectedAmenities.includes(amenity)
                          ? 'bg-primary/10 text-primary border-2 border-primary'
                          : 'bg-gray-100 text-secondary hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      <svg
                        className={`w-5 h-5 ${selectedAmenities.includes(amenity) ? 'text-primary' : 'text-gray-400'}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        {selectedAmenities.includes(amenity) ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        )}
                      </svg>
                      <span className="text-sm font-medium">{amenity}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-secondary font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={handleApply}
                className="flex-1 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
