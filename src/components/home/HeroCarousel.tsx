import React, { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Facebook, Instagram, Youtube } from 'lucide-react'
import type { Category } from '@/types'
import { useCategories, useProducts } from '@/hooks/useCatalog'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'

// Clicking the stage steps through these, re-tinting the whole screen each time.
// Colours are the same saturated fields as the category cards below.
const CATEGORY_ORDER = ['clothing', 'electronics', 'footwear', 'bags']

interface Theme {
  color: string
  headline: [string, string]
  copy: string
}

const THEMES: Record<string, Theme> = {
  clothing: {
    color: '#FF8FBF',
    headline: ['Stand out', 'Without trying'],
    copy: 'Everyday essentials cut for comfort and made to last, from tees to full fits.',
  },
  electronics: {
    color: '#FF6B45',
    headline: ['Tune in', 'Without trying'],
    copy: 'Sharp sound and smart gadgets, designed to fit the way you actually live.',
  },
  footwear: {
    color: '#42B4F5',
    headline: ['Step out', 'Without trying'],
    copy: 'Comfortable pairs for every day, built to keep up from first step to last.',
  },
  bags: {
    color: '#7EDDB4',
    headline: ['Pack up', 'Without trying'],
    copy: 'Backpacks, totes and handbags with room for the whole day.',
  },
}
const FALLBACK_THEME: Theme = {
  color: '#FF8FBF',
  headline: ['Stand out', 'Without trying'],
  copy: 'Premium products, curated by Aurexiva.',
}

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
  { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
]

const ease = [0.16, 1, 0.3, 1] as const

/** A headline line that slides up out of a mask, for a smooth staggered reveal. */
const RevealLine: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span
      className="block"
      initial={{ y: '110%' }}
      animate={{ y: '0%' }}
      exit={{ y: '-110%' }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </motion.span>
  </span>
)

export const HeroCarousel: React.FC = () => {
  const { data: categories = [], isLoading } = useCategories()
  const { data: products = [] } = useProducts({})

  const slides = useMemo(() => {
    const withImage = categories.filter((c) => c.image)
    const rank = (c: Category) => {
      const i = CATEGORY_ORDER.indexOf(c.slug)
      return i === -1 ? CATEGORY_ORDER.length : i
    }
    return [...withImage].sort((a, b) => rank(a) - rank(b))
  }, [categories])

  const [index, setIndex] = useState(0)
  const count = slides.length

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return
      setIndex((i) => (i + delta + count) % count)
    },
    [count]
  )

  // Mouse parallax, eased by springs so the card glides instead of snapping.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 70, damping: 18, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 70, damping: 18, mass: 0.6 })
  const cardX = useTransform(sx, [-0.5, 0.5], [-22, 22])
  const cardY = useTransform(sy, [-0.5, 0.5], [-16, 16])
  const cardRotate = useTransform(sx, [-0.5, 0.5], [-4, 0])
  const ringX = useTransform(sx, [-0.5, 0.5], [14, -14])
  const ringY = useTransform(sy, [-0.5, 0.5], [10, -10])

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - rect.left) / rect.width - 0.5)
    py.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  // Anywhere on the stage advances, except on real controls (links, buttons).
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return
    go(1)
  }

  const active = slides[index]
  const next = slides[(index + 1) % Math.max(count, 1)]
  const theme = (active && THEMES[active.slug]) || FALLBACK_THEME
  const [lineOne, lineTwo] = theme.headline

  const startingPrice = useMemo(() => {
    if (!active) return null
    const prices = products.filter((p) => p.categorySlug === active.slug).map((p) => p.price)
    return prices.length ? Math.min(...prices) : null
  }, [products, active])

  return (
    <section className="relative">
      <motion.div
        animate={{ backgroundColor: theme.color }}
        initial={{ backgroundColor: FALLBACK_THEME.color }}
        transition={{ duration: 1.1, ease }}
        onClick={handleStageClick}
        onMouseMove={handleMove}
        className={cn(
          'relative -mt-[76px] flex min-h-[max(100svh,700px)] w-full lg:h-screen flex-col overflow-hidden pt-[76px] text-primary',
          count > 1 && 'cursor-pointer'
        )}
      >
        {/* Depth: thin rings and a soft glow behind the product, no white wash */}
        <motion.div
          style={{ x: ringX, y: ringY }}
          className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          aria-hidden
        >
          <div className="h-[760px] w-[760px] rounded-full border border-primary/10" />
          <div className="absolute inset-[90px] rounded-full border border-primary/10" />
          <div className="absolute inset-[180px] rounded-full bg-white/10" />
        </motion.div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-primary/10 to-transparent"
          aria-hidden
        />

        {!active ? (
          <div className="relative z-10 grid flex-1 place-items-center px-6 text-center">
            <h1 className="text-[44px] font-extrabold leading-[0.98] tracking-tight sm:text-[72px]">
              Everything you need.
              <br />
              All in one place.
            </h1>
            {!isLoading && (
              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white"
              >
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="relative grid flex-1 grid-cols-1 items-center gap-6 px-6 pb-28 pt-6 sm:gap-8 sm:px-12 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6 lg:px-20 lg:pb-24 lg:pt-0">
              {/* Left: arrows, headline, copy, CTA */}
              <div className="flex flex-col items-start gap-6 text-left lg:max-w-[440px]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => go(-1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-primary/70 hover:bg-primary hover:text-white cursor-pointer"
                    aria-label="Previous category"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => go(1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-primary/70 hover:bg-primary hover:text-white cursor-pointer"
                    aria-label="Next category"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="ml-3 text-[13px] font-bold tabular-nums">
                    0{index + 1} <span className="opacity-50">/ 0{count}</span>
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={active.id} className="flex flex-col items-start gap-6" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <h1 className="text-[44px] font-extrabold leading-[0.95] tracking-tighter sm:text-[68px] lg:text-[80px]">
                      <RevealLine>{lineOne}</RevealLine>
                      <RevealLine delay={0.08}>{lineTwo}</RevealLine>
                    </h1>
                    <motion.p
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, ease, delay: 0.25 }}
                      className="max-w-sm text-[16px] font-medium leading-relaxed text-primary/80"
                    >
                      {theme.copy}
                    </motion.p>
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7, ease, delay: 0.35 }}
                    >
                      <Link
                        to={`/products?category=${active.slug}`}
                        className="group inline-flex items-center gap-3 rounded-full bg-primary py-2 pl-7 pr-2 text-[15px] font-bold text-white shadow-[0_18px_30px_-12px_rgba(22,19,14,0.55)] hover:-translate-y-0.5"
                      >
                        Shop {active.name}
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-primary transition-transform duration-300 group-hover:rotate-45">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Centre: the category's hero product on a tilted card, with mouse parallax */}
              <div className="relative mx-auto h-[300px] w-[250px] sm:h-[480px] sm:w-[380px] lg:h-[560px] lg:w-[450px]">
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, x: -170, y: -150, scale: 0.55, rotate: -16, filter: 'blur(14px)' }}
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, x: 90, y: 70, scale: 0.7, rotate: 8, filter: 'blur(14px)' }}
                    transition={{ type: 'spring', stiffness: 90, damping: 20, mass: 0.9 }}
                    className="absolute inset-0"
                  >
                    <motion.div style={{ x: cardX, y: cardY, rotate: cardRotate }} className="h-full w-full">
                      <div className="h-full w-full animate-float">
                        <img
                          src={active.image}
                          alt={active.name}
                          draggable={false}
                          className="h-full w-full -rotate-2 rounded-[40px] border-[9px] border-card bg-card object-cover shadow-[0_50px_70px_-28px_rgba(22,19,14,0.6)]"
                        />
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>

                {/* Floating glass price chip */}
                <AnimatePresence mode="wait">
                  {startingPrice !== null && (
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.6, ease, delay: 0.45 }}
                      className="absolute -bottom-3 -left-4 rounded-2xl border border-white/50 bg-white/70 px-4 py-3 text-left shadow-premium-hover backdrop-blur-md sm:-left-10"
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-primary/60">From</span>
                      <span className="font-display text-[24px] font-extrabold leading-none tracking-tight">
                        {formatPrice(startingPrice)}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right: category stats */}
              <div className="hidden flex-col items-start gap-3 text-left lg:flex lg:items-end lg:text-right">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.6, ease, delay: 0.1 }}
                    className="flex flex-col items-start gap-3 lg:items-end"
                  >
                    <span className="text-[13px] font-bold uppercase tracking-[0.18em] text-primary/70">
                      Collection
                    </span>
                    <span className="font-display text-[52px] font-extrabold leading-none tracking-tighter sm:text-[64px]">
                      {active.name}
                    </span>
                    {typeof active.count === 'number' && (
                      <span className="rounded-full border border-primary px-4 py-1.5 text-[13px] font-bold">
                        {active.count} {active.count === 1 ? 'item' : 'items'}
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom bar: socials, tagline, next-category preview */}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-6 pb-6 sm:px-12 sm:pb-8 lg:px-20">
              <div className="hidden items-center gap-2 sm:flex">
                {SOCIALS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-primary/60 hover:bg-primary hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>

              <p className="mx-auto text-center text-[15px] font-semibold leading-snug sm:text-[17px]">
                Confidence,
                <br />
                wrapped in quality
              </p>

              {count > 1 && next && (
                <button
                  onClick={() => go(1)}
                  className="group flex items-center gap-3 cursor-pointer"
                  aria-label={`Next: ${next.name}`}
                >
                  <span className="hidden text-right text-[12px] font-bold uppercase tracking-widest sm:block">
                    {next.name}
                  </span>
                  <img
                    src={next.image}
                    alt=""
                    className="h-16 w-16 rounded-2xl border-[3px] border-card object-cover shadow-premium transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                  />
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </section>
  )
}
