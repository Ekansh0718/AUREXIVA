import React, { useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Banknote, Heart, RefreshCw, ShoppingBag, Star, Truck } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { PrimaryButton } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { ProductCard } from '@/components/product/ProductCard'
import { useProduct, useRelatedProducts } from '@/hooks/useCatalog'
import { ColorSwatches } from '@/components/product/ColorSwatches'
import { useAddToBag } from '@/hooks/useAddToBag'
import { useSaved } from '@/hooks/useSaved'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/shipping'
import { isCutout, productGallery } from '@/utils/wardrobe'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/utils/format'
import { usePageMeta } from '@/hooks/usePageMeta'

const LAYOUT = 'flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-12 xl:gap-20'
/** Square picture plus its 88px rail, sized so the whole square fits on screen. */
const GALLERY_WIDTH = 'w-full min-w-0 lg:w-[max(27rem,calc(100svh-5rem))]'
const PANEL_WIDTH = 'w-full lg:w-[340px] lg:shrink-0 xl:w-[420px]'

/** Photos close to square fill the tile; long or wide ones are shown whole. */
const fillIfNearSquare = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const { naturalWidth, naturalHeight, style } = e.currentTarget
  const ratio = naturalWidth / naturalHeight
  style.objectFit = ratio >= 0.78 && ratio <= 1.28 ? 'cover' : 'contain'
}

const displayName = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)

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
        <div className={LAYOUT}>
          <LoadingSkeleton className={cn(GALLERY_WIDTH, 'aspect-square rounded-xl')} />
          <div className={cn(PANEL_WIDTH, 'flex flex-col gap-4')}>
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
      <nav aria-label="Breadcrumb" className="mb-4 flex min-w-0 items-center gap-2.5 text-[13px] text-secondary lg:mb-5">
        <Link to="/products" className="shrink-0 hover:text-primary">Everything</Link>
        <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-secondary" />
        <Link to={`/products?category=${product.categorySlug}`} className="shrink-0 hover:text-primary">{product.category}</Link>
        <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-secondary" />
        <span aria-current="page" className="truncate font-semibold text-primary">{displayName(product.name)}</span>
      </nav>

      <div className={LAYOUT}>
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

/** Thumbnail rail beside one large picture; the picture swipes on phones. */
const Gallery: React.FC<{ product: Product }> = ({ product }) => {
  const images = productGallery(product)
  const [current, setCurrent] = useState(0)
  const stage = useRef<HTMLDivElement>(null)

  const show = (i: number) => {
    const el = stage.current
    el?.scrollTo({ left: i * el.clientWidth, behavior: 'instant' })
    setCurrent(i)
  }

  return (
    <div className={cn(GALLERY_WIDTH, 'grid gap-3 lg:gap-4', images.length > 1 && 'lg:grid-cols-[88px_minmax(0,1fr)]')}>
      <div className="relative min-w-0 lg:order-2">
        <div
          ref={stage}
          role="region"
          aria-label="Product pictures"
          tabIndex={images.length > 1 ? 0 : undefined}
          className="no-scrollbar flex aspect-square w-full snap-x snap-mandatory overflow-x-auto rounded-xl bg-tile"
          onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        >
          {images.map((src, i) => (
            <img
              key={`${src}-${i}`}
              src={src}
              alt={`${product.name}, picture ${i + 1} of ${images.length}`}
              loading={i < 2 ? 'eager' : 'lazy'}
              onLoad={isCutout(src) ? undefined : fillIfNearSquare}
              className={cn('h-full w-full shrink-0 snap-center object-contain', isCutout(src) ? 'p-[7%]' : 'mix-blend-multiply')}
            />
          ))}
        </div>
        {!product.inStock && <Badge variant="primary" className="absolute left-3 top-3">Sold out</Badge>}
      </div>

      {images.length > 1 && (
        <div className="relative min-w-0 lg:order-1">
          {/* On desktop the rail is exactly as tall as the picture and scrolls inside it. */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto lg:absolute lg:inset-0 lg:flex-col lg:gap-3 lg:overflow-y-auto">
            {images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                aria-label={`Show picture ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => show(i)}
                className={cn(
                  'aspect-square w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg focus-visible:-outline-offset-2 lg:w-full',
                  i === current ? 'bg-[#D6D6D8]' : 'bg-tile hover:bg-border-custom'
                )}
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  onLoad={isCutout(src) ? undefined : fillIfNearSquare}
                  className={cn('h-full w-full object-contain mix-blend-multiply', isCutout(src) && 'p-1.5')}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const BuyPanel: React.FC<{ product: Product }> = ({ product }) => {
  const { openDrawer } = useCart()
  const { savedIds, toggleSaved } = useSaved()
  const bag = useAddToBag(product)
  const name = displayName(product.name)
  const isSaved = savedIds.includes(product.id)
  // Return policy section 3: only electronics are eligible for return.
  const isReturnable = product.categorySlug === 'electronics'
  // Labels such as "3C - 12-18 month" need wider buttons than "XL".
  const hasLongSizes = product.variants.some((size) => size.length > 6)

  const facts = [
    {
      icon: Truck,
      title: product.price > FREE_SHIPPING_THRESHOLD ? 'Free delivery' : `Free delivery on orders over ₹${FREE_SHIPPING_THRESHOLD}`,
      text: 'Usually 3–7 business days',
    },
    { icon: Banknote, title: 'Cash on delivery', text: 'Pay when it arrives' },
    {
      icon: RefreshCw,
      title: isReturnable ? '5-day returns' : 'Final sale',
      text: isReturnable ? 'Unused, in original packaging' : 'No returns unless damaged or defective',
    },
  ]

  return (
    <div className={PANEL_WIDTH}>
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary">
          <img src="/logo-mark.png" alt="" className="h-5 w-auto object-contain" />
        </span>
        <span className="text-[14px] font-medium">Sold by Aurexiva</span>
      </div>

      <h1 className="mt-4 text-[22px] font-semibold leading-tight lg:text-[24px]">{name}</h1>
      <p className="mt-2 text-[14px] font-medium">{product.category}</p>
      {/* Shown only once a product has real reviews. */}
      {product.rating !== undefined && Boolean(product.reviewsCount) && (
        <div className="mt-2 flex items-center gap-2">
          <span role="img" aria-label={`Rated ${product.rating} out of 5`} className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                strokeWidth={0}
                className={cn('h-4.5 w-4.5', n <= Math.round(product.rating ?? 0) ? 'fill-[#FBCB2D]' : 'fill-border-custom')}
              />
            ))}
          </span>
          <span className="text-[13px] text-secondary">{product.reviewsCount} reviews</span>
        </div>
      )}

      <p className="mt-5 font-display text-[32px] font-medium leading-none tracking-[-0.02em]">{formatPrice(product.price)}</p>

      <div className="mt-5 flex flex-col gap-5">
        <ColorSwatches options={product.colors} value={bag.color} onChange={bag.setColor} />

        {product.variants.length > 0 && (
          <div role="group" aria-label="Size">
            <div className="mb-2.5 flex items-center justify-between text-[14px]">
              <span className="font-semibold">Select size</span>
              <Link to="/contact" className="text-secondary hover:text-primary">Size help</Link>
            </div>
            <div className={cn('grid gap-2', hasLongSizes ? 'grid-cols-2' : 'grid-cols-4')}>
              {product.variants.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={bag.size === size}
                  onClick={() => bag.setSize(size)}
                  className={cn(
                    'min-h-11 cursor-pointer rounded-lg border px-2 text-[14px]',
                    bag.size === size ? 'border-primary bg-primary text-white' : 'border-border-custom bg-card hover:border-primary'
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-2">
        <PrimaryButton
          size="lg"
          className="flex-1 rounded-lg"
          isLoading={bag.isAdding}
          disabled={!product.inStock}
          leftIcon={<ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          onClick={async () => {
            if (await bag.add()) openDrawer()
          }}
        >
          {product.inStock ? 'Add to bag' : 'Sold out'}
        </PrimaryButton>
        <button
          type="button"
          aria-label={`Save ${name}`}
          aria-pressed={isSaved}
          onClick={() => toggleSaved(product.id)}
          className="grid h-12 w-14 shrink-0 cursor-pointer place-items-center rounded-lg bg-tile hover:bg-border-custom"
        >
          <Heart className={cn('h-5 w-5', isSaved && 'fill-error text-error')} strokeWidth={1.75} />
        </button>
      </div>
      <p role="alert" className={cn('text-[13px] text-error', bag.error && 'mt-2')}>{bag.error}</p>

      <ul className="mt-3 flex flex-col gap-2">
        {facts.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-2.5 text-[13px] leading-snug">
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span>
              <span className="font-medium">{title}</span>
              <span className="text-secondary"> · {text}</span>
            </span>
          </li>
        ))}
      </ul>

      {product.description && (
        <p className="mt-5 whitespace-pre-line border-t border-border-custom pt-4 text-[14px] leading-relaxed text-secondary">
          {product.description}
        </p>
      )}
    </div>
  )
}
