import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Boxes } from 'lucide-react'
import { CategoryCard } from '@/components/category/CategoryCard'
import { Container } from '@/components/common/Container'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductThumb } from '@/components/product/ProductThumb'
import { WardrobeRail } from '@/components/wardrobe/WardrobeRail'
import { useCategories, useProducts } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { fadeUp, staggerContainer } from '@/utils/animations'
import { formatPrice } from '@/utils/format'
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/utils/shipping'
import { toWardrobePieces } from '@/utils/wardrobe'

/** Product whose photo stands for each category; falls back to the newest one. */
const CATEGORY_FACE: Record<string, string> = {
  footwear: 'nike-promina-walking-shoes',
  clothing: 'fn3-men-s-half-zip-color-block-regularfit-t-shirt',
  electronics: 'sony-wh-ch530-headphones',
  bags: 'inovera-faux-leather-handbag-combo',
}
const CATEGORY_TILE: Record<string, string> = {
  footwear: 'col-span-2 row-span-2',
  bags: 'row-span-2',
  electronics: 'row-span-1',
  clothing: 'row-span-1',
}
const CATEGORY_ORDER = ['footwear', 'bags', 'electronics', 'clothing']
const FEATURED = 'zouk-office-tote-bag-mandala'

const FACTS = [
  { title: 'Cash on delivery', text: 'Pay when your order arrives.' },
  { title: 'Out in 1–2 business days', text: 'Delivery usually takes 3–7 days.' },
  { title: '5-day returns', text: 'On eligible electronics.' },
]

export const Home: React.FC = () => {
  usePageMeta(
    'Clothing, Footwear, Bags & Electronics',
    'Browse the Aurexiva wardrobe: clothing, bags, footwear and electronics with cash on delivery across India.'
  )
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories()
  const { data: products = [], isLoading: isLoadingProducts, isError } = useProducts({})

  const pieces = useMemo(() => toWardrobePieces(products), [products])
  const featured = products.find((p) => p.slug === FEATURED) ?? products[0]
  const sortedCategories = [...categories].sort((a, b) => CATEGORY_ORDER.indexOf(a.slug) - CATEGORY_ORDER.indexOf(b.slug))
  // Mix the categories so the grid is not one long run of the latest upload
  const newest = useMemo(() => {
    const groups = CATEGORY_ORDER.map((slug) => products.filter((p) => p.categorySlug === slug && p.slug !== FEATURED))
    return Array.from({ length: 12 }, (_, i) => groups[i % groups.length][Math.floor(i / groups.length)]).filter(Boolean)
  }, [products])

  return (
    <div className="overflow-x-clip">
      {pieces.length > 0 ? (
        <WardrobeRail pieces={pieces} />
      ) : isLoadingProducts ? (
        <div className="h-[min(calc(100svh-6rem),640px)] min-h-[500px]" aria-busy />
      ) : null}

      {isError && (
        <Container className="py-10 text-center text-[14px] text-secondary">
          The catalogue could not load. Check your connection and refresh the page.
        </Container>
      )}

      <Container className="pt-4 sm:pt-6">
        <h2 className="mb-4 text-left text-h2 font-semibold">Shop by category</h2>
        {/* Keyed on loading: the one-time reveal must run on the real tiles, not on the placeholders */}
        <motion.div
          key={isLoadingCategories || isLoadingProducts ? 'loading' : 'ready'}
          variants={staggerContainer(0.05)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[168px] md:grid-cols-4 lg:auto-rows-[184px]"
        >
          {isLoadingCategories
            ? CATEGORY_ORDER.map((slug) => <LoadingSkeleton key={slug} className={CATEGORY_TILE[slug]} />)
            : sortedCategories.map((category) => (
                <motion.div key={category.id} variants={fadeUp} className={CATEGORY_TILE[category.slug]}>
                  <CategoryCard
                    category={category}
                    product={
                      products.find((p) => p.slug === CATEGORY_FACE[category.slug]) ??
                      products.find((p) => p.categorySlug === category.slug)
                    }
                    contain={category.slug === 'electronics'}
                    className="h-full"
                  />
                </motion.div>
              ))}

          {featured && (
            <motion.div variants={fadeUp} className="col-span-2">
              <Link
                to={`/product/${featured.slug}`}
                className="group flex h-full overflow-hidden rounded-premium border border-border-custom bg-card text-left hover:border-primary"
              >
                <ProductThumb
                  product={featured}
                  className="h-full w-[44%] shrink-0 rounded-none"
                  imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span className="flex min-w-0 flex-1 flex-col justify-between p-4">
                  <span className="line-clamp-3 font-display text-[16px] font-semibold leading-snug tracking-[-0.02em] sm:text-[18px]">
                    {featured.name}
                  </span>
                  <span className="flex items-center justify-between text-[14px]">
                    {formatPrice(featured.price)}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </motion.div>
          )}

          <motion.div variants={fadeUp}>
            <Link
              to="/bulk-order"
              className="flex h-full flex-col justify-between rounded-premium bg-primary p-4 text-left text-white hover:bg-primary/85"
            >
              <Boxes className="h-5 w-5" strokeWidth={1.6} />
              <span>
                <span className="block font-display text-[17px] font-semibold leading-tight tracking-[-0.02em]">Buying in bulk?</span>
                <span className="mt-1 block text-[12px] text-white/70">From 10 pieces, any mix</span>
              </span>
            </Link>
          </motion.div>
          <motion.div variants={fadeUp} className="flex flex-col justify-between rounded-premium bg-[#EFE6DE] p-4 text-left">
            <span className="font-display text-[26px] font-semibold leading-none tracking-[-0.04em] sm:text-[32px]">
              ₹{FREE_SHIPPING_THRESHOLD}
            </span>
            <span className="text-[12px] leading-snug text-primary/75 sm:text-[13px]">
              Orders above this ship free. Below it, shipping is ₹{SHIPPING_FEE}.
            </span>
          </motion.div>
        </motion.div>
      </Container>

      <Container className="pt-12">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-h2 font-semibold">New in</h2>
          <Link to="/products" className="inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-[13px] font-medium hover:opacity-60">
            Shop everything <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {isLoadingProducts
            ? [...Array(6)].map((_, i) => <LoadingSkeleton key={i} className="aspect-[4/5]" />)
            : newest.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </Container>

      <Container className="py-12">
        <dl className="grid gap-px overflow-hidden rounded-premium border border-border-custom bg-border-custom text-left sm:grid-cols-3">
          {FACTS.map((fact) => (
            <div key={fact.title} className="bg-card px-5 py-4">
              <dt className="text-[14px] font-semibold">{fact.title}</dt>
              <dd className="mt-0.5 text-[13px] text-secondary">{fact.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  )
}
