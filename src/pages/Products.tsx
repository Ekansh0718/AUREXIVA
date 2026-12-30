import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '@/components/common/Container'
import { ProductCard } from '@/components/product/ProductCard'
import { SearchInput } from '@/components/ui/SearchInput'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { useCategories, useProducts } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { motion, AnimatePresence } from 'framer-motion'
import { staggerContainer, fadeUp } from '@/utils/animations'

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryFilter = searchParams.get('category') || ''
  const searchFilter = searchParams.get('search') || ''

  const { data: categories = [] } = useCategories()
  const { data: products = [], isLoading } = useProducts({
    categorySlug: categoryFilter || undefined,
    search: searchFilter || undefined,
  })

  const categoryLabel = categories.find((c) => c.slug === categoryFilter)?.name
  usePageMeta(
    categoryLabel ? `Shop ${categoryLabel}` : searchFilter ? `Search: ${searchFilter}` : 'Shop All Products',
    categoryLabel
      ? `Explore Aurexiva's ${categoryLabel.toLowerCase()} collection — handcrafted quality, secure checkout, fast dispatch.`
      : undefined
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    if (query) {
      setSearchParams((prev) => {
        prev.set('search', query)
        return prev
      })
    } else {
      setSearchParams((prev) => {
        prev.delete('search')
        return prev
      })
    }
  }

  const handleClearSearch = () => {
    setSearchParams((prev) => {
      prev.delete('search')
      return prev
    })
  }

  const handleCategorySelect = (slug: string) => {
    setSearchParams((prev) => {
      if (slug) {
        prev.set('category', slug)
      } else {
        prev.delete('category')
      }
      return prev
    })
  }

  const TONES: Record<string, string> = {
    footwear: 'bg-sky',
    clothing: 'bg-blush',
    electronics: 'bg-coral',
    bags: 'bg-mint',
  }
  const bannerTone = TONES[categoryFilter] ?? 'bg-sun'
  const bannerTitle = categoryLabel ?? (searchFilter ? `“${searchFilter}”` : 'The catalog')

  const chipClass = (active: boolean) =>
    `shrink-0 rounded-full border px-5 py-2.5 text-[14px] font-bold cursor-pointer transition-all duration-300 ${
      active
        ? 'border-primary bg-primary text-white'
        : 'border-primary/20 bg-card text-primary hover:border-primary'
    }`

  return (
    <div className="px-3 pb-20 sm:px-6">
      <div className={`mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-frame)] px-6 py-14 text-left sm:px-14 sm:py-20 ${bannerTone}`}>
        <span className="inline-flex rounded-full border border-primary px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-primary">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </span>
        <h1 className="mt-5 text-[52px] font-extrabold uppercase leading-[0.9] tracking-tighter text-primary sm:text-[96px]">
          {bannerTitle}
        </h1>
        <p className="mt-5 max-w-md text-[17px] font-medium text-primary/75">
          Explore our curated collection of lifestyle essentials. Filter by category or search the catalog.
        </p>
      </div>

      <Container className="mt-10 text-left">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0">
            <button onClick={() => handleCategorySelect('')} className={chipClass(!categoryFilter)}>
              All products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.slug)}
                className={chipClass(categoryFilter === cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <div className="w-full md:max-w-xs">
            <SearchInput
              value={searchFilter}
              onChange={handleSearchChange}
              onClear={handleClearSearch}
              placeholder="Search..."
            />
          </div>
        </div>

        <div className="mt-10">
        {/* Catalog Grid */}
        <main className="w-full">
          {isLoading ? (
            /* Loading skeletons placeholder */
             <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex flex-col gap-3 bg-transparent">
                  <LoadingSkeleton className="aspect-square w-full rounded-premium" />
                  <LoadingSkeleton variant="text" className="h-6 w-2/3 mt-2" />
                  <LoadingSkeleton variant="text" className="h-5 w-1/3" />
                  <LoadingSkeleton variant="text" className="h-4.5 w-1/4 mt-1" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <motion.div
              variants={staggerContainer()}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10"
            >
              <AnimatePresence>
                {products.map((product) => (
                  <motion.div key={product.id} variants={fadeUp} layout>
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Empty State */
            <div className="py-24 text-center border-2 border-dashed border-primary/20 rounded-premium">
              <p className="text-body text-secondary">No products found matching your criteria.</p>
              <button
                onClick={() => {
                  handleClearSearch()
                  handleCategorySelect('')
                }}
                className="mt-4 text-xs font-semibold text-primary underline hover:text-accent cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </main>
        </div>
      </Container>
    </div>
  )
}
