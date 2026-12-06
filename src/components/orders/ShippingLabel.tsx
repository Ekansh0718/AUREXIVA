import React from 'react'
import { QRCodeSVG } from 'qrcode.react'
import type { OrderRecord } from '@/services/orders'
import { formatPrice } from '@/utils/format'

/** Sender printed on every parcel label. */
export const SENDER = {
  name: 'AUREXIVA PRODUCT PRIVATE LIMITED',
  address: 'Chainpur Mobarakpur, Siwan, Bihar 841203',
  gstin: '10ABFCA8055J1ZS',
}

/** Lines that fit on a 4x6 label; the rest are summarised in one row. */
const MAX_LINES = 7

/** What the courier / owner collects in cash at the door. */
export const getCollectAmount = (order: OrderRecord): number => {
  if (order.orderType === 'wholesale') {
    // The 50% advance is paid online; only the balance is cash on delivery.
    return order.paymentStatus === 'success' ? order.balanceAmount : order.total
  }
  return order.paymentMethod === 'cod' ? order.total : 0
}

/** Plain-text QR payload: order id + who it is for, readable by any scanner. */
export const buildQrPayload = (order: OrderRecord): string =>
  [
    `AUREXIVA ORDER ${order.id}`,
    `Name: ${order.shippingAddress.fullName}`,
    `Phone: ${order.phone ?? '-'}`,
  ].join('\n')

/**
 * A 100mm x 150mm (4x6in) parcel label, the size courier thermal printers use.
 * It carries the `print-area` class so the print stylesheet in index.css
 * prints only this element and sets the page size to match.
 */
export const ShippingLabel: React.FC<{ order: OrderRecord }> = ({ order }) => {
  const { shippingAddress: to } = order
  const collect = getCollectAmount(order)
  const pieces = order.items.reduce((sum, i) => sum + i.quantity, 0)
  const isWholesale = order.orderType === 'wholesale'
  const hiddenLines = order.items.slice(MAX_LINES)
  const advanceMissing = isWholesale && order.paymentStatus !== 'success'

  return (
    <div
      className="print-area flex flex-col bg-white p-[4mm] text-[#111] box-border border-2 border-black"
      style={{ width: '100mm', height: '150mm', fontFamily: 'Arial, Helvetica, sans-serif' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-[2mm]">
        <span className="text-[18px] font-black tracking-[0.12em]">AUREXIVA</span>
        <span className="rounded border border-black px-[2mm] py-[0.5mm] text-[9px] font-bold uppercase tracking-wider">
          {isWholesale ? 'Bulk / Wholesale' : 'Retail'}
        </span>
      </div>

      {/* Ship to */}
      <div className="border-b border-black py-[2.5mm]">
        <p className="text-[8px] font-bold uppercase tracking-widest">Ship to</p>
        <p className="mt-[1mm] text-[16px] font-black leading-tight">{to.fullName}</p>
        {order.businessName && <p className="text-[11px] font-bold leading-tight">{order.businessName}</p>}
        <p className="mt-[1mm] text-[11px] leading-snug">{to.address}</p>
        <p className="text-[12px] font-bold leading-snug">
          {to.city} - {to.zip}
        </p>
        <p className="mt-[1mm] text-[12px] font-bold">Ph: {order.phone ?? '—'}</p>
      </div>

      {/* Payment */}
      <div className="flex items-center justify-between border-b border-black py-[2mm]">
        {advanceMissing ? (
          <p className="text-[12px] font-black uppercase">Advance not paid — do not ship</p>
        ) : collect > 0 ? (
          <>
            <span className="text-[10px] font-bold uppercase tracking-wide">COD — collect</span>
            <span className="text-[20px] font-black">{formatPrice(collect)}</span>
          </>
        ) : (
          <span className="text-[13px] font-black uppercase tracking-wide">Prepaid — do not collect cash</span>
        )}
      </div>

      {/* Items */}
      <div className="min-h-0 flex-1 overflow-hidden py-[2mm]">
        <p className="text-[8px] font-bold uppercase tracking-widest">
          Contents · {pieces} piece{pieces === 1 ? '' : 's'}
        </p>
        <table className="mt-[1mm] w-full border-collapse text-[10px] leading-tight">
          <tbody>
            {order.items.slice(0, MAX_LINES).map((item) => (
              <tr key={item.id} className="border-b border-dashed border-black/40 align-top">
                <td className="py-[0.8mm] pr-[2mm] font-bold">{item.productName}</td>
                <td className="py-[0.8mm] pr-[2mm] text-[9px]">
                  {[item.variant && `Size ${item.variant}`, item.color].filter(Boolean).join(', ')}
                </td>
                <td className="py-[0.8mm] text-right font-black">×{item.quantity}</td>
              </tr>
            ))}
            {hiddenLines.length > 0 && (
              <tr className="align-top">
                <td colSpan={2} className="py-[0.8mm] font-bold">
                  + {hiddenLines.length} more item line{hiddenLines.length === 1 ? '' : 's'} (see order)
                </td>
                <td className="py-[0.8mm] text-right font-black">
                  ×{hiddenLines.reduce((sum, i) => sum + i.quantity, 0)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer: sender + QR */}
      <div className="flex items-end justify-between gap-[3mm] border-t-2 border-black pt-[2mm]">
        <div className="min-w-0 text-[8.5px] leading-snug">
          <p className="font-bold uppercase tracking-widest">From</p>
          <p className="font-bold">{SENDER.name}</p>
          <p>{SENDER.address}</p>
          <p>GSTIN: {SENDER.gstin}</p>
          <p className="mt-[1.5mm] font-bold">Order ID</p>
          <p className="break-all font-mono text-[8px]">{order.id}</p>
          <p className="text-[8px]">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
        </div>
        <QRCodeSVG value={buildQrPayload(order)} size={92} level="M" marginSize={0} className="shrink-0" />
      </div>
    </div>
  )
}
