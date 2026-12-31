import React from 'react'
import type { Product } from '@/types'
import { isCutout, productImage } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

interface ProductThumbProps {
  product: Pick<Product, 'slug' | 'image' | 'name'>
  className?: string
  imageClassName?: string
}

/** Product picture on a tile. Cut-outs hang inside it; photos fill it. */
export const ProductThumb: React.FC<ProductThumbProps> = ({ product, className, imageClassName }) => {
  const src = productImage(product)
  return (
    <span className={cn('block overflow-hidden rounded-xl bg-tile', className)}>
      <img
        src={src}
        alt={product.name}
        loading="lazy"
        decoding="async"
        className={cn('h-full w-full', isCutout(src) ? 'object-contain px-[8%] pb-[7%]' : 'object-cover', imageClassName)}
      />
    </span>
  )
}
