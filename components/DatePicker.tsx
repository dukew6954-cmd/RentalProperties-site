'use client'

import { useState, useEffect, useRef } from 'react'

interface DatePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minDate?: Date
}

export default function DatePicker({ value, onChange, placeholder = 'Add date', minDate }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const calendarRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLDivElement>(null)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const formatDate = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return ''
    const [year, month, day] = dateString.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const handleDateClick = (date: Date) => {
    if (date < today) return
    if (minDate && date < minDate) return
    
    const dateString = formatDate(date)
    onChange(dateString)
    setIsOpen(false)
  }

  const isDateDisabled = (date: Date) => {
    return date < today || (minDate && date < minDate)
  }

  const isDateSelected = (date: Date) => {
    if (!value) return false
    const [year, month, day] = value.split('-').map(Number)
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      
      if (
        calendarRef.current && 
        !calendarRef.current.contains(target) &&
        inputRef.current &&
        !inputRef.current.contains(target)
      ) {
        setIsOpen(false)
      }
    }

    // Use capture phase to catch clicks before they bubble
    document.addEventListener('mousedown', handleClickOutside, true)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && calendarRef.current && inputRef.current) {
      const updatePosition = () => {
        if (!calendarRef.current || !inputRef.current) return
        
        const inputRect = inputRef.current.getBoundingClientRect()
        const calendar = calendarRef.current
        const calendarRect = calendar.getBoundingClientRect()
        
        // Check if calendar fits below, if not show above
        const spaceBelow = window.innerHeight - inputRect.bottom
        const spaceAbove = inputRect.top
        
        if (spaceBelow < calendarRect.height && spaceAbove > calendarRect.height) {
          calendar.style.top = 'auto'
          calendar.style.bottom = `${inputRect.height + 8}px`
        } else {
          calendar.style.top = `${inputRect.height + 8}px`
          calendar.style.bottom = 'auto'
        }
        
        // Adjust horizontal position if needed
        if (inputRect.left + calendarRect.width > window.innerWidth) {
          calendar.style.left = 'auto'
          calendar.style.right = '0'
        } else {
          calendar.style.left = '0'
          calendar.style.right = 'auto'
        }
      }
      
      const handleScroll = () => {
        setIsOpen(false)
      }
      
      updatePosition()
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', handleScroll, true)
      window.addEventListener('wheel', handleScroll, { passive: true })
      
      return () => {
        window.removeEventListener('resize', updatePosition)
        window.removeEventListener('scroll', handleScroll, true)
        window.removeEventListener('wheel', handleScroll)
      }
    }
  }, [isOpen])

  const days = getDaysInMonth(currentMonth)
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsOpen(!isOpen)
  }

  return (
    <div className="relative w-full">
      <div
        ref={inputRef}
        onClick={handleInputClick}
        className="cursor-pointer text-base font-medium text-secondary"
      >
        {value ? formatDisplayDate(value) : <span className="text-gray-400">{placeholder}</span>}
      </div>

      {isOpen && (
        <div
          ref={calendarRef}
          className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-50"
          style={{
            minWidth: '320px',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                navigateMonth('prev')
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h3 className="font-semibold text-secondary">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                navigateMonth('next')
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-xs font-semibold text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => {
              if (!date) {
                return <div key={index} className="aspect-square" />
              }
              
              const disabled = isDateDisabled(date)
              const selected = isDateSelected(date)
              
              return (
                <button
                  key={date.getTime()}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    if (!disabled) handleDateClick(date)
                  }}
                  disabled={disabled}
                  className={`
                    aspect-square flex items-center justify-center text-sm rounded-lg transition-all
                    ${disabled 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : selected
                      ? 'bg-primary text-white font-semibold'
                      : 'text-secondary hover:bg-gray-100'
                    }
                  `}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
