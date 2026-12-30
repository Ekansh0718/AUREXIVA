import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headset,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import { Container } from '@/components/common/Container'
import { HeroCarousel } from '@/components/home/HeroCarousel'
import { CategoryCard } from '@/components/category/CategoryCard'
import { ProductCard } from '@/components/product/ProductCard'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { useCategories, useBestSellers } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { fadeUp, staggerContainer } from '@/utils/animations'
import { cn } from '@/utils/cn'

const MARQUEE_ITEMS = [
  'Footwear',
  'Clothing',
  'Electronics',
  'Free shipping over ₹800',
  'Secure checkout',
  '5-day returns',
]

const TRUST_ITEMS = [
  { icon: Truck, title: 'Free Shipping', text: 'On orders over ₹800', tone: 'bg-sky' },
  { icon: ShieldCheck, title: 'Secure Payments', text: '100% protected', tone: 'bg-sun' },
  { icon: RotateCcw, title: 'Easy Returns', text: '5-day return policy', tone: 'bg-blush' },
  { icon: Headset, title: '24/7 Support', text: "We're here to help", tone: 'bg-mint' },
]

export const Home: React.FC = () => {
  usePageMeta(
    'Luxury Footwear, Clothing & Electronics',
    'Shop handcrafted luxury footwear, organic clothing, and premium electronics at Aurexiva. Secure checkout, fast dispatch, easy returns.'
  )

  const sliderRef = useRef<HTMLDivElement>(null)
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories()
  const { data: bestSellers = [], isLoading: isLoadingBestSellers } = useBestSellers()

  const scrollSlider = (direction: 1 | -1) => {
    const el = sliderRef.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="flex flex-col overflow-x-clip bg-background">
      {/* Hero: product carousel, stage colour follows the active product */}
      <HeroCarousel />

      {/* Marquee strip */}
      <section className="relative overflow-hidden bg-primary py-5 -rotate-1 my-6 scale-x-[1.03]" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-[28px] font-extrabold uppercase tracking-tight text-white">
              {item}
              <Sparkles className="h-6 w-6 text-sun" />
            </span>
          ))}
        </div>
      </section>

      {/* Shop by category */}
      <section className="py-[90px]">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-xl text-[40px] font-extrabold leading-[1.02] text-primary sm:text-[56px]">
              Shop by category
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full border border-primary px-5 py-2.5 text-[14px] font-bold text-primary hover:bg-primary hover:text-white"
            >
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoadingCategories ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <LoadingSkeleton key={i} className="aspect-[4/5] w-full rounded-premium" />
              ))}
            </div>
          ) : (
            <motion.div
              variants={staggerContainer()}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"
            >
              {categories.map((category) => (
                <motion.div key={category.id} variants={fadeUp}>
                  <CategoryCard category={category} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </Container>
      </section>

      {/* Best sellers: real scroll-snap slider driven by the arrow buttons */}
      <section className={cn('pb-[90px]', !isLoadingBestSellers && bestSellers.length === 0 && 'hidden')}>
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[40px] font-extrabold leading-[1.02] text-primary sm:text-[56px]">
              Best sellers
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollSlider(-1)}
                className="grid h-12 w-12 place-items-center rounded-full border border-primary text-primary hover:bg-primary hover:text-white cursor-pointer"
                aria-label="Previous products"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scrollSlider(1)}
                className="grid h-12 w-12 place-items-center rounded-full bg-primary text-white hover:bg-primary/85 cursor-pointer"
                aria-label="Next products"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {isLoadingBestSellers ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <LoadingSkeleton className="aspect-square w-full rounded-premium" />
                  <LoadingSkeleton variant="text" className="mt-2 h-6 w-2/3" />
                  <LoadingSkeleton variant="text" className="h-5 w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={sliderRef}
              className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {bestSellers.map((product) => (
                <div key={product.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc(25%-18px)]">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Promo band: loud colour field and giant condensed type, as in the juice references */}
      <section className="px-3 pb-[90px] sm:px-6">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-frame)] bg-sun px-6 py-16 sm:px-14 sm:py-20">
          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div className="flex flex-col items-start gap-6">
              <span className="rounded-full border border-primary px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-primary">
                New this season
              </span>
              <h2 className="text-[56px] font-extrabold uppercase leading-[0.9] tracking-tighter text-primary sm:text-[96px] lg:text-[120px]">
                Discover
                <br />
                the full
                <br />
                collection.
              </h2>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-[16px] font-bold text-white hover:-translate-y-0.5"
              >
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px]">
              <div className="absolute inset-0 rotate-3 overflow-hidden rounded-[32px] border-[8px] border-card bg-card shadow-premium-hover">
                <img
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop"
                  alt="New season collection"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -left-6 -top-6 grid h-[112px] w-[112px] animate-spin-slow place-items-center rounded-full bg-primary text-center text-[11px] font-extrabold uppercase leading-tight tracking-widest text-sun">
                New
                <br />
                arrivals
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust tiles */}
      <section className="pb-[100px]">
        <Container>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {TRUST_ITEMS.map(({ icon: Icon, title, text, tone }) => (
              <div key={title} className={cn('flex flex-col gap-10 rounded-premium p-6 text-left', tone)}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-display text-[22px] font-extrabold leading-tight text-primary">{title}</span>
                  <span className="mt-1 block text-[14px] font-medium text-primary/70">{text}</span>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  )
}
