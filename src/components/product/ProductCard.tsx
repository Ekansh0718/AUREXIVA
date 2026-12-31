import React from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { ProductThumb } from '@/components/product/ProductThumb'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'

interface ProductCardProps {
  product: Product
  className?: string
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => (
  <Link to={`/product/${product.slug}`} className={cn('group block text-left', className)}>
    <div className="relative">
      <ProductThumb
        product={product}
        className="aspect-[4/5] w-full rounded-premium"
        imageClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
      />
      {!product.inStock && (
        <Badge variant="primary" className="absolute left-2.5 top-2.5">
          Sold out
        </Badge>
      )}
    </div>
    <h3 className="mt-2.5 line-clamp-1 font-sans text-[13px] font-medium tracking-normal sm:text-[14px]">{product.name}</h3>
    <p className="mt-0.5 text-[13px] text-secondary sm:text-[14px]">{formatPrice(product.price)}</p>
  </Link>
)
