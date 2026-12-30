import wardrobe from '@/data/wardrobe.json'
import type { Product } from '@/types'

/** Cut-out artwork baked by scripts/wardrobe/build.py. Widths and height are in px. */
export interface WardrobeArt {
  slug: string
  scale: number
  height: number
  front: number
  side: number
  back?: number
}

const ART = new Map((wardrobe as WardrobeArt[]).map((art) => [art.slug, art]))

export const getWardrobeArt = (slug: string) => ART.get(slug)

export const wardrobeImage = (slug: string, view: 'front' | 'side' | 'back') => `/wardrobe/${slug}/${view}.webp`

export interface WardrobePiece {
  product: Product
  art: WardrobeArt
}

/** Live products that have artwork, in the order they hang on the rail. */
export const toWardrobePieces = (products: Product[]): WardrobePiece[] => {
  const bySlug = new Map(products.map((p) => [p.slug, p]))
  return (wardrobe as WardrobeArt[]).flatMap((art) => {
    const product = bySlug.get(art.slug)
    return product ? [{ product, art }] : []
  })
}

/** Busy photos redone on the plain tile colour. Shown full-bleed, unlike the rail's cut-outs. */
const STUDIO: Record<string, string> = {
  'streetwear-t-shirts': '/catalog/streetwear-t-shirts/studio.webp',
}

/** Cut-out when there is one, then a studio version, otherwise the first product photo. */
export const productImage = (product: Pick<Product, 'slug' | 'image'>) =>
  ART.has(product.slug) ? wardrobeImage(product.slug, 'front') : (STUDIO[product.slug] ?? product.image)

/** Cut-out views first, then every product photo. */
export const productGallery = (product: Product): string[] => {
  const art = ART.get(product.slug)
  const cutouts = art
    ? [wardrobeImage(product.slug, 'front'), ...(art.back ? [wardrobeImage(product.slug, 'back')] : [])]
    : STUDIO[product.slug]
      ? [STUDIO[product.slug]]
      : []
  return [...cutouts, ...(product.images.length > 0 ? product.images : [product.image])]
}

export const isCutout = (src: string) => src.startsWith('/wardrobe/')
