import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Banknote, ChevronRight, RefreshCw, Truck } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { PrimaryButton } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { ProductCard } from '@/components/product/ProductCard'
import { useProduct, useRelatedProducts } from '@/hooks/useCatalog'
import { OptionPills } from '@/components/product/OptionPills'
import { useAddToBag } from '@/hooks/useAddToBag'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/shipping'
import { isCutout, productGallery } from '@/utils/wardrobe'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/utils/format'
import { usePageMeta } from '@/hooks/usePageMeta'

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const { data: product, isLoading, isFetched } = useProduct(slug)
  const { data: relatedProducts = [] } = useRelatedProducts(product?.categoryId, product?.id)

  usePageMeta(
    product?.name ?? 'Product',
    product ? `${product.name} — ${formatPrice(product.price)}. ${product.description ?? ''}`.trim() : undefined
  )

  if (isLoading) {
    return (
      <Container className="py-8 sm:py-16 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 lg:gap-10 items-start">
          <LoadingSkeleton className="aspect-[16/11] w-full rounded-premium" />
          <div className="flex flex-col gap-4">
            <LoadingSkeleton variant="text" className="h-4 w-24" />
            <LoadingSkeleton variant="text" className="h-10 w-2/3" />
            <LoadingSkeleton variant="text" className="h-6 w-1/4" />
            <LoadingSkeleton className="h-24 w-full mt-4" />
          </div>
        </div>
      </Container>
    )
  }

  if (isFetched && !product) {
    return (
      <Container className="py-24 text-center">
        <h2 className="text-h1 font-semibold">Product not found</h2>
        <p className="mt-2 text-secondary">The item you are looking for does not exist in our catalog.</p>
        <Link to="/products" className="mt-6 inline-flex text-[13px] font-semibold text-primary underline">
          Back to Catalog
        </Link>
      </Container>
    )
  }

  if (!product) return null

  return (
    <Container className="pb-12 pt-4 text-left sm:pt-6">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[13px] text-secondary">
        <Link to="/products" className="hover:text-primary">Everything</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to={`/products?category=${product.categorySlug}`} className="hover:text-primary">{product.category}</Link>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <Gallery key={product.id} product={product} />
        <BuyPanel key={`${product.id}-buy`} product={product} />
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-h2 font-semibold">More in {product.category.toLowerCase()}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
    </Container>
  )
}

/** Bento of every picture on desktop, a swipeable strip on phones. */
const Gallery: React.FC<{ product: Product }> = ({ product }) => {
  const images = productGallery(product)
  const [current, setCurrent] = useState(0)
  // The lead picture takes two columns; an odd one out at the end does too.
  const spansTwo = (i: number) => i === 0 || (i === images.length - 1 && images.length % 2 === 0)

  return (
    <div>
      <div
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-3 lg:overflow-visible lg:px-0"
        onScroll={(e) => {
          const el = e.currentTarget
          setCurrent(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (images.length - 1)))
        }}
      >
        {images.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className={cn(
              'relative aspect-[4/5] max-h-[62svh] shrink-0 snap-center overflow-hidden rounded-premium bg-tile lg:max-h-none lg:w-auto',
              images.length > 1 ? 'w-[86%] sm:w-[56%]' : 'w-full',
              spansTwo(i) ? 'lg:col-span-2 lg:aspect-[16/11]' : 'lg:aspect-square'
            )}
          >
            <img
              src={src}
              alt={`${product.name}, picture ${i + 1} of ${images.length}`}
              loading={i < 2 ? 'eager' : 'lazy'}
              className={cn(
                'h-full w-full',
                isCutout(src) ? 'object-contain px-6 pb-6' : spansTwo(i) ? 'object-contain' : 'object-cover'
              )}
            />
            {i === 0 && !product.inStock && <Badge variant="primary" className="absolute left-3 top-3">Sold out</Badge>}
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <p className="mt-2 text-center text-[12px] tabular-nums text-secondary lg:hidden" aria-hidden>
          {current + 1} / {images.length}
        </p>
      )}
    </div>
  )
}

const BuyPanel: React.FC<{ product: Product }> = ({ product }) => {
  const { openDrawer } = useCart()
  const bag = useAddToBag(product)
  // Return policy section 3: only electronics are eligible for return.
  const isReturnable = product.categorySlug === 'electronics'

  const facts = [
    {
      icon: Truck,
      title: product.price > FREE_SHIPPING_THRESHOLD ? 'Ships free' : `Free shipping over ₹${FREE_SHIPPING_THRESHOLD}`,
      text: 'Usually delivered in 3–7 business days.',
    },
    { icon: Banknote, title: 'Cash on delivery', text: 'Pay when it arrives.' },
    {
      icon: RefreshCw,
      title: isReturnable ? '5-day returns' : 'Final sale',
      text: isReturnable ? 'Unused, in original packaging.' : 'No returns unless damaged or defective.',
    },
  ]

  return (
    <div className="lg:sticky lg:top-20">
      <h1 className="text-h1 font-semibold">{product.name}</h1>
      <p className="mt-1.5 text-[17px] font-medium">{formatPrice(product.price)}</p>

      <div className="mt-5 flex flex-col gap-4">
        <OptionPills label="Size" options={product.variants} value={bag.size} onChange={bag.setSize} />
        <OptionPills label="Colour" options={product.colors} value={bag.color} onChange={bag.setColor} />
      </div>

      <PrimaryButton
        size="lg"
        className="mt-5 w-full"
        isLoading={bag.isAdding}
        disabled={!product.inStock}
        onClick={async () => {
          if (await bag.add()) openDrawer()
        }}
      >
        {product.inStock ? 'Add to bag' : 'Sold out'}
      </PrimaryButton>
      <p role="alert" className="mt-1.5 min-h-5 text-[13px] text-error">{bag.error}</p>

      {product.description && (
        <p className="mt-2 whitespace-pre-line border-t border-border-custom pt-4 text-[14px] leading-relaxed text-secondary">
          {product.description}
        </p>
      )}

      <ul className="mt-5 divide-y divide-border-custom rounded-premium border border-border-custom bg-card px-4">
        {facts.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3 py-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} />
            <span className="text-[13px] leading-snug">
              <span className="block font-medium">{title}</span>
              <span className="text-secondary">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
