import React from 'react'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/shipping'
import { wardrobeImage } from '@/utils/wardrobe'

const GARMENTS = [
  'fn3-men-s-half-zip-color-block-regularfit-t-shirt',
  'pink-polo-shirt',
  'black-long-sleeve-polo-shirt',
  'avejo-men-polo-tshirt',
]
const BAGS = [
  'fur-jaden-anti-theft-number-lock-backpack',
  'miraggio-bella-shoulder-bag',
  'arctic-hunter-premium-laptop-backpack',
  'inovera-faux-leather-handbag-combo',
]
/** These have no hanging cut-outs, so their studio photos are blended into the banner. */
const PHOTOS: Record<string, string[]> = {
  footwear: ['nike-promina-walking-shoes', 'asics-gel-sonoma-8', 'reebok-zig-dynamica-lite-running-shoes'],
  electronics: ['sony-wh-ch530-headphones', 'boat-rockerz-512-anc', 'oneplus-nord-buds-4-pro'],
}

interface CollectionBannerProps {
  /** Set when exactly one category is showing. */
  category?: { name: string; slug: string }
}

export const CollectionBanner: React.FC<CollectionBannerProps> = ({ category }) => {
  const photos = category && PHOTOS[category.slug]
  const hanging = category?.slug === 'bags' ? BAGS : GARMENTS

  return (
    <section
      aria-label="Collection"
      className="relative grid overflow-hidden rounded-frame bg-[linear-gradient(100deg,#d9d9dc,#e9e9eb_65%)] text-left md:h-[236px] md:grid-cols-[1.55fr_1fr]"
    >
      <div aria-hidden="true" className="relative h-40 overflow-hidden md:h-full">
        {photos ? (
          <div className="flex h-full items-center justify-around px-2 md:px-6">
            {photos.map((slug) => (
              <img
                key={slug}
                src={`/catalog/${slug}/1.webp`}
                alt=""
                className="h-full w-1/3 object-cover mix-blend-multiply brightness-105"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="absolute inset-x-0 top-4 h-1.5 rounded-r-full bg-[linear-gradient(#fff,#a9a9ae)] shadow-sm" />
            <div className="absolute inset-x-0 top-3 flex justify-end pr-8 md:pr-12">
              {hanging.map((slug) => (
                <img
                  key={slug}
                  src={wardrobeImage(slug, 'front')}
                  alt=""
                  className="-mx-3 h-52 w-auto max-w-none drop-shadow-[0_10px_14px_rgba(17,17,19,0.22)] md:-mx-5 md:h-[300px]"
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col justify-center p-5 md:px-8">
        <p className="text-[13px] font-medium">Collections</p>
        <p className="mt-1.5 max-w-[18ch] font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.025em] lg:text-[28px]">
          Explore the {category ? category.name.toLowerCase() : 'full Aurexiva'} collection
        </p>
        <p className="mt-2.5 max-w-[34ch] text-[13px] leading-relaxed text-primary/70">
          Free shipping on orders above ₹{FREE_SHIPPING_THRESHOLD}.
        </p>
      </div>
    </section>
  )
}
