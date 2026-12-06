import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/format'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils/cn'

interface ProductCardProps {
  product: Product
  className?: string
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  return (
    <motion.div
      whileHover="hover"
      initial="initial"
      className={cn('group flex flex-col text-left', className)}
    >
      <Link to={`/product/${product.slug}`} className="flex flex-col h-full">
        <div
          className={cn(
            'relative w-full rounded-[22px] sm:rounded-premium border border-border-custom bg-card p-1.5 sm:p-2.5 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-premium-hover'
          )}
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-[16px] sm:rounded-[20px]">
            <motion.img
              variants={{
                initial: { scale: 1 },
                hover: { scale: 1.06 },
              }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover object-center"
              loading="lazy"
            />
            {!product.inStock && (
              <div className="absolute inset-0 grid place-items-center bg-background/60 backdrop-blur-[2px]">
                <Badge variant="primary">Sold Out</Badge>
              </div>
            )}
          </div>

          <span className="absolute right-4 bottom-4 hidden sm:grid h-11 w-11 place-items-center rounded-full bg-primary text-white opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>

        <div className="mt-3 flex flex-col items-start gap-2 px-1 sm:mt-4 sm:flex-row sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-[16px] font-bold leading-tight text-primary line-clamp-1 sm:text-[20px]">
              {product.name}
            </h3>
            {product.rating && (
              <div className="mt-1 flex items-center gap-1 text-xs font-medium text-secondary select-none">
                <span className="text-accent text-sm">★</span>
                <span className="text-primary font-semibold">{product.rating}</span>
                {product.reviewsCount !== undefined && (
                  <span className="text-secondary/70 font-normal">({product.reviewsCount})</span>
                )}
              </div>
            )}
          </div>
          <span className="shrink-0 rounded-full border border-primary px-2.5 py-0.5 text-[13px] sm:px-3 sm:py-1 sm:text-[15px] font-bold text-primary">
            {formatPrice(product.price)}
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
