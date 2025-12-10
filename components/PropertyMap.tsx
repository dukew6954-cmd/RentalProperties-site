'use client'

import { useEffect, useRef, useState } from 'react'
import { Property } from '@/data/properties'

interface PropertyMapProps {
  properties: Property[]
  selectedProperty?: Property | null
  onPropertyClick?: (property: Property) => void
}

export default function PropertyMap({ properties, selectedProperty, onPropertyClick }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return

    const loadLeaflet = async () => {
      if (window.L) {
        setIsLoaded(true)
        return
      }

      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)

      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => {
        setIsLoaded(true)
      }
      document.body.appendChild(script)
    }

    loadLeaflet()
  }, [])

  useEffect(() => {
    if (!isLoaded || !window.L || !mapRef.current) return

    const L = window.L

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([33.4942, -111.9261], 11)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)
    }

    const map = mapInstanceRef.current

    markersRef.current.forEach(marker => {
      map.removeLayer(marker)
    })
    markersRef.current = []

    properties.forEach(property => {
      if (!property.latitude || !property.longitude) return

      const isSelected = selectedProperty?.id === property.id

      const pinColor = isSelected ? '#dc2626' : '#059669'
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            position: relative;
            display: inline-block;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
          ">
            <svg width="40" height="50" viewBox="0 0 40 50" style="display: block;">
              <path d="M20 0 C12 0 6 6 6 14 C6 22 20 40 20 40 C20 40 34 22 34 14 C34 6 28 0 20 0 Z" 
                    fill="${pinColor}" 
                    stroke="white" 
                    stroke-width="2"/>
              <text x="20" y="22" 
                    text-anchor="middle" 
                    fill="white" 
                    font-size="11" 
                    font-weight="bold"
                    style="pointer-events: none;">
                $${property.price}
              </text>
            </svg>
          </div>
        `,
        iconSize: [40, 50],
        iconAnchor: [20, 50],
      })

      const marker = L.marker([property.latitude, property.longitude], { icon: customIcon })
        .addTo(map)

      const popup = L.popup({
        maxWidth: 300,
        className: 'property-popup',
      }).setContent(`
        <div style="padding: 0;">
          <img src="${property.image}" alt="${property.name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px 8px 0 0;" />
          <div style="padding: 12px;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1f2937;">${property.name}</h3>
            <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280;">${property.location}</p>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
              <span style="color: #fbbf24;">★</span>
              <span style="font-weight: 600; color: #1f2937;">${property.rating}</span>
              <span style="color: #1f2937; font-weight: bold; margin-left: auto;">$${property.price}<span style="font-weight: normal; color: #6b7280;">/night</span></span>
            </div>
            <button 
              id="view-details-${property.id}"
              style="
                width: 100%;
                padding: 10px;
                background: #059669;
                color: white;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                font-size: 14px;
              "
              onmouseover="this.style.background='#047857'"
              onmouseout="this.style.background='#059669'"
            >
              View Details
            </button>
          </div>
        </div>
      `)

      marker.bindPopup(popup)

      marker.on('popupopen', () => {
        setTimeout(() => {
          const button = document.getElementById(`view-details-${property.id}`)
          if (button) {
            button.addEventListener('click', () => {
              if (onPropertyClick) {
                onPropertyClick(property)
              }
            })
          }
        }, 100)
      })

      markersRef.current.push(marker)
    })

    if (selectedProperty && selectedProperty.latitude && selectedProperty.longitude) {
      map.setView([selectedProperty.latitude, selectedProperty.longitude], 13, { animate: true })
    } else if (properties.length > 0 && properties[0].latitude && properties[0].longitude) {
      const bounds = L.latLngBounds(
        properties.map(p => [p.latitude!, p.longitude!] as [number, number])
      )
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [isLoaded, properties, selectedProperty, onPropertyClick])

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-2xl overflow-hidden"
      style={{ minHeight: '400px' }}
    />
  )
}

declare global {
  interface Window {
    L: any
  }
}
