'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useRouter } from 'next/navigation'

interface Article {
  id: number
  title: string
  excerpt: string
  image: string
  category: string
  readTime: string
  date: string
}

const articles: Article[] = [
  {
    id: 1,
    title: 'Top 10 Hidden Gems in Arizona Desert',
    excerpt: 'Discover secluded desert retreats and stunning landscapes that will take your breath away.',
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&q=80',
    category: 'Destinations',
    readTime: '5 min read',
    date: 'March 15, 2024',
  },
  {
    id: 2,
    title: 'Your Guide to Beachfront Vacation Rentals',
    excerpt: 'Everything you need to know about finding the perfect beachfront property for your next getaway.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    category: 'Tips',
    readTime: '7 min read',
    date: 'March 10, 2024',
  },
  {
    id: 3,
    title: 'Mountain Cabins: A Complete Planning Guide',
    excerpt: 'From packing essentials to choosing the right location, plan your perfect mountain escape.',
    image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80',
    category: 'Guides',
    readTime: '6 min read',
    date: 'March 5, 2024',
  },
  {
    id: 4,
    title: 'Lakeside Living: Best Properties for Water Activities',
    excerpt: 'Explore the best lakeside rentals perfect for fishing, boating, and water sports enthusiasts.',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    category: 'Destinations',
    readTime: '4 min read',
    date: 'February 28, 2024',
  },
  {
    id: 5,
    title: 'Pet-Friendly Travel: Finding the Perfect Stay',
    excerpt: 'Tips and tricks for traveling with your furry friends and finding accommodations that welcome pets.',
    image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80',
    category: 'Tips',
    readTime: '5 min read',
    date: 'February 22, 2024',
  },
  {
    id: 6,
    title: 'Luxury Villa Rentals: What to Expect',
    excerpt: 'A comprehensive guide to luxury villa rentals and how to make the most of your premium stay.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
    category: 'Guides',
    readTime: '8 min read',
    date: 'February 18, 2024',
  },
]

export default function TravelInspiration() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const router = useRouter()

  const handleArticleClick = (article: Article) => {
    console.log('Navigate to article:', article.id)
  }

  return (
    <section ref={ref} className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-secondary mb-4">
            Travel inspiration & tips
          </h2>
          <p className="text-lg text-gray-600">
            Discover guides, destination insights, and expert advice for your next adventure
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleArticleClick(article)}
            >
              <div className="relative h-56 overflow-hidden">
                <motion.div
                  className="w-full h-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${article.image})` }}
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-primary px-3 py-1 rounded-full text-xs font-semibold">
                    {article.category}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-2 text-white/90 text-xs">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{article.readTime}</span>
                    <span className="mx-1">•</span>
                    <span>{article.date}</span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-secondary mb-3 group-hover:text-primary transition-colors line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed line-clamp-2 mb-4">
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-2 text-primary font-semibold text-sm group-hover:gap-3 transition-all">
                  <span>Read more</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
