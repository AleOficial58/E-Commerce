import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createCheckoutOrderId,
  getCheckoutRequestFingerprint,
  isReusableCheckoutAttempt,
} from '../server/checkoutIdempotency.ts'

const checkoutItems = [
  { productId: 'ring', expectedPrice: 1200, quantity: 1 },
  { productId: 'bracelet', expectedPrice: 2400, quantity: 2 },
]

const shipping = {
  name: 'Cliente de prueba',
  phone: '1112345678',
  address: 'Calle 123',
  apartment: '',
  city: 'CABA',
  province: 'Buenos Aires',
  postalCode: '1000',
}

test('checkout attempts map to a stable order per user and idempotency key', () => {
  const orderId = createCheckoutOrderId('user-1', 'request-1')

  assert.equal(orderId, createCheckoutOrderId('user-1', 'request-1'))
  assert.match(orderId, /^[a-f0-9]{64}$/)
  assert.notEqual(orderId, createCheckoutOrderId('user-2', 'request-1'))
  assert.notEqual(orderId, createCheckoutOrderId('user-1', 'request-2'))
})

test('checkout request fingerprints ignore item order but include shipping and quantities', () => {
  const fingerprint = getCheckoutRequestFingerprint(checkoutItems, shipping)

  assert.equal(
    fingerprint,
    getCheckoutRequestFingerprint([...checkoutItems].reverse(), shipping),
  )
  assert.notEqual(
    fingerprint,
    getCheckoutRequestFingerprint(
      [{ ...checkoutItems[0]!, quantity: 2 }, checkoutItems[1]!],
      shipping,
    ),
  )
  assert.notEqual(
    fingerprint,
    getCheckoutRequestFingerprint(checkoutItems, { ...shipping, city: 'La Plata' }),
  )
})

test('only the same unexpired pending reservation can be reused', () => {
  const now = new Date('2026-12-18T12:00:00.000Z')
  const pendingAttempt = {
    userId: 'user-1',
    checkoutRequestFingerprint: 'fingerprint-1',
    paymentMode: 'sandbox',
    paymentStatus: 'pending',
    status: 'pending_payment',
    inventoryHeld: true,
    expiresAt: new Date(now.getTime() + 60_000),
  }

  assert.equal(
    isReusableCheckoutAttempt(pendingAttempt, 'user-1', 'fingerprint-1', 'sandbox', now),
    true,
  )
  assert.equal(
    isReusableCheckoutAttempt(pendingAttempt, 'user-2', 'fingerprint-1', 'sandbox', now),
    false,
  )
  assert.equal(
    isReusableCheckoutAttempt(pendingAttempt, 'user-1', 'fingerprint-1', 'production', now),
    false,
  )
  assert.equal(
    isReusableCheckoutAttempt(
      { ...pendingAttempt, expiresAt: new Date(now.getTime() - 1) },
      'user-1',
      'fingerprint-1',
      'sandbox',
      now,
    ),
    false,
  )
  assert.equal(
    isReusableCheckoutAttempt({ ...pendingAttempt, inventoryHeld: false }, 'user-1', 'fingerprint-1', 'sandbox', now),
    false,
  )
})
