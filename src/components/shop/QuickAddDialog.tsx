import React from 'react'
import { OptionPills } from '@/components/product/OptionPills'
import { ProductThumb } from '@/components/product/ProductThumb'
import { PrimaryButton } from '@/components/ui/Button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useCart } from '@/context/CartContext'
import { useAddToBag } from '@/hooks/useAddToBag'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/format'

/** Size and colour choice for a product added straight from the grid. */
export const QuickAddDialog: React.FC<{ product: Product; onClose: () => void }> = ({ product, onClose }) => {
  const { openDrawer } = useCart()
  const bag = useAddToBag(product)

  const handleAdd = async () => {
    if (!(await bag.add())) return
    onClose()
    openDrawer()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90svh] overflow-y-auto rounded-frame border-border-custom bg-card p-5 text-left sm:max-w-[420px]"
      >
        <div className="flex items-center gap-4 pr-6">
          <ProductThumb product={product} className="h-20 w-20 shrink-0" />
          <div className="min-w-0">
            <DialogTitle className="text-[17px] leading-snug">{product.name}</DialogTitle>
            <p className="mt-1 text-[14px] text-secondary">{formatPrice(product.price)}</p>
          </div>
        </div>
        <OptionPills label="Size" options={product.variants} value={bag.size} onChange={bag.setSize} />
        <OptionPills label="Colour" options={product.colors} value={bag.color} onChange={bag.setColor} />
        <div>
          <p role="alert" className="mb-2 text-[13px] text-error empty:hidden">{bag.error}</p>
          <PrimaryButton className="w-full" isLoading={bag.isAdding} onClick={handleAdd}>
            Add to bag
          </PrimaryButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
