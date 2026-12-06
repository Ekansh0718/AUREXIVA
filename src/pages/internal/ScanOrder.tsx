import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Phone, Printer, X, Building2, Wallet, PackageCheck } from 'lucide-react'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { Badge } from '@/components/ui/Badge'
import { getCollectAmount } from '@/components/orders/ShippingLabel'
import { LabelModal } from '@/pages/internal/AdminOrders'
import { getOrder, type OrderRecord } from '@/services/orders'
import { usePageMeta } from '@/hooks/usePageMeta'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'

/**
 * Where a parcel label's QR code lands. The scanner's phone opens
 * /scan/<orderId>; this page pops the order up in a dialog over a dimmed
 * screen. It sits behind AdminRoute, so only a signed-in admin can see it.
 */
export const ScanOrder: React.FC = () => {
  usePageMeta('Scanned order', 'Order details from a parcel label.')
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<OrderRecord | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showLabel, setShowLabel] = useState(false)

  useEffect(() => {
    if (!orderId) return
    getOrder(orderId)
      .then((o) => {
        setOrder(o)
        if (!o) setError('No order found for this code.')
      })
      .catch((e) => setError(getErrorMessage(e, 'Could not load this order.')))
      .finally(() => setIsLoading(false))
  }, [orderId])

  const close = () => navigate('/admin/orders')

  const pieces = order?.items.reduce((s, i) => s + i.quantity, 0) ?? 0
  const collect = order ? getCollectAmount(order) : 0
  const isWholesale = order?.orderType === 'wholesale'
  const advanceMissing = isWholesale && order?.paymentStatus !== 'success'

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-primary/70 p-0 backdrop-blur-md sm:items-center sm:p-6">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Scanned order details"
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[32px] bg-card text-left shadow-2xl sm:rounded-[32px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-sun px-6 pb-5 pt-6">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              <PackageCheck className="h-3.5 w-3.5" /> {isWholesale ? 'Bulk order' : 'Order'}
            </span>
            <h1 className="mt-3 font-display text-[26px] font-extrabold leading-tight text-primary">
              {order ? order.shippingAddress.fullName : 'Scanned order'}
            </h1>
            {order?.businessName && (
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-primary/80">
                <Building2 className="h-3.5 w-3.5" /> {order.businessName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              <LoadingSkeleton className="h-6 w-2/3" />
              <LoadingSkeleton className="h-20 w-full rounded-2xl" />
              <LoadingSkeleton className="h-32 w-full rounded-2xl" />
            </div>
          ) : error || !order ? (
            <p className="rounded-2xl border border-error/20 bg-error/5 px-4 py-3 text-sm font-medium text-error">
              {error ?? 'Order not found.'} Make sure you are signed in with the admin account.
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Collect cash */}
              <div className="flex items-center justify-between rounded-2xl bg-primary px-5 py-4 text-white">
                <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide">
                  <Wallet className="h-4 w-4 text-sun" />
                  {advanceMissing ? 'Advance not paid' : collect > 0 ? 'Collect on delivery' : 'Prepaid'}
                </span>
                <span className="font-display text-[26px] font-extrabold text-sun">
                  {advanceMissing ? '—' : collect > 0 ? formatPrice(collect) : '₹0'}
                </span>
              </div>

              {/* Contact */}
              <div className="flex flex-col gap-3 text-[14px]">
                <a
                  href={order.phone ? `tel:${order.phone}` : undefined}
                  className="flex items-center gap-3 rounded-2xl border border-border-custom px-4 py-3 font-semibold text-primary"
                >
                  <Phone className="h-4 w-4 text-accent" /> {order.phone ?? 'No phone on file'}
                </a>
                <div className="flex items-start gap-3 rounded-2xl border border-border-custom px-4 py-3 text-primary">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>
                    {order.shippingAddress.address}
                    <br />
                    <span className="font-semibold">
                      {order.shippingAddress.city} - {order.shippingAddress.zip}
                    </span>
                  </span>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-secondary">
                  {pieces} piece{pieces === 1 ? '' : 's'}
                </p>
                <ul className="divide-y divide-border-custom rounded-2xl border border-border-custom">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                      <div className="min-w-0">
                        <p className="font-semibold text-primary">{item.productName}</p>
                        <p className="text-[11px] text-secondary">
                          {[item.variant && `Size ${item.variant}`, item.color].filter(Boolean).join(' · ') || 'Standard'}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-primary">×{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Money + meta */}
              <div className="flex flex-col gap-1.5 text-[13px] text-secondary">
                <div className="flex justify-between">
                  <span>Order total</span>
                  <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                </div>
                {isWholesale && (
                  <div className="flex justify-between">
                    <span>Advance paid (50%)</span>
                    <span className="font-bold text-primary">{formatPrice(order.advanceAmount ?? 0)}</span>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="break-all font-mono text-[11px]">{order.id}</span>
                  <Badge variant={order.paymentStatus === 'success' ? 'success' : 'secondary'}>
                    {order.paymentStatus === 'success' ? 'Payment received' : 'Payment pending'}
                  </Badge>
                </div>
                <p className="text-[11px]">
                  Ordered{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {order && (
          <div className="flex gap-3 border-t border-border-custom bg-card px-6 py-4">
            <button
              type="button"
              onClick={() => setShowLabel(true)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-bold text-white cursor-pointer"
            >
              <Printer className="h-4 w-4" /> Print label
            </button>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-primary text-[14px] font-bold text-primary cursor-pointer"
            >
              All orders
            </button>
          </div>
        )}
      </motion.div>

      {showLabel && order && <LabelModal order={order} onClose={() => setShowLabel(false)} />}
    </div>
  )
}
