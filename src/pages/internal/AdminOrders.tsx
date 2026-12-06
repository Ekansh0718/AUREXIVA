import React, { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Printer, X, Package } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { Badge } from '@/components/ui/Badge'
import { ShippingLabel, getCollectAmount } from '@/components/orders/ShippingLabel'
import { fetchAllOrders, type OrderRecord } from '@/services/orders'
import { usePageMeta } from '@/hooks/usePageMeta'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'
import { cn } from '@/utils/cn'

type Filter = 'all' | 'wholesale' | 'retail'

const statusLabel = (order: OrderRecord) => {
  if (order.paymentStatus === 'failed') return <Badge variant="error">Payment failed</Badge>
  if (order.paymentStatus === 'cancelled' || order.status === 'cancelled') return <Badge variant="secondary">Cancelled</Badge>
  if (order.orderType === 'wholesale') {
    return order.paymentStatus === 'success' ? (
      <Badge variant="success">Advance paid</Badge>
    ) : (
      <Badge variant="secondary">Awaiting advance</Badge>
    )
  }
  if (order.paymentMethod === 'cod') return <Badge variant="accent">Cash on delivery</Badge>
  return order.paymentStatus === 'success' ? <Badge variant="success">Paid</Badge> : <Badge variant="secondary">Pending</Badge>
}

/** Full-screen overlay: the label preview plus Print / Close. Only the label
 *  itself is printed (see the @media print rules in index.css). */
export const LabelModal: React.FC<{ order: OrderRecord; onClose: () => void }> = ({ order, onClose }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Shipping label"
    className="fixed inset-0 z-[60] flex flex-col items-center overflow-auto bg-primary/70 p-4 backdrop-blur-sm"
    onClick={onClose}
  >
    <div className="my-auto flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
      <div className="flex w-full items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-sun px-6 text-[14px] font-bold text-primary cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Print label
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid h-11 w-11 place-items-center rounded-full bg-white text-primary cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <ShippingLabel order={order} />
      <p className="max-w-[100mm] text-center text-[12px] text-white/80">
        Sized for a 4×6 in (100×150 mm) label. In the print dialog, set margins to None and scale to 100%.
      </p>
    </div>
  </div>
)

export const AdminOrders: React.FC = () => {
  usePageMeta('Orders', 'Owner view of all orders with printable parcel labels.')

  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: fetchAllOrders,
  })
  const [filter, setFilter] = useState<Filter>('wholesale')
  const [search, setSearch] = useState('')
  const [labelOrder, setLabelOrder] = useState<OrderRecord | null>(null)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      if (filter !== 'all' && o.orderType !== filter) return false
      if (!q) return true
      return [o.id, o.shippingAddress.fullName, o.businessName ?? '', o.phone ?? '', o.shippingAddress.city]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [orders, filter, search])

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full border px-5 py-2.5 text-[14px] font-bold cursor-pointer',
      active ? 'border-primary bg-primary text-white' : 'border-primary/25 text-primary hover:border-primary'
    )

  return (
    <Container className="py-10 text-left sm:py-14">
      <h1 className="text-[40px] font-extrabold leading-none tracking-tighter text-primary sm:text-[56px]">Orders</h1>
      <p className="mt-3 text-[15px] text-secondary">
        All customer orders. Print a parcel label with a QR code for any order.
      </p>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0">
          {(['wholesale', 'retail', 'all'] as Filter[]).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={chip(filter === f)}>
              {f === 'wholesale' ? 'Bulk orders' : f === 'retail' ? 'Retail orders' : 'All orders'}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, city or order ID"
          aria-label="Search orders"
          className="h-11 w-full rounded-full border border-primary/20 bg-card px-5 text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-sun md:max-w-sm"
        />
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => <LoadingSkeleton key={i} className="h-36 w-full rounded-premium" />)
        ) : error ? (
          <p className="rounded-2xl border border-error/20 bg-error/5 px-4 py-3 text-sm font-medium text-error">
            {getErrorMessage(error, 'Could not load orders.')} If you just set this up, run migration 0013 so admins can read orders.
          </p>
        ) : visible.length === 0 ? (
          <div className="rounded-premium border-2 border-dashed border-primary/20 py-20 text-center text-secondary">
            <Package className="mx-auto mb-3 h-8 w-8" />
            No orders match.
          </div>
        ) : (
          visible.map((order) => {
            const pieces = order.items.reduce((s, i) => s + i.quantity, 0)
            const collect = getCollectAmount(order)
            return (
              <article
                key={order.id}
                className="flex flex-col gap-4 rounded-premium border border-border-custom bg-card p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[20px] font-extrabold text-primary">
                      {order.shippingAddress.fullName}
                    </span>
                    {statusLabel(order)}
                    {order.orderType === 'wholesale' && <Badge variant="primary">Bulk</Badge>}
                  </div>
                  {order.businessName && (
                    <p className="text-[13px] font-semibold text-primary/80">
                      {order.businessName}
                      {order.gstin ? ` · GSTIN ${order.gstin}` : ''}
                    </p>
                  )}
                  <p className="mt-1 text-[13px] text-secondary">
                    {order.shippingAddress.address}, {order.shippingAddress.city} - {order.shippingAddress.zip}
                    {order.phone ? ` · ${order.phone}` : ''}
                  </p>
                  <p className="mt-2 text-[12px] text-secondary">
                    <span className="font-mono">{order.id}</span> ·{' '}
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="mt-2 text-[13px] text-primary">
                    <span className="font-semibold">{pieces} pcs:</span>{' '}
                    {order.items
                      .map((i) => `${i.productName}${i.variant ? ` (${i.variant}` : ''}${i.color ? `${i.variant ? ', ' : ' ('}${i.color}` : ''}${i.variant || i.color ? ')' : ''} ×${i.quantity}`)
                      .join(', ')}
                  </p>
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-border-custom/60 pt-4 lg:w-60 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">Order total</p>
                    <p className="text-[18px] font-extrabold text-primary">{formatPrice(order.total)}</p>
                    {order.orderType === 'wholesale' && (
                      <p className="text-[12px] font-semibold text-accent">
                        Advance {formatPrice(order.advanceAmount ?? 0)} · COD {formatPrice(collect)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLabelOrder(order)}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[13px] font-bold text-white hover:bg-primary/85 cursor-pointer"
                  >
                    <Printer className="h-4 w-4" /> Print label
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>

      {labelOrder && <LabelModal order={labelOrder} onClose={() => setLabelOrder(null)} />}
    </Container>
  )
}
