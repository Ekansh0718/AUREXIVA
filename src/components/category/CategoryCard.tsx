import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Category, Product } from '@/types'
import { isCutout, productImage } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

interface CategoryCardProps {
  category: Category
  /** The real product that represents the category. */
  product?: Product
  className?: string
  /** Show the whole photo instead of filling the tile; for short tiles. */
  contain?: boolean
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, product, className, contain }) => {
  const src = product ? productImage(product) : category.image
  return (
    <Link
      to={`/products?category=${category.slug}`}
      className={cn('group relative block overflow-hidden rounded-premium bg-tile text-left', className)}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        className={cn(
          'absolute inset-0 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]',
          isCutout(src) ? 'object-contain px-4 pb-3 pt-12' : contain ? 'object-contain object-right-bottom pt-3' : 'object-cover'
        )}
      />
      <span className="relative flex items-start justify-between p-4">
        <span>
          <span className="block font-display text-[17px] font-semibold leading-tight tracking-[-0.02em]">{category.name}</span>
          {typeof category.count === 'number' && (
            <span className="text-[12px] text-secondary">
              {category.count} {category.count === 1 ? 'item' : 'items'}
            </span>
          )}
        </span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}
