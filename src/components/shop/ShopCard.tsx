import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { ProductThumb } from '@/components/product/ProductThumb'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { formatPrice } from '@/utils/format'

interface ShopCardProps {
  product: Product
  isSaved: boolean
  onToggleSaved: () => void
  onAdd: () => void
}

/** Uses the description, or the available options when there isn't one. */
const summary = ({ description, colors, variants, category }: Product) => {
  if (description) return description
  const parts = [
    colors.length > 1 ? `${colors.length} colours` : colors[0],
    variants.length > 1 ? `sizes ${variants[0]} to ${variants[variants.length - 1]}` : variants[0] && `size ${variants[0]}`,
  ].filter(Boolean)
  const text = parts.join(', ') || category
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const iconButton =
  'grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border-custom hover:border-primary'

export const ShopCard: React.FC<ShopCardProps> = ({ product, isSaved, onToggleSaved, onAdd }) => {
  const name = product.name.charAt(0).toUpperCase() + product.name.slice(1)
  return (
    <article className="group flex flex-col rounded-[18px] border border-border-custom/70 bg-card p-1.5 text-left transition-shadow duration-300 hover:shadow-premium-hover">
      <Link to={`/product/${product.slug}`} className="block rounded-[13px]">
        <ProductThumb
          product={product}
          className="aspect-[16/15] w-full rounded-[13px]"
          imageClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        <span className="block px-1.5 pt-3 sm:px-3">
          <h2 className="line-clamp-2 text-[15px] font-semibold leading-snug sm:line-clamp-1 sm:text-[19px]">{name}</h2>
          <span className="mt-1 hidden min-h-[2lh] text-[13px] leading-normal text-secondary sm:line-clamp-2">
            {summary(product)}
          </span>
        </span>
      </Link>

      <div className="mt-auto flex items-center gap-1 px-1.5 pb-1.5 pt-3 sm:gap-1.5 sm:px-3 sm:pb-2.5">
        <span className="mr-auto text-[14px] font-medium tabular-nums transition-colors duration-200 sm:rounded-lg sm:border sm:border-border-custom sm:px-4 sm:py-1.5 sm:group-hover:border-primary sm:group-hover:bg-primary sm:group-hover:text-white">
          {formatPrice(product.price)}
        </span>
        <button
          type="button"
          aria-label={`Save ${name}`}
          aria-pressed={isSaved}
          onClick={onToggleSaved}
          className={iconButton}
        >
          <Heart className={cn('h-4 w-4', isSaved && 'fill-error text-error')} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label={`Add ${name} to bag`}
          onClick={onAdd}
          className={cn(iconButton, 'group-hover:border-primary group-hover:bg-primary group-hover:text-white')}
        >
          <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </article>
  )
}
