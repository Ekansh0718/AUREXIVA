import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import { ArrowRight, X } from 'lucide-react'
import { PrimaryButton } from '@/components/ui/Button'
import { OptionPills } from '@/components/product/OptionPills'
import { useCart } from '@/context/CartContext'
import { useAddToBag } from '@/hooks/useAddToBag'
import { formatPrice } from '@/utils/format'
import { wardrobeImage, type WardrobePiece } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

/** Where the piece hangs on the rail, in viewport px: hook point and height. */
export interface FlightOrigin {
  x: number
  y: number
  height: number
}

interface QuickViewProps {
  piece: WardrobePiece
  position: number
  count: number
  origin: FlightOrigin
  onClosed: () => void
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

export const QuickView: React.FC<QuickViewProps> = ({ piece, position, count, origin, onClosed }) => {
  const { product, art } = piece
  const { openDrawer } = useCart()
  const bag = useAddToBag(product)
  const [view, setView] = useState<'front' | 'back'>('front')
  const flyerRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closing = useRef(false)

  const flight = useCallback(() => {
    const el = flyerRef.current
    if (!el) return 'none'
    const box = el.getBoundingClientRect()
    return `translate(${origin.x - (box.left + box.width / 2)}px, ${origin.y - box.top}px) scale(${origin.height / box.height})`
  }, [origin])

  useLayoutEffect(() => {
    const timing = { duration: 720, easing: EASE, fill: 'backwards' as const }
    flyerRef.current?.animate([{ transform: flight() }, { transform: 'none' }], timing)
    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, duration: 420 })
    panelRef.current?.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { ...timing, duration: 520, delay: 200 }
    )
    // Runs once: the piece takes off when the view opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = async (after?: () => void) => {
    if (closing.current) return
    closing.current = true
    setView('front')
    const timing = { duration: 460, easing: EASE, fill: 'forwards' as const }
    panelRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, duration: 140 })
    backdropRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], timing)
    const home = flyerRef.current?.animate([{ transform: 'none' }, { transform: flight() }], timing)
    await home?.finished.catch(() => undefined)
    onClosed()
    after?.()
  }

  const handleAdd = async () => {
    if (await bag.add()) close(openDrawer)
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain outline-none"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div ref={backdropRef} className="fixed inset-0 bg-background" />

          <button
            type="button"
            onClick={() => close()}
            className="fixed right-4 top-4 z-10 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-tile px-4 text-[13px] font-medium hover:bg-border-custom sm:right-6 sm:top-6"
          >
            Close <X className="h-4 w-4" />
          </button>

          <div className="relative mx-auto grid min-h-full max-w-[1080px] items-center gap-x-12 px-5 pb-10 md:grid-cols-[1.35fr_1fr] md:px-8">
            <div className="flex justify-center pt-4 [perspective:1400px] md:pt-0">
              <div
                ref={flyerRef}
                className="relative h-[46svh] max-w-full origin-top will-change-transform md:h-[min(78svh,680px)]"
                style={{ aspectRatio: `${art.front} / ${art.height}` }}
              >
                <div
                  className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]"
                  style={{ transform: view === 'back' ? 'rotateY(180deg)' : 'none', transitionTimingFunction: EASE }}
                >
                  <img
                    src={wardrobeImage(product.slug, 'front')}
                    alt={`${product.name}, front`}
                    className="absolute inset-0 h-full w-full object-contain [backface-visibility:hidden]"
                  />
                  {art.back && (
                    <img
                      src={wardrobeImage(product.slug, 'back')}
                      alt={`${product.name}, back`}
                      className="absolute inset-0 h-full w-full object-contain [backface-visibility:hidden] [transform:rotateY(180deg)]"
                    />
                  )}
                </div>
              </div>
            </div>

            <div ref={panelRef} className="mx-auto w-full max-w-[380px] text-left">
              <p className="text-[12px] tabular-nums text-secondary">
                {String(position).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </p>
              <Dialog.Title className="mt-1.5 text-[22px] font-semibold leading-tight">{product.name}</Dialog.Title>
              <p className="mt-1 text-[15px] font-medium">{formatPrice(product.price)}</p>

              {art.back && (
                <div className="mt-4 flex gap-5 border-b border-border-custom text-[13px]" role="group" aria-label="View">
                  {(['front', 'back'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={view === v}
                      onClick={() => setView(v)}
                      className={cn(
                        '-mb-px cursor-pointer border-b-2 pb-2 pt-1 font-medium capitalize',
                        view === v ? 'border-primary' : 'border-transparent text-secondary hover:text-primary'
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-col gap-4">
                <OptionPills label="Size" options={product.variants} value={bag.size} onChange={bag.setSize} />
                <OptionPills label="Colour" options={product.colors} value={bag.color} onChange={bag.setColor} />
              </div>

              <PrimaryButton className="mt-5 w-full" isLoading={bag.isAdding} disabled={!product.inStock} onClick={handleAdd}>
                {product.inStock ? 'Add to bag' : 'Sold out'}
              </PrimaryButton>
              <p role="alert" className="mt-2 min-h-5 text-[13px] text-error">{bag.error}</p>

              <Link
                to={`/product/${product.slug}`}
                className="mt-2 inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-[13px] font-medium hover:opacity-60"
              >
                Photos and details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
