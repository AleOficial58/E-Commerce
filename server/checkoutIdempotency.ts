import { createHash } from 'node:crypto'

export type CheckoutFingerprintItem = {
  productId: string
  expectedPrice: number
  quantity: number
}

export type CheckoutAttemptState = {
  userId: unknown
  checkoutRequestFingerprint: unknown
  paymentMode: unknown
  paymentStatus: unknown
  status: unknown
  inventoryHeld: unknown
  expiresAt: Date | null
}

export function createCheckoutOrderId(userId: string, idempotencyKey: string): string {
  return createHash('sha256')
    .update(`lumina-checkout-v1:${userId}:${idempotencyKey}`)
    .digest('hex')
}

export function getCheckoutRequestFingerprint(
  items: readonly CheckoutFingerprintItem[],
  shipping: Record<string, string>,
): string {
  const canonicalItems = [...items]
    .sort((left, right) => left.productId.localeCompare(right.productId))
    .map(({ productId, expectedPrice, quantity }) => ({ productId, expectedPrice, quantity }))
  const canonicalShipping = Object.fromEntries(
    Object.entries(shipping).sort(([left], [right]) => left.localeCompare(right)),
  )

  return createHash('sha256')
    .update(JSON.stringify({ items: canonicalItems, shipping: canonicalShipping }))
    .digest('hex')
}

export function isReusableCheckoutAttempt(
  attempt: CheckoutAttemptState,
  userId: string,
  requestFingerprint: string,
  paymentMode: 'sandbox' | 'production',
  now: Date,
): boolean {
  return attempt.userId === userId &&
    attempt.checkoutRequestFingerprint === requestFingerprint &&
    attempt.paymentMode === paymentMode &&
    attempt.paymentStatus === 'pending' &&
    attempt.status === 'pending_payment' &&
    attempt.inventoryHeld === true &&
    attempt.expiresAt instanceof Date &&
    Number.isFinite(attempt.expiresAt.getTime()) &&
    attempt.expiresAt.getTime() > now.getTime()
}
