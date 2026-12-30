import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CartLine } from '@/components/cart/CartLine'
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/utils/format'
import { getShipping } from '@/utils/shipping'

export const CartDrawer: React.FC = () => {
  const { items, subtotal, totalCount, isDrawerOpen, setDrawerOpen } = useCart()
  const navigate = useNavigate()
  const shipping = getShipping(subtotal, items.map((i) => i.product.slug))

  const go = (path: string) => {
    setDrawerOpen(false)
    navigate(path)
  }

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent aria-describedby={undefined} className="w-[min(100vw,420px)] gap-0 sm:max-w-none">
        <div className="flex h-16 shrink-0 items-center gap-2 px-5">
          <SheetTitle className="text-[18px]">Bag</SheetTitle>
          {totalCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-tile px-1.5 text-[11px] font-semibold">{totalCount}</span>
          )}
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center">
            <p className="text-[14px] text-secondary">Your bag is empty.</p>
            <PrimaryButton onClick={() => go('/products')}>Shop everything</PrimaryButton>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              {items.map((item) => (
                <CartLine key={item.id} item={item} onNavigate={() => setDrawerOpen(false)} />
              ))}
            </div>
            <div className="shrink-0 border-t border-border-custom px-5 pb-5 pt-4 text-[14px]">
              <div className="flex justify-between text-secondary">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-[16px] font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(subtotal + shipping)}</span>
              </div>
              <PrimaryButton className="mt-4 w-full" onClick={() => go('/checkout')}>Check out</PrimaryButton>
              <SecondaryButton className="mt-2 w-full" onClick={() => go('/cart')}>View bag</SecondaryButton>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
