import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { AccountNav } from '@/components/account/AccountNav'
import { SectionTitle } from '@/components/common/SectionTitle'
import { Badge } from '@/components/ui/Badge'
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { fetchUserOrders, type OrderRecord } from '@/services/orders'
import { formatPrice } from '@/utils/format'

const statusBadge = (order: OrderRecord) => {
  if (order.paymentMethod === 'cod' && order.status === 'pending') {
    return <Badge variant="accent">Cash on Delivery</Badge>
  }
  if (order.paymentStatus === 'failed') return <Badge variant="error">Payment Failed</Badge>
  if (order.paymentStatus === 'cancelled') return <Badge variant="secondary">Cancelled</Badge>
  if (order.paymentStatus === 'refunded') return <Badge variant="secondary">Refunded</Badge>
  switch (order.status) {
    case 'paid':
      return <Badge variant="success">Paid</Badge>
    case 'shipped':
      return <Badge variant="accent">Shipped</Badge>
    case 'delivered':
      return <Badge variant="success">Delivered</Badge>
    case 'cancelled':
      return <Badge variant="error">Cancelled</Badge>
    default:
      return <Badge variant="secondary">Pending Payment</Badge>
  }
}

export const Orders: React.FC = () => {
  const { user } = useAuth()
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    fetchUserOrders(user.id)
      .then(setOrders)
      .finally(() => setIsLoading(false))
  }, [user])

  return (
    <Container className="py-8 sm:py-10 text-left">
      <SectionTitle title="Your orders" subtitle="Status, items and totals for everything you have ordered." />

      <AccountNav />

        {/* Main Content Area */}
        <div className="flex flex-col gap-3">
          {isLoading ? (
            [...Array(2)].map((_, i) => <LoadingSkeleton key={i} className="h-28 w-full rounded-premium" />)
          ) : orders.length > 0 ? (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-border-custom p-4 sm:p-5 rounded-premium flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                {/* Left side: Order Metadata */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-body font-bold text-primary">{order.id.slice(0, 8).toUpperCase()}</span>
                    {statusBadge(order)}
                  </div>
                  <div className="text-xs text-secondary/80 font-medium">
                    Ordered on{' '}
                    <span className="text-primary font-semibold">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-medium text-secondary">
                    Items:{' '}
                    <span className="text-primary font-semibold">
                      {order.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                    </span>
                  </div>
                </div>

                {/* Right side: Summary and button */}
                <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-border-custom/50">
                  <div className="text-left sm:text-right">
                    <p className="text-[12px] text-secondary">Total</p>
                    <p className="text-btn font-bold text-primary mt-0.5">{formatPrice(order.total)}</p>
                    {order.orderType === 'wholesale' && (
                      <p className="mt-0.5 text-[12px] font-semibold text-accent">
                        Bulk · {formatPrice(order.balanceAmount)} due on delivery
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent transition-colors cursor-pointer select-none"
                  >
                    View Details
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center border border-dashed border-border-custom rounded-premium">
              <p className="text-body text-secondary">You haven't placed any orders yet.</p>
              <Link to="/products" className="mt-4 inline-block text-[13px] font-semibold text-primary underline">
                Browse our collections
              </Link>
            </div>
          )}
        </div>
    </Container>
  )
}
