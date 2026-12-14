import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Boxes, Minus, Plus, Percent, Banknote, Trash2, PackageCheck } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { useCategories, useProducts } from '@/hooks/useCatalog'
import { usePayment } from '@/hooks/usePayment'
import { usePageMeta } from '@/hooks/usePageMeta'
import {
  createOrder,
  WHOLESALE_ADVANCE_RATE,
  WHOLESALE_MIN_PIECES,
} from '@/services/orders'
import { paymentConfig } from '@/services/payment/payment.config'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'
import { cn } from '@/utils/cn'

const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

const bulkSchema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  gstin: z
    .string()
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => v === '' || GSTIN_PATTERN.test(v), 'Enter a valid 15-character GSTIN'),
  phone: z.string().regex(/^[6-9][0-9]{9}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  name: z.string().min(2, 'Contact name is required'),
  address: z.string().min(5, 'Delivery address is required'),
  city: z.string().min(2, 'City is required'),
  zip: z.string().min(5, 'PIN code must be at least 5 characters'),
})

type BulkFields = z.input<typeof bulkSchema>

interface OrderLine {
  key: string
  product: Product
  variant: string | null
  color: string | null
  quantity: number
}

const lineKey = (productId: string, variant: string | null, color: string | null) =>
  `${productId}|${variant ?? ''}|${color ?? ''}`

const selectClass =
  'h-10 rounded-full border border-primary/20 bg-card px-3 text-[13px] font-semibold text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-sun cursor-pointer'

/** One catalogue row: pick size / colour / quantity and add it to the order. */
const ProductPicker: React.FC<{ product: Product; onAdd: (line: Omit<OrderLine, 'key'>) => void }> = ({
  product,
  onAdd,
}) => {
  const [variant, setVariant] = useState(product.variants[0] ?? '')
  const [color, setColor] = useState(product.colors[0] ?? '')
  const [quantity, setQuantity] = useState(0)

  const clamp = (n: number) => Math.max(0, Math.min(9999, Math.floor(n) || 0))

  return (
    <div className="flex flex-col gap-4 rounded-premium border border-border-custom bg-card p-3 sm:flex-row sm:items-center">
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-[18px] object-cover"
      />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[18px] font-bold leading-tight text-primary line-clamp-1">{product.name}</h3>
        <p className="mt-0.5 text-[13px] font-semibold text-secondary">
          {formatPrice(product.price)} <span className="font-normal">/ piece</span>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {product.variants.length > 0 && (
            <select
              aria-label={`Size for ${product.name}`}
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              className={selectClass}
            >
              {product.variants.map((v) => (
                <option key={v} value={v}>
                  Size {v}
                </option>
              ))}
            </select>
          )}
          {product.colors.length > 0 && (
            <select
              aria-label={`Colour for ${product.name}`}
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className={selectClass}
            >
              {product.colors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <div className="inline-flex h-10 items-center rounded-full border border-primary/20 bg-card">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => clamp(q - 1))}
              className="grid h-10 w-9 place-items-center text-primary cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(clamp(Number(e.target.value)))}
              aria-label={`Quantity for ${product.name}`}
              className="w-12 bg-transparent text-center text-[14px] font-bold text-primary focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => clamp(q + 1))}
              className="grid h-10 w-9 place-items-center text-primary cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <button
        type="button"
        disabled={!product.inStock || quantity < 1}
        onClick={() => {
          onAdd({ product, variant: variant || null, color: color || null, quantity })
          setQuantity(0)
        }}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13px] font-bold text-white hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        {product.inStock ? 'Add to order' : 'Sold out'}
      </button>

    </div>
  )
}

export const BulkOrder: React.FC = () => {
  usePageMeta(
    'Bulk & Wholesale Orders',
    'Order Aurexiva footwear, clothing and electronics in bulk. Minimum 10 pieces, pay 50% in advance and the rest on delivery.'
  )

  const navigate = useNavigate()
  const { user } = useAuth()
  const { initiatePayment, isProcessing: isPaymentProcessing } = usePayment()
  const { data: categories = [] } = useCategories()
  const [categorySlug, setCategorySlug] = useState<string | undefined>(undefined)
  const [search, setSearch] = useState('')
  const { data: products = [], isLoading: isLoadingProducts } = useProducts({ categorySlug })
  const [lines, setLines] = useState<OrderLine[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BulkFields>({
    resolver: zodResolver(bulkSchema),
    defaultValues: { email: user?.email ?? '', gstin: '' },
  })

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products
  }, [products, search])

  const pieces = lines.reduce((sum, l) => sum + l.quantity, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0)
  const shipping = lines.length === 0 ? 0 : subtotal > 800 ? 0 : 99
  const total = subtotal + shipping
  const advance = Math.round(total * WHOLESALE_ADVANCE_RATE * 100) / 100
  const balance = Math.round((total - advance) * 100) / 100
  const remaining = Math.max(0, WHOLESALE_MIN_PIECES - pieces)
  const meetsMinimum = pieces >= WHOLESALE_MIN_PIECES
  const progress = Math.min(100, (pieces / WHOLESALE_MIN_PIECES) * 100)

  const addLine = (line: Omit<OrderLine, 'key'>) => {
    const key = lineKey(line.product.id, line.variant, line.color)
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key)
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + line.quantity } : l))
      }
      return [...prev, { ...line, key }]
    })
  }

  const setLineQuantity = (key: string, quantity: number) =>
    setLines((prev) =>
      prev.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(9999, quantity || 1)) } : l))
    )

  const removeLine = (key: string) => setLines((prev) => prev.filter((l) => l.key !== key))

  const onSubmit = async (raw: BulkFields) => {
    if (!user || !meetsMinimum) return
    const data = bulkSchema.parse(raw)
    setFormError(null)
    setIsSubmitting(true)

    try {
      // PAYMENTS PAUSED (temporary): bulk orders need the online advance, so
      // stop before an unpaid order is created. Set to false to restore.
      const PAYMENTS_PAUSED = true as boolean
      if (PAYMENTS_PAUSED) {
        throw new Error('Bulk orders are temporarily paused. Please try again tomorrow.')
      }
      const order = await createOrder(
        user.id,
        lines,
        { fullName: data.name, email: data.email, address: data.address, city: data.city, zip: data.zip },
        subtotal,
        total,
        { businessName: data.businessName, gstin: data.gstin, phone: data.phone }
      )

      // Only the 50% advance goes through the gateway; the balance is paid
      // in cash on delivery. The server recomputes the advance from the
      // order items, so this figure is for display / the mock gateway only.
      const payment = await initiatePayment({
        orderId: order.id,
        amount: advance,
        currency: paymentConfig.currency,
        customerName: data.name,
        customerEmail: data.email,
      })
      navigate(payment.redirectUrl)
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to start your bulk order. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = isSubmitting || isPaymentProcessing

  return (
    <div className="flex flex-col gap-10 pb-28 text-left lg:pb-20">
      {/* Intro band */}
      <section className="px-3 pt-4 sm:px-6">
        <div className="mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-frame)] bg-sun px-6 py-12 sm:px-14 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-primary">
            <Boxes className="h-4 w-4" /> Wholesale
          </span>
          <h1 className="mt-5 max-w-3xl text-[44px] font-extrabold leading-[0.95] tracking-tighter text-primary sm:text-[72px]">
            Order in bulk.
            <br />
            Pay half now.
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            {[
              { icon: PackageCheck, text: `Minimum ${WHOLESALE_MIN_PIECES} pieces per order` },
              { icon: Percent, text: '50% advance, paid online' },
              { icon: Banknote, text: '50% balance on delivery' },
            ].map(({ icon: Icon, text }) => (
              <span
                key={text}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] font-bold text-white"
              >
                <Icon className="h-4 w-4 text-sun" />
                {text}
              </span>
            ))}
          </div>
        </div>
      </section>

      <Container>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_380px]">
          <div className="flex min-w-0 flex-col gap-10">
            {/* 1. Choose products */}
            <section>
              <h2 className="text-[28px] font-extrabold tracking-tight text-primary">1. Choose products</h2>
              <p className="mt-1 text-[14px] text-secondary">
                Same prices as retail. Mix products, sizes and colours freely — {WHOLESALE_MIN_PIECES} pieces in total.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[{ slug: undefined as string | undefined, name: 'All' }, ...categories.map((c) => ({ slug: c.slug as string | undefined, name: c.name }))].map(
                  (c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setCategorySlug(c.slug)}
                      className={cn(
                        'rounded-full border px-4 py-2 text-[13px] font-bold cursor-pointer',
                        categorySlug === c.slug
                          ? 'border-primary bg-primary text-white'
                          : 'border-primary/25 text-primary hover:border-primary'
                      )}
                    >
                      {c.name}
                    </button>
                  )
                )}
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="ml-auto h-10 w-full rounded-full border border-primary/20 bg-card px-4 text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-sun sm:w-56"
                />
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {isLoadingProducts ? (
                  [...Array(4)].map((_, i) => <LoadingSkeleton key={i} className="h-[120px] w-full rounded-premium" />)
                ) : visibleProducts.length === 0 ? (
                  <p className="rounded-premium border border-border-custom bg-card p-8 text-center text-[14px] text-secondary">
                    No products match your search.
                  </p>
                ) : (
                  visibleProducts.map((product) => (
                    <ProductPicker key={product.id} product={product} onAdd={addLine} />
                  ))
                )}
              </div>
            </section>

            {/* 2. Business & delivery details */}
            <section>
              <h2 className="text-[28px] font-extrabold tracking-tight text-primary">2. Business & delivery</h2>
              {formError && (
                <p className="mt-4 rounded-2xl border border-error/20 bg-error/5 px-3.5 py-2.5 text-xs font-medium text-error">
                  {formError}
                </p>
              )}
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-premium border border-border-custom bg-card p-6 sm:grid-cols-2 sm:p-8">
                <Input
                  label="Business / Shop Name"
                  placeholder="Sharma Traders"
                  error={errors.businessName?.message}
                  disabled={isBusy}
                  {...register('businessName')}
                />
                <Input
                  label="GSTIN (optional)"
                  placeholder="22AAAAA0000A1Z5"
                  maxLength={15}
                  error={errors.gstin?.message}
                  disabled={isBusy}
                  {...register('gstin')}
                />
                <Input
                  label="Contact Name"
                  placeholder="Full name"
                  error={errors.name?.message}
                  disabled={isBusy}
                  {...register('name')}
                />
                <Input
                  label="Mobile Number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  error={errors.phone?.message}
                  disabled={isBusy}
                  {...register('phone')}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="name@example.com"
                    error={errors.email?.message}
                    disabled={isBusy}
                    {...register('email')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Delivery Address"
                    placeholder="Shop no., street, area"
                    error={errors.address?.message}
                    disabled={isBusy}
                    {...register('address')}
                  />
                </div>
                <Input
                  label="City"
                  placeholder="Patna"
                  error={errors.city?.message}
                  disabled={isBusy}
                  {...register('city')}
                />
                <Input
                  label="PIN Code"
                  placeholder="800001"
                  error={errors.zip?.message}
                  disabled={isBusy}
                  {...register('zip')}
                />
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside id="bulk-summary" className="flex scroll-mt-24 flex-col gap-5 rounded-premium border border-border-custom bg-card p-6 lg:sticky lg:top-[92px]">
            <h2 className="font-display text-[22px] font-extrabold text-primary">Your bulk order</h2>

            <div>
              <div className="flex items-center justify-between text-[13px] font-bold text-primary">
                <span>
                  {pieces} / {WHOLESALE_MIN_PIECES} pieces
                </span>
                <span className={meetsMinimum ? 'text-success' : 'text-accent'}>
                  {meetsMinimum ? 'Minimum met' : `Add ${remaining} more`}
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream-deep">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', meetsMinimum ? 'bg-success' : 'bg-accent')}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {lines.length === 0 ? (
              <p className="rounded-2xl bg-cream-deep px-4 py-6 text-center text-[13px] text-secondary">
                Nothing added yet. Pick products on the left.
              </p>
            ) : (
              <ul className="flex max-h-[320px] flex-col gap-3 overflow-y-auto pr-1">
                {lines.map((line) => (
                  <li key={line.key} className="flex items-start justify-between gap-3 text-[13px]">
                    <div className="min-w-0">
                      <p className="font-semibold text-primary line-clamp-1">{line.product.name}</p>
                      <p className="text-[11px] text-secondary">
                        {[line.variant && `Size ${line.variant}`, line.color].filter(Boolean).join(' · ') || 'Standard'}
                      </p>
                      <div className="mt-1.5 inline-flex items-center rounded-full border border-primary/20">
                        <button
                          type="button"
                          aria-label="Decrease"
                          onClick={() => setLineQuantity(line.key, line.quantity - 1)}
                          className="grid h-7 w-7 place-items-center cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) => setLineQuantity(line.key, Number(e.target.value))}
                          aria-label={`Quantity of ${line.product.name}`}
                          className="w-10 bg-transparent text-center text-[12px] font-bold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase"
                          onClick={() => setLineQuantity(line.key, line.quantity + 1)}
                          className="grid h-7 w-7 place-items-center cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="font-bold text-primary">{formatPrice(line.product.price * line.quantity)}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${line.product.name}`}
                        onClick={() => removeLine(line.key)}
                        className="text-secondary hover:text-error cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col gap-2.5 border-t border-border-custom pt-4 text-[13px] font-medium text-secondary">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-primary">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-primary">{lines.length === 0 ? '—' : shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-[15px] font-bold text-primary">
                <span>Order total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl bg-sun p-4 text-primary">
              <div className="flex justify-between text-[15px] font-extrabold">
                <span>Pay now (50%)</span>
                <span>{formatPrice(advance)}</span>
              </div>
              <div className="flex justify-between text-[13px] font-semibold text-primary/75">
                <span>Balance on delivery (COD)</span>
                <span>{formatPrice(balance)}</span>
              </div>
            </div>

            <PrimaryButton type="submit" isLoading={isBusy} disabled={!meetsMinimum || isBusy} className="w-full">
              {meetsMinimum ? `Pay ${formatPrice(advance)} advance` : `Add ${remaining} more piece${remaining === 1 ? '' : 's'}`}
            </PrimaryButton>
            {meetsMinimum ? (
              <p className="text-center text-[11px] text-secondary">
                Your order is confirmed once the 50% advance is paid.
              </p>
            ) : (
              <p className="rounded-2xl border border-accent/30 bg-accent/10 px-3 py-2 text-center text-[12px] font-semibold text-accent">
                Please add a minimum of {WHOLESALE_MIN_PIECES} pieces in total to place a bulk order.
              </p>
            )}
          </aside>
        </form>
      </Container>

      {/* Mobile: the summary sits below the form, so keep the running total in reach */}
      {pieces > 0 && (
        <div className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-full bg-primary py-2 pl-5 pr-2 text-white shadow-[0_18px_40px_-14px_rgba(22,19,14,0.6)] lg:hidden">
          <div className="min-w-0 leading-tight">
            <p className="text-[13px] font-bold">
              {pieces} / {WHOLESALE_MIN_PIECES} pieces
            </p>
            <p className="truncate text-[11px] text-white/65">
              {meetsMinimum ? `Pay ${formatPrice(advance)} now` : `Add ${remaining} more to continue`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('bulk-summary')?.scrollIntoView({ behavior: 'smooth' })}
            className="h-10 shrink-0 rounded-full bg-sun px-5 text-[13px] font-bold text-primary cursor-pointer"
          >
            View order
          </button>
        </div>
      )}
    </div>
  )
}
