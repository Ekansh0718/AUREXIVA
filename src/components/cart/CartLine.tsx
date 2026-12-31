import React from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { ProductThumb } from '@/components/product/ProductThumb'
import { useCart } from '@/context/CartContext'
import type { CartItem } from '@/services/cart'
import { formatPrice } from '@/utils/format'

/** One bag row, shared by the drawer and the bag page. */
export const CartLine: React.FC<{ item: CartItem; onNavigate?: () => void }> = ({ item, onNavigate }) => {
  const { updateQuantity, removeItem } = useCart()
  const options = [item.variant && `Size ${item.variant}`, item.color].filter(Boolean).join(', ')

  return (
    <div className="flex gap-3.5 border-b border-border-custom py-4 text-left last:border-b-0">
      <ProductThumb product={item.product} className="h-24 w-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link
            to={`/product/${item.product.slug}`}
            onClick={onNavigate}
            className="line-clamp-2 text-[14px] font-medium leading-snug hover:underline"
          >
            {item.product.name}
          </Link>
          <span className="shrink-0 text-[14px] font-semibold tabular-nums">
            {formatPrice(item.product.price * item.quantity)}
          </span>
        </div>
        {options && <p className="mt-0.5 text-[12px] text-secondary">{options}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="inline-flex h-9 items-center rounded-full border border-border-custom">
            <button
              type="button"
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label={`One fewer ${item.product.name}`}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-tile disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-5 text-center text-[13px] font-medium tabular-nums">{item.quantity}</span>
            <button
              type="button"
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              aria-label={`One more ${item.product.name}`}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-tile"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            aria-label={`Remove ${item.product.name}`}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-secondary hover:bg-tile hover:text-error"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
