import type { Product } from '@/types'

export interface ShopFilters {
  search: string
  categories: string[]
  sizes: string[]
  colors: string[]
  min: number | null
  max: number | null
  savedOnly: boolean
}

export type FacetKey = 'categories' | 'sizes' | 'colors' | 'price'

export const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Lowest price' },
  { value: 'price-desc', label: 'Highest price' },
  { value: 'name', label: 'Name A to Z' },
]

/** Catalogue colours are free text ("Raven Black", "dark blue"), so they are grouped by family. */
export const COLOR_FAMILIES: { name: string; swatch: string; match: RegExp }[] = [
  { name: 'Black', swatch: '#111113', match: /black/i },
  { name: 'White', swatch: '#FFFFFF', match: /white/i },
  { name: 'Grey', swatch: '#8E8E93', match: /gr[ea]y|charcoal|slate/i },
  { name: 'Blue', swatch: '#27408B', match: /blue|navy|teal/i },
  { name: 'Green', swatch: '#4B6B3C', match: /green|olive/i },
  { name: 'Red', swatch: '#A61E2B', match: /\bred\b|maroon/i },
  { name: 'Pink', swatch: '#EDA9B8', match: /pink|rose|peach/i },
  { name: 'Beige', swatch: '#D9C7A7', match: /beige|khaki|\bdust\b/i },
  { name: 'Brown', swatch: '#7A4A2B', match: /brown/i },
  { name: 'Orange', swatch: '#E07B2C', match: /orange/i },
  { name: 'Yellow', swatch: '#E5B92E', match: /yellow|\bgold\b/i },
  { name: 'Multicolour', swatch: 'conic-gradient(#A61E2B,#E5B92E,#4B6B3C,#27408B,#A61E2B)', match: /multi/i },
]

const LETTER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

export const colorsOf = (product: Product) =>
  COLOR_FAMILIES.filter((family) => product.colors.some((c) => family.match.test(c))).map((family) => family.name)

/** Wearable sizes only: electronics use variants for things like screen size. */
export const sizesOf = (product: Product) =>
  product.categorySlug === 'clothing' || product.categorySlug === 'footwear'
    ? product.variants.flatMap((v) => (/^[SMLX\s]+$/.test(v) ? v.trim().split(/\s+/) : [v]))
    : []

export const compareSizes = (a: string, b: string) => {
  const rank = (size: string) => (LETTER_SIZES.includes(size) ? LETTER_SIZES.indexOf(size) : LETTER_SIZES.length)
  return rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true })
}

const overlaps = (wanted: string[], has: string[]) => wanted.length === 0 || wanted.some((w) => has.includes(w))

/** `skip` leaves one facet out, so its own options can show how many items each would give. */
export const matchesFilters = (product: Product, f: ShopFilters, savedIds: string[], skip?: FacetKey) => {
  const text = `${product.name} ${product.category} ${product.description}`.toLowerCase()
  return (
    f.search.toLowerCase().split(/\s+/).every((word) => text.includes(word)) &&
    (!f.savedOnly || savedIds.includes(product.id)) &&
    (skip === 'categories' || overlaps(f.categories, [product.categorySlug])) &&
    (skip === 'sizes' || overlaps(f.sizes, sizesOf(product))) &&
    (skip === 'colors' || overlaps(f.colors, colorsOf(product))) &&
    (skip === 'price' || ((f.min === null || product.price >= f.min) && (f.max === null || product.price <= f.max)))
  )
}

/** Hand-picked "Featured" order for Clothing: these come first, in this order. */
const CLOTHING_FIRST = [
  'striped-men-s-polo-t-shirt',
  'pink-polo-shirt',
  'black-long-sleeve-polo-shirt',
  'avejo-men-polo-tshirt',
  'jump-cuts-men-tshirt',
  'fn3-men-s-half-zip-color-block-regularfit-t-shirt',
]
/** ...and these come last, in this order. */
const CLOTHING_LAST = [
  'men-s-long-sleeve-shirts',
  'streetwear-t-shirts',
  'chrome-hearts',
  'adidas-jersey',
  'short-sleeve-polo-shirts',
]

const clothingRank = ({ slug }: Product) => {
  const first = CLOTHING_FIRST.indexOf(slug)
  return first !== -1 ? first - CLOTHING_FIRST.length : CLOTHING_LAST.indexOf(slug) + 1
}

/** Products arrive newest first, so "newest" keeps the order, as does "featured" outside Clothing. */
export const sortProducts = (products: Product[], sort: string) => {
  if (sort === 'featured' && products.every((p) => p.categorySlug === 'clothing')) {
    return [...products].sort((a, b) => clothingRank(a) - clothingRank(b))
  }
  if (sort === 'price-asc') return [...products].sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return [...products].sort((a, b) => b.price - a.price)
  if (sort === 'name') return [...products].sort((a, b) => a.name.localeCompare(b.name))
  return products
}
