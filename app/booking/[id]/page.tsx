'use client'

import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getPropertyById } from '@/data/properties'
import Navbar from '@/components/Navbar'

export default function BookingPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const propertyId = Number(params.id)

  const [step, setStep] = useState(1)
  const [property, setProperty] = useState<any>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [agreedToRules, setAgreedToRules] = useState(false)
  const [agreedToPolicies, setAgreedToPolicies] = useState(false)

  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''
  const guests = searchParams.get('guests') || '1'

  useEffect(() => {
    const propertyData = getPropertyById(propertyId)
    setProperty(propertyData)
  }, [propertyId])

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const diffTime = checkOutDate.getTime() - checkInDate.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }, [checkIn, checkOut])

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

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address'
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^[\d\s\-\+\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    }
  }

  const handleConfirm = () => {
    if (agreedToRules && agreedToPolicies) {
      setStep(3)
      setTimeout(() => {
        router.push('/')
      }, 3000)
    }
  }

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

  return (
    <>
      <Navbar />
      <div className="pt-24 min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  1
                </div>
                <span className="font-semibold">Your Information</span>
              </div>
              <div className="flex-1 h-0.5 bg-gray-200">
                <div className={`h-full transition-all ${step >= 2 ? 'bg-primary' : ''}`} style={{ width: step >= 2 ? '100%' : '0%' }} />
              </div>
              <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  2
                </div>
                <span className="font-semibold">Confirm & Review</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-white rounded-2xl shadow-lg p-8"
                  >
                    <h2 className="text-2xl font-bold text-secondary mb-6">Your Information</h2>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">First Name *</label>
                          <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent ${
                              errors.firstName ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name *</label>
                          <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent ${
                              errors.lastName ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent ${
                            errors.email ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent ${
                            errors.phone ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Special Requests (Optional)</label>
                        <textarea
                          value={formData.specialRequests}
                          onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                          rows={4}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Any special requests or notes for your stay..."
                        />
                      </div>
                      <button
                        onClick={handleNext}
                        className="w-full px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all"
                      >
                        Continue
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-white rounded-2xl shadow-lg p-8"
                  >
                    <h2 className="text-2xl font-bold text-secondary mb-6">Confirm & Review</h2>
                    
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-secondary mb-4">Trip Summary</h3>
                        <div className="bg-gray-50 rounded-xl p-6 space-y-3">
                          <div className="flex items-center gap-4">
                            <img src={property.image} alt={property.name} className="w-24 h-24 rounded-xl object-cover" />
                            <div>
                              <h4 className="font-bold text-secondary">{property.name}</h4>
                              <p className="text-gray-600 text-sm">{property.location}</p>
                            </div>
                          </div>
                          <div className="pt-3 border-t border-gray-200 space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Check-in</span>
                              <span className="font-medium">{new Date(checkIn).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Check-out</span>
                              <span className="font-medium">{new Date(checkOut).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Guests</span>
                              <span className="font-medium">{guests} {guests === '1' ? 'guest' : 'guests'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Nights</span>
                              <span className="font-medium">{nights}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-secondary mb-4">Guest Information</h3>
                        <div className="bg-gray-50 rounded-xl p-6 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Name</span>
                            <span className="font-medium">{formData.firstName} {formData.lastName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Email</span>
                            <span className="font-medium">{formData.email}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Phone</span>
                            <span className="font-medium">{formData.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-secondary mb-4">Check-in Instructions</h3>
                        <div className="bg-gray-50 rounded-xl p-6 text-sm text-gray-700">
                          <p className="mb-2">Check-in time: 3:00 PM</p>
                          <p className="mb-2">Check-out time: 11:00 AM</p>
                          <p>You'll receive detailed check-in instructions via email 24 hours before your arrival.</p>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-secondary mb-4">Policies</h3>
                        <div className="space-y-4">
                          <div className="border-2 border-gray-200 rounded-xl p-6">
                            <h4 className="font-semibold text-secondary mb-2">Cancellation Policy</h4>
                            <p className="text-sm text-gray-700 mb-4">Free cancellation for 48 hours. After that, cancel before check-in and get a 50% refund, minus the service fee.</p>
                          </div>
                          <div className="border-2 border-gray-200 rounded-xl p-6">
                            <h4 className="font-semibold text-secondary mb-2">House Rules</h4>
                            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                              <li>No smoking</li>
                              <li>No parties or events</li>
                              <li>Check-in is anytime after 3:00 PM</li>
                              <li>Check-out is before 11:00 AM</li>
                            </ul>
                          </div>
                          <div className="border-2 border-gray-200 rounded-xl p-6">
                            <h4 className="font-semibold text-secondary mb-2">Security Deposit</h4>
                            <p className="text-sm text-gray-700">A security deposit of ${priceBreakdown?.securityDeposit.toLocaleString()} will be held but not charged unless there's damage.</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedToRules}
                            onChange={(e) => setAgreedToRules(e.target.checked)}
                            className="mt-1 w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                          />
                          <span className="text-sm text-gray-700">
                            I agree to the house rules and understand that I'm responsible for any damage during my stay.
                          </span>
                        </label>
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedToPolicies}
                            onChange={(e) => setAgreedToPolicies(e.target.checked)}
                            className="mt-1 w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                          />
                          <span className="text-sm text-gray-700">
                            I agree to the cancellation policy and understand the terms of this booking.
                          </span>
                        </label>
                      </div>

                      <button
                        onClick={handleConfirm}
                        disabled={!agreedToRules || !agreedToPolicies}
                        className={`w-full px-8 py-4 font-semibold rounded-xl transition-all ${
                          agreedToRules && agreedToPolicies
                            ? 'bg-primary text-white hover:bg-primary/90'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-2xl shadow-lg p-12 text-center"
                  >
                    <div className="mb-6">
                      <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h2 className="text-3xl font-bold text-secondary mb-2">Booking Confirmed!</h2>
                      <p className="text-gray-600">Your reservation has been successfully confirmed.</p>
                    </div>
                    <p className="text-sm text-gray-500">Redirecting to homepage...</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
                  <h3 className="font-semibold text-secondary mb-4">Price Summary</h3>
                  {priceBreakdown && (
                    <div className="space-y-3 text-sm mb-6">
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
