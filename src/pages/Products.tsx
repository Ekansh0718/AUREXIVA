import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight, Heart, SlidersHorizontal } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { CollectionBanner } from '@/components/shop/CollectionBanner'
import { FacetGroup, PriceRange, type FacetOption } from '@/components/shop/FilterPanel'
import { QuickAddDialog } from '@/components/shop/QuickAddDialog'
import { ShopCard } from '@/components/shop/ShopCard'
import { PrimaryButton } from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useCart } from '@/context/CartContext'
import { useCategories, useProducts } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useSaved } from '@/hooks/useSaved'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import {
  COLOR_FAMILIES,
  colorsOf,
  compareSizes,
  matchesFilters,
  sizesOf,
  SORTS,
  sortProducts,
  type ShopFilters,
} from '@/utils/productFilters'

const parseList = (value: string | null) => (value ? value.split(',').filter(Boolean) : [])
const parsePrice = (value: string | null) => (value && Number.isFinite(Number(value)) ? Number(value) : null)

const pillClass = (active: boolean) =>
  cn(
    'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-medium',
    active ? 'border-primary bg-primary text-white' : 'border-border-custom bg-card hover:border-primary'
  )

const GRID = 'grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3'

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFilterOpen, setFilterOpen] = useState(false)
  const [quickAdd, setQuickAdd] = useState<Product | null>(null)
  const { savedIds, toggleSaved } = useSaved()
  const { addItem, openDrawer } = useCart()

  const { data: categories = [] } = useCategories()
  const { data: products = [], isLoading, isError, refetch } = useProducts({})

  const sortParam = searchParams.get('sort')
  const sort = SORTS.some((s) => s.value === sortParam) ? (sortParam as string) : 'featured'
  const searchText = searchParams.get('search') ?? ''
  const filters: ShopFilters = useMemo(
    () => ({
      search: (searchParams.get('search') ?? '').trim(),
      categories: parseList(searchParams.get('category')),
      sizes: parseList(searchParams.get('size')),
      colors: parseList(searchParams.get('color')),
      min: parsePrice(searchParams.get('min')),
      max: parsePrice(searchParams.get('max')),
      savedOnly: searchParams.get('saved') === '1',
    }),
    [searchParams]
  )

  const setParams = (changes: Record<string, string | null>) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true }
    )
  const clearAll = () => setSearchParams({}, { replace: true })

  const results = useMemo(
    () => sortProducts(products.filter((p) => matchesFilters(p, filters, savedIds)), sort),
    [products, filters, savedIds, sort]
  )

  const facets = useMemo(() => {
    const pool = (skip: 'categories' | 'sizes' | 'colors' | 'price') =>
      products.filter((p) => matchesFilters(p, filters, savedIds, skip))
    const inCategory = products.filter(
      (p) => filters.categories.length === 0 || filters.categories.includes(p.categorySlug)
    )
    const categoryPool = pool('categories')
    const sizePool = pool('sizes')
    const colorPool = pool('colors')

    const sizes: FacetOption[] = [...new Set([...inCategory.flatMap(sizesOf), ...filters.sizes])]
      .sort(compareSizes)
      .map((size) => ({ value: size, label: size, count: sizePool.filter((p) => sizesOf(p).includes(size)).length }))
    const colors: FacetOption[] = COLOR_FAMILIES.filter(
      ({ name }) => filters.colors.includes(name) || inCategory.some((p) => colorsOf(p).includes(name))
    ).map(({ name, swatch }) => ({
      value: name,
      label: name,
      swatch,
      count: colorPool.filter((p) => colorsOf(p).includes(name)).length,
    }))
    return {
      categories: categories.map((c) => ({
        value: c.slug,
        label: c.name,
        count: categoryPool.filter((p) => p.categorySlug === c.slug).length,
      })),
      sizes,
      colors,
      prices: [...new Set(inCategory.map((p) => p.price))].sort((a, b) => a - b),
    }
  }, [products, categories, filters, savedIds])

  const category =
    filters.categories.length === 1 ? categories.find((c) => c.slug === filters.categories[0]) : undefined
  const title = category?.name ?? (filters.search ? `“${filters.search}”` : filters.savedOnly ? 'Saved items' : 'All products')

  usePageMeta(
    category ? `Shop ${category.name}` : filters.search ? `Search: ${filters.search}` : 'Shop All Products',
    category
      ? `Explore Aurexiva's ${category.name.toLowerCase()} collection — cash on delivery and fast dispatch.`
      : undefined
  )

  const activeCount =
    filters.categories.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.min !== null || filters.max !== null ? 1 : 0)

  const handleAdd = async (product: Product) => {
    if (product.variants.length > 1 || product.colors.length > 1) {
      setQuickAdd(product)
      return
    }
    try {
      await addItem(product, product.variants[0] ?? null, product.colors[0] ?? null, 1)
      openDrawer()
    } catch {
      // The dialog has its own retry and error message.
      setQuickAdd(product)
    }
  }

  const itemCount = `${results.length} ${results.length === 1 ? 'item' : 'items'}`

  const filterPanel = (
    <div className="flex flex-col gap-6 text-left">
      <FacetGroup
        title="Category"
        options={facets.categories}
        selected={filters.categories}
        onChange={(next) => setParams({ category: next.join(',') })}
      />
      <FacetGroup
        title="Size"
        options={facets.sizes}
        selected={filters.sizes}
        onChange={(next) => setParams({ size: next.join(',') })}
      />
      <FacetGroup
        title="Colour"
        options={facets.colors}
        selected={filters.colors}
        onChange={(next) => setParams({ color: next.join(',') })}
      />
      <PriceRange
        prices={facets.prices}
        min={filters.min}
        max={filters.max}
        onChange={(min, max) => setParams({ min: min === null ? null : String(min), max: max === null ? null : String(max) })}
      />
    </div>
  )

  return (
    <Container className="pb-14 pt-3 text-left">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setFilterOpen(true)} className={cn(pillClass(false), 'lg:hidden')}>
            <SlidersHorizontal className="h-4 w-4" />
            Filters{activeCount > 0 && ` (${activeCount})`}
          </button>
          <Select value={sort} onValueChange={(value) => setParams({ sort: value === 'featured' ? null : value })}>
            <SelectTrigger
              aria-label="Sort by"
              className="min-w-0 flex-1 cursor-pointer rounded-full border-transparent bg-tile px-4 text-[13px] shadow-none data-[size=default]:h-10 lg:w-[176px] lg:flex-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" className="rounded-xl border-border-custom">
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value} className="cursor-pointer rounded-lg text-[13px] focus:bg-tile focus:text-primary">
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            aria-pressed={filters.savedOnly}
            onClick={() => setParams({ saved: filters.savedOnly ? null : '1' })}
            className={pillClass(filters.savedOnly)}
          >
            <Heart className="h-4 w-4" strokeWidth={1.75} />
            <span className="sr-only sm:not-sr-only">Saved</span>
            {savedIds.length > 0 && `(${savedIds.length})`}
          </button>
        </div>
        <div className="min-w-0 lg:flex-1">
          <SearchInput
            value={searchText}
            onChange={(e) => setParams({ search: e.target.value })}
            onClear={() => setParams({ search: null })}
            placeholder="Search products"
            aria-label="Search this collection"
          />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <button
            type="button"
            aria-pressed={filters.categories.length === 0}
            onClick={() => setParams({ category: null })}
            className={pillClass(filters.categories.length === 0)}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category?.slug === c.slug}
              onClick={() => setParams({ category: c.slug })}
              className={pillClass(category?.slug === c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <CollectionBanner category={category} />
      </div>

      <nav aria-label="Breadcrumb" className="mt-6 flex items-center gap-1.5 text-[13px] text-secondary">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        {category ? (
          <>
            <Link to="/products" className="hover:text-primary">All products</Link>
            <ChevronRight className="h-3 w-3" />
            <span aria-current="page">{category.name}</span>
          </>
        ) : (
          <span aria-current="page">All products</span>
        )}
      </nav>
      <div className="mt-1.5 flex items-baseline gap-3">
        <h1 className="min-w-0 break-words text-[24px] font-semibold leading-tight">{title}</h1>
        <span className="shrink-0 text-[13px] tabular-nums text-secondary" aria-live="polite">
          {!isLoading && !isError && itemCount}
        </span>
      </div>

      <div className="mt-5 grid items-start gap-7 lg:grid-cols-[200px_1fr]">
        <aside
          aria-label="Filters"
          className="sticky top-20 -ml-1 hidden max-h-[calc(100vh-6rem)] overflow-y-auto pb-4 pl-1 pr-2 [scrollbar-width:thin] lg:block"
        >
          {filterPanel}
        </aside>

        {isLoading ? (
          <div className={GRID}>
            {[...Array(9)].map((_, i) => (
              <div key={i} className="rounded-[18px] border border-border-custom/70 bg-card p-1.5">
                <LoadingSkeleton className="aspect-[16/15] w-full rounded-[13px]" />
                <LoadingSkeleton variant="text" className="mx-3 mt-4 h-5 w-2/3" />
                <LoadingSkeleton variant="text" className="mx-3 mb-3 mt-4 h-8 w-1/3" />
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className={GRID}>
            {results.map((product) => (
              <ShopCard
                key={product.id}
                product={product}
                isSaved={savedIds.includes(product.id)}
                onToggleSaved={() => toggleSaved(product.id)}
                onAdd={() => handleAdd(product)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-premium border border-dashed border-border-custom px-6 py-24 text-center">
            <p className="text-body text-secondary">
              {isError
                ? 'The products could not be loaded. Check your connection and try again.'
                : filters.savedOnly && savedIds.length === 0
                  ? 'Nothing saved yet. Tap the heart on a product to keep it here.'
                  : 'Nothing matches that. Try a different word or clear the filters.'}
            </p>
            <button
              type="button"
              onClick={isError ? () => refetch() : clearAll}
              className="mt-4 cursor-pointer text-[13px] font-semibold underline hover:text-accent"
            >
              {isError ? 'Try again' : 'Show all products'}
            </button>
          </div>
        )}
      </div>

      <Sheet open={isFilterOpen} onOpenChange={setFilterOpen}>
        <SheetContent aria-describedby={undefined} className="w-[min(100vw,360px)] gap-0 sm:max-w-none">
          <SheetTitle className="flex h-14 shrink-0 items-center px-5 text-[15px]">Filters</SheetTitle>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{filterPanel}</div>
          <div className="border-t border-border-custom p-4">
            <PrimaryButton className="w-full" onClick={() => setFilterOpen(false)}>
              Show {itemCount}
            </PrimaryButton>
          </div>
        </SheetContent>
      </Sheet>

      {quickAdd && <QuickAddDialog key={quickAdd.id} product={quickAdd} onClose={() => setQuickAdd(null)} />}
    </Container>
  )
}
