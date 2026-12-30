import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'

interface CategoryCardProps {
  category: Category
  className?: string
}

const TONE_BY_CATEGORY: Record<string, { bg: string; tilt: string }> = {
  footwear: { bg: 'bg-sky', tilt: '-rotate-3' },
  clothing: { bg: 'bg-blush', tilt: 'rotate-2' },
  electronics: { bg: 'bg-coral', tilt: '-rotate-2' },
  bags: { bg: 'bg-mint', tilt: 'rotate-3' },
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, className }) => {
  const tone = TONE_BY_CATEGORY[category.slug] ?? { bg: 'bg-mint', tilt: 'rotate-2' }

  return (
    <motion.div
      whileHover="hover"
      initial="initial"
      className={cn(
        'group relative overflow-hidden rounded-premium aspect-[4/5] w-full',
        tone.bg,
        className
      )}
    >
      <Link to={`/products?category=${category.slug}`} className="absolute inset-0 z-10 flex flex-col justify-between p-7">
        <div className="relative z-20 flex items-start justify-between gap-3 text-left">
          <div>
            <h3 className="font-display text-[34px] font-extrabold leading-none tracking-tight text-primary">
              {category.name}
            </h3>
            {typeof category.count === 'number' && (
              <p className="mt-2 text-[13px] font-semibold uppercase tracking-widest text-primary/65">
                {category.count} {category.count === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-white transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>

        {/* Product cut-out card, tilted like the cards in the reference hero */}
        <motion.div
          variants={{
            initial: { y: 0, scale: 1 },
            hover: { y: -10, scale: 1.04 },
          }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'absolute -bottom-6 left-1/2 h-[62%] w-[78%] -translate-x-1/2 overflow-hidden rounded-[26px] border-[6px] border-card bg-card shadow-premium-hover',
            tone.tilt
          )}
        >
          <img
            src={category.image}
            alt={category.name}
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
        </motion.div>
      </Link>
    </motion.div>
  )
}
