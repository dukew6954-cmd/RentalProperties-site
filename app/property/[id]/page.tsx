'use client'

import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getPropertyById, Property } from '@/data/properties'
import DatePicker from '@/components/DatePicker'
import Navbar from '@/components/Navbar'

export default function PropertyDetailPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const propertyId = Number(params.id)
  
  const [property, setProperty] = useState<Property | undefined>(undefined)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [localCheckIn, setLocalCheckIn] = useState('')
  const [localCheckOut, setLocalCheckOut] = useState('')
  const [localGuests, setLocalGuests] = useState('1')
  const [showGuestsDropdown, setShowGuestsDropdown] = useState(false)
  const guestsRef = useRef<HTMLDivElement>(null)

  // Generate multiple images for the slideshow
  const propertyImages = useMemo(() => {
    if (!property) return []
    // Create an array of images - using the main image and generating variations
    const baseImage = property.image
    const images = [baseImage]
    
    // Generate additional images based on property type/location
    const imageVariations = [
      baseImage.replace('w=800', 'w=800').replace('q=80', 'q=80&auto=format&fit=crop'),
      baseImage.replace('w=800', 'w=800').replace('q=80', 'q=80&auto=format&fit=crop&w=801'),
      baseImage.replace('w=800', 'w=800').replace('q=80', 'q=80&auto=format&fit=crop&w=802'),
      baseImage.replace('w=800', 'w=800').replace('q=80', 'q=80&auto=format&fit=crop&w=803'),
    ]
    
    // Use the main image plus 4 variations
    return [baseImage, ...imageVariations.slice(0, 4)]
  }, [property])

  useEffect(() => {
    const propertyData = getPropertyById(propertyId)
    setProperty(propertyData)
    
    const checkIn = searchParams.get('checkIn') || ''
    const checkOut = searchParams.get('checkOut') || ''
    const guests = searchParams.get('guests') || '1'
    
    setLocalCheckIn(checkIn)
    setLocalCheckOut(checkOut)
    setLocalGuests(guests)
  }, [propertyId, searchParams])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (guestsRef.current && !guestsRef.current.contains(event.target as Node)) {
        setShowGuestsDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleDateChange = (type: 'checkIn' | 'checkOut', value: string) => {
    if (type === 'checkIn') {
      setLocalCheckIn(value)
    } else {
      setLocalCheckOut(value)
    }

    const params = new URLSearchParams()
    if (type === 'checkIn') {
      params.set('checkIn', value)
      if (localCheckOut) params.set('checkOut', localCheckOut)
    } else {
      if (localCheckIn) params.set('checkIn', localCheckIn)
      params.set('checkOut', value)
    }
    if (localGuests) params.set('guests', localGuests)
    
    router.push(`/property/${propertyId}?${params.toString()}`, { scroll: false })
  }

  const handleGuestsChange = (guests: string) => {
    setLocalGuests(guests)
    const params = new URLSearchParams()
    if (localCheckIn) params.set('checkIn', localCheckIn)
    if (localCheckOut) params.set('checkOut', localCheckOut)
    params.set('guests', guests)
    router.push(`/property/${propertyId}?${params.toString()}`, { scroll: false })
  }

  const nights = useMemo(() => {
    if (!localCheckIn || !localCheckOut) return 0
    const checkInDate = new Date(localCheckIn)
    const checkOutDate = new Date(localCheckOut)
    const diffTime = checkOutDate.getTime() - checkInDate.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }, [localCheckIn, localCheckOut])

  const priceBreakdown = useMemo(() => {
    if (!property || nights === 0) return null
    
    const basePrice = property.price * nights
    const cleaningFee = Math.round(basePrice * 0.3)
    const serviceFee = Math.round(basePrice * 0.14)
    const subtotal = basePrice + cleaningFee + serviceFee
    const taxes = Math.round(subtotal * 0.1)
    const total = subtotal + taxes
    const securityDeposit = property.price * 2

    return {
      basePrice,
      cleaningFee,
      serviceFee,
      subtotal,
      taxes,
      total,
      securityDeposit,
    }
  }, [property, nights])

  if (!property) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-24">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-secondary mb-4">Property Not Found</h1>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all"
            >
              Go Home
            </button>
          </div>
        </div>
      </>
    )
  }

  const guestOptions = Array.from({ length: 16 }, (_, i) => i + 1)

  return (
    <>
      <Navbar />
      <div className="pt-24 min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h1 className="text-4xl font-bold text-secondary mb-2">{property.name}</h1>
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="font-semibold">{property.rating}</span>
                </div>
                <span className="text-gray-600">•</span>
                <span className="text-gray-600">{property.location}</span>
              </div>

              <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden mb-4 group">
                <div className="relative w-full h-full">
                  <motion.img
                    key={currentImageIndex}
                    src={propertyImages[currentImageIndex]}
                    alt={`${property.name} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  {property.badge && (
                    <div className="absolute top-4 left-4 bg-primary text-white px-4 py-2 rounded-full text-sm font-semibold z-10">
                      {property.badge}
                    </div>
                  )}
                  
                  {/* Navigation Arrows */}
                  {propertyImages.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? propertyImages.length - 1 : prev - 1))}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        aria-label="Previous image"
                      >
                        <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex((prev) => (prev === propertyImages.length - 1 ? 0 : prev + 1))}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        aria-label="Next image"
                      >
                        <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </>
                  )}

                  {/* Image Counter */}
                  {propertyImages.length > 1 && (
                    <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {currentImageIndex + 1} / {propertyImages.length}
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Navigation */}
              {propertyImages.length > 1 && (
                <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                  {propertyImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        currentImageIndex === index
                          ? 'border-primary ring-2 ring-primary/50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="mb-8">
                <h2 className="text-2xl font-bold text-secondary mb-4">About this place</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  {property.description || 'A beautiful property perfect for your next getaway.'}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                  {property.bedrooms && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="font-semibold">{property.bedrooms}</span>
                      </div>
                      <p className="text-sm text-gray-500">Bedrooms</p>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                        </svg>
                        <span className="font-semibold">{property.bathrooms}</span>
                      </div>
                      <p className="text-sm text-gray-500">Bathrooms</p>
                    </div>
                  )}
                  {property.guests && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="font-semibold">{property.guests}</span>
                      </div>
                      <p className="text-sm text-gray-500">Guests</p>
                    </div>
                  )}
                  {property.propertyType && (
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="font-semibold">{property.propertyType}</span>
                      </div>
                      <p className="text-sm text-gray-500">Type</p>
                    </div>
                  )}
                </div>

                {property.amenities && property.amenities.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-secondary mb-4">Amenities</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {property.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-2 text-gray-700">
                          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 shadow-lg">
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-3xl font-bold text-secondary">${property.price}</span>
                      <span className="text-gray-600">/night</span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Check-in</label>
                        <DatePicker
                          value={localCheckIn}
                          onChange={(value) => handleDateChange('checkIn', value)}
                          placeholder="Add date"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Check-out</label>
                        <DatePicker
                          value={localCheckOut}
                          onChange={(value) => handleDateChange('checkOut', value)}
                          placeholder="Add date"
                          minDate={localCheckIn ? new Date(new Date(localCheckIn).getTime() + 24 * 60 * 60 * 1000) : undefined}
                        />
                      </div>

                      <div ref={guestsRef} className="relative">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Guests</label>
                        <div
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl cursor-pointer flex items-center justify-between"
                          onClick={() => setShowGuestsDropdown(!showGuestsDropdown)}
                        >
                          <span className="text-secondary">{localGuests} {localGuests === '1' ? 'guest' : 'guests'}</span>
                          <svg className={`w-4 h-4 text-gray-400 transition-transform ${showGuestsDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        {showGuestsDropdown && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-64 overflow-y-auto">
                            {guestOptions.map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => {
                                  handleGuestsChange(num.toString())
                                  setShowGuestsDropdown(false)
                                }}
                                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center justify-between border-b border-gray-100 last:border-b-0 ${
                                  localGuests === num.toString() ? 'bg-primary/5' : ''
                                }`}
                              >
                                <span className="text-base font-medium text-secondary">
                                  {num} {num === 1 ? 'guest' : 'guests'}
                                </span>
                                {localGuests === num.toString() && (
                                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {priceBreakdown && (
                    <div className="mb-6 pt-6 border-t border-gray-200">
                      <h3 className="font-semibold text-secondary mb-4">Price details</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">${property.price} × {nights} {nights === 1 ? 'night' : 'nights'}</span>
                          <span className="font-medium">${priceBreakdown.basePrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Cleaning fee</span>
                          <span className="font-medium">${priceBreakdown.cleaningFee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Service fee</span>
                          <span className="font-medium">${priceBreakdown.serviceFee.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Taxes</span>
                          <span className="font-medium">${priceBreakdown.taxes.toLocaleString()}</span>
                        </div>
                        <div className="pt-3 border-t border-gray-200 flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span>${priceBreakdown.total.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (localCheckIn && localCheckOut) {
                        router.push(`/booking/${property.id}?checkIn=${localCheckIn}&checkOut=${localCheckOut}&guests=${localGuests}`)
                      }
                    }}
                    disabled={!localCheckIn || !localCheckOut}
                    className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
                      localCheckIn && localCheckOut
                        ? 'bg-primary text-white hover:bg-primary/90 shadow-lg hover:shadow-xl transform hover:scale-105'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {localCheckIn && localCheckOut ? 'Reserve' : 'Select dates to reserve'}
                  </button>

                  {priceBreakdown && (
                    <p className="text-center text-sm text-gray-600 mt-4">
                      You won't be charged yet
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
