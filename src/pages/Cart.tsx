import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { CartLine } from '@/components/cart/CartLine'
import { SectionTitle } from '@/components/common/SectionTitle'
import { PrimaryButton } from '@/components/ui/Button'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/utils/format'
import { getShipping } from '@/utils/shipping'

export const Cart: React.FC = () => {
  const { items, isLoading, subtotal } = useCart()

  const shipping = getShipping(subtotal, items.map((i) => i.product.slug))
  const total = items.length > 0 ? subtotal + shipping : 0

  if (isLoading) {
    return (
      <Container className="py-8 sm:py-10 text-left">
        <SectionTitle title="Bag" />
        <div className="flex flex-col gap-6 mt-8">
          {[...Array(2)].map((_, i) => (
            <LoadingSkeleton key={i} className="h-32 w-full rounded-premium" />
          ))}
        </div>
      </Container>
    )
  }

  return (
    <Container className="py-8 sm:py-10 text-left">
      <SectionTitle title="Bag" />

      {items.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
          {/* Cart Items List */}
          <div className="rounded-premium border border-border-custom bg-card px-4 sm:px-5 lg:col-span-2">
            {items.map((item) => (
              <CartLine key={item.id} item={item} />
            ))}
          </div>

          {/* Summary Sidebar */}
          <div className="bg-white border border-border-custom p-5 rounded-premium lg:sticky lg:top-20">
            <h3 className="mb-4 text-[15px] font-semibold">
              Summary
            </h3>
            <div className="flex flex-col gap-2.5 text-[14px] text-secondary">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-primary">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-primary">
                  {shipping === 0 ? 'Free' : formatPrice(shipping)}
                </span>
              </div>
              <div className="border-t border-border-custom/50 pt-4 flex justify-between text-body font-semibold text-primary">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link to="/checkout" className="block mt-5">
              <PrimaryButton className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Check out
              </PrimaryButton>
            </Link>

            <div className="mt-4 text-center">
              <Link to="/products" className="text-xs font-semibold text-secondary hover:text-primary transition-colors">
                Keep shopping
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Bag state */
        <div className="py-16 text-center border border-dashed border-border-custom rounded-premium mt-8">
          <p className="text-body text-secondary mb-6">Your bag is empty.</p>
          <Link to="/products">
            <PrimaryButton>Shop everything</PrimaryButton>
          </Link>
        </div>
      )}
    </Container>
  )
}
