'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import DatePicker from './DatePicker'

const popularLocations = [
  'Scottsdale, Arizona',
  'Tucson, Arizona',
  'Miami Beach, Florida',
  'Aspen, Colorado',
  'New York, New York',
  'Boston, Massachusetts',
  'Lake Tahoe, California',
  'Malibu, California',
  'San Francisco, California',
  'Los Angeles, California',
  'Seattle, Washington',
  'Austin, Texas',
  'Nashville, Tennessee',
  'Charleston, South Carolina',
  'Savannah, Georgia',
  'Portland, Oregon',
  'Denver, Colorado',
  'Chicago, Illinois',
  'Las Vegas, Nevada',
  'Phoenix, Arizona',
]

export default function Hero() {
  const router = useRouter()
  const [location, setLocation] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('1')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showGuestsDropdown, setShowGuestsDropdown] = useState(false)
  const [filteredLocations, setFilteredLocations] = useState<string[]>([])
  const locationInputRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (location.trim()) {
      const filtered = popularLocations.filter(loc =>
        loc.toLowerCase().includes(location.toLowerCase())
      )
      setFilteredLocations(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setFilteredLocations([])
      setShowSuggestions(false)
    }
  }, [location])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationInputRef.current && !locationInputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
      if (guestsRef.current && !guestsRef.current.contains(event.target as Node)) {
        setShowGuestsDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLocationSelect = (selectedLocation: string) => {
    setLocation(selectedLocation)
    setShowSuggestions(false)
  }

  const handleGuestSelect = (numGuests: string) => {
    setGuests(numGuests)
    setShowGuestsDropdown(false)
  }

  const guestOptions = Array.from({ length: 16 }, (_, i) => i + 1)

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (location) params.set('location', location)
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    if (guests) params.set('guests', guests)
    
    router.push(`/search?${params.toString()}`)
  }

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <motion.div
        className="absolute inset-0 z-0"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      >
        <div
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-black/50" />
      </motion.div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4">
            Find Your Perfect Stay
          </h1>
          <p className="text-xl md:text-2xl text-white/90">
            Handpicked homes for every journey
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="bg-white rounded-2xl shadow-2xl max-w-6xl mx-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div ref={locationInputRef} className="relative p-4 md:p-6 hover:bg-gray-50 transition-colors cursor-pointer group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Location
              </label>
              <div className="flex items-center gap-3">
                <div className="text-gray-400 group-hover:text-primary transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Where are you going?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onFocus={() => {
                    if (filteredLocations.length > 0) {
                      setShowSuggestions(true)
                    }
                  }}
                  className="flex-1 text-base font-medium text-secondary placeholder-gray-400 bg-transparent border-none outline-none focus:outline-none"
                />
              </div>
              
              <AnimatePresence>
                {showSuggestions && filteredLocations.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-64 overflow-y-auto"
                  >
                    {filteredLocations.map((loc, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleLocationSelect(loc)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center gap-3 border-b border-gray-100 last:border-b-0"
                      >
                        <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-base font-medium text-secondary">{loc}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-4 md:p-6 hover:bg-gray-50 transition-colors group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Check-in
              </label>
              <DatePicker
                value={checkIn}
                onChange={setCheckIn}
                placeholder="Add dates"
              />
            </div>

            <div className="p-4 md:p-6 hover:bg-gray-50 transition-colors group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Check-out
              </label>
              <DatePicker
                value={checkOut}
                onChange={setCheckOut}
                placeholder="Add dates"
                minDate={checkIn ? new Date(new Date(checkIn).getTime() + 24 * 60 * 60 * 1000) : undefined}
              />
            </div>

            <div ref={guestsRef} className="relative p-4 md:p-6 hover:bg-gray-50 transition-colors cursor-pointer group">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Guests
              </label>
              <div 
                className="flex items-center gap-3"
                onClick={() => setShowGuestsDropdown(!showGuestsDropdown)}
              >
                <div className="text-gray-400 group-hover:text-primary transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  {guests ? (
                    <span className="text-base font-medium text-secondary">{guests} {guests === '1' ? 'guest' : 'guests'}</span>
                  ) : (
                    <span className="text-gray-400 text-base">Add guests</span>
                  )}
                </div>
                <svg 
                  className={`w-4 h-4 text-gray-400 transition-transform ${showGuestsDropdown ? 'rotate-180' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              <AnimatePresence>
                {showGuestsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50 max-h-64 overflow-y-auto"
                  >
                    {guestOptions.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleGuestSelect(num.toString())}
                        className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center gap-3 border-b border-gray-100 last:border-b-0 ${
                          guests === num.toString() ? 'bg-primary/5' : ''
                        }`}
                      >
                        <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-base font-medium text-secondary">
                          {num} {num === 1 ? 'guest' : 'guests'}
                        </span>
                        {guests === num.toString() && (
                          <svg className="w-5 h-5 text-primary ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-4 md:p-6 flex items-end">
              <button 
                onClick={handleSearch}
                className="w-full md:w-auto px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span>Search</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
