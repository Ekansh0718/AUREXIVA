/** Orders above this subtotal ship free; otherwise SHIPPING_FEE applies.
 *  Keep in sync with recompute_order_totals() in the database. */
export const FREE_SHIPPING_THRESHOLD = 800
export const SHIPPING_FEE = 99

/** A temporary ₹1 product used to test live payments end to end. An order
 *  made up only of this product ships free so the charge is exactly ₹1.
 *  Mirrors the same rule in migration 0014. Hidden from
 *  the shop in services/catalog.ts. */
export const PAYMENT_TEST_PRODUCT_SLUG = 'payment-test-item'

export const getShipping = (subtotal: number, productSlugs: string[]): number => {
  if (productSlugs.length === 0) return 0
  if (productSlugs.every((slug) => slug === PAYMENT_TEST_PRODUCT_SLUG)) return 0
  return subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
