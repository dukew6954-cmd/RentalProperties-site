'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { Property } from '@/data/properties'

interface PropertyCardProps {
  property: Property
  index: number
  isInView: boolean
  onViewDetails?: (property: Property) => void
}

export default function PropertyCard({ property, index, isInView, onViewDetails }: PropertyCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {property.badge && (
        <div className="absolute top-4 left-4 z-10 bg-primary text-white px-3 py-1 rounded-full text-sm font-semibold">
          {property.badge}
        </div>
      )}
      <div className="relative h-64 overflow-hidden">
        <motion.div
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url(${property.image})` }}
          animate={isHovered ? { scale: 1.1 } : { scale: 1 }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-black/40 flex items-center justify-center"
        >
          <button
            onClick={() => onViewDetails?.(property)}
            className="bg-white text-primary px-6 py-3 rounded-lg font-semibold hover:bg-primary hover:text-white transition-colors"
          >
            View Details
          </button>
        </motion.div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-secondary mb-2">{property.name}</h3>
        <p className="text-gray-600 mb-3">{property.location}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-semibold">{property.rating}</span>
          </div>
          <div>
            <span className="text-2xl font-bold text-secondary">${property.price}</span>
            <span className="text-gray-600">/night</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
