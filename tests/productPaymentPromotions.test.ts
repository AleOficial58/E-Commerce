import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getActiveProductPaymentPromotions,
  isValidProductPaymentPromotion,
  readProductPaymentPromotions,
} from '../src/lib/productPaymentPromotions.ts'

const activePromotion = {
  bank: 'Banco Galicia',
  network: 'Visa',
  cardType: 'credit',
  label: '3 cuotas sin interés',
  validFrom: '2026-12-01',
  validUntil: '2026-12-31',
} as const

test('only promotions within their inclusive validity dates are visible', () => {
  const promotion = [activePromotion]
  assert.equal(getActiveProductPaymentPromotions(promotion, '2026-12-01').length, 1)
  assert.equal(getActiveProductPaymentPromotions(promotion, '2026-12-31').length, 1)
  assert.equal(getActiveProductPaymentPromotions(promotion, '2026-11-30').length, 0)
  assert.equal(getActiveProductPaymentPromotions(promotion, '2027-01-01').length, 0)

  const promotions = [
    activePromotion,
    { ...activePromotion, bank: 'Santander', validUntil: '2026-12-18' },
    { ...activePromotion, bank: 'BBVA', validFrom: '2026-12-20' },
  ]

  assert.deepEqual(
    getActiveProductPaymentPromotions(promotions, '2026-12-19').map((item) => item.bank),
    ['Banco Galicia'],
  )
})

test('promotion validation requires a real bank, card network, benefit, and ordered dates', () => {
  assert.equal(isValidProductPaymentPromotion(activePromotion), true)
  assert.equal(isValidProductPaymentPromotion({ ...activePromotion, validFrom: '2026-02-30' }), false)
  assert.equal(isValidProductPaymentPromotion({ ...activePromotion, validUntil: '2026-11-30' }), false)
  assert.equal(isValidProductPaymentPromotion({ ...activePromotion, label: ' ' }), false)
})

test('reading Firestore promotion data drops invalid records and caps the displayed list', () => {
  const promotions = readProductPaymentPromotions([
    activePromotion,
    { ...activePromotion, bank: ' Santander ' },
    { ...activePromotion, bank: 'Banco Nación' },
    { ...activePromotion, bank: 'BBVA' },
    { ...activePromotion, bank: 'Banco inválido', validUntil: 'no-date' },
  ])

  assert.equal(promotions.length, 3)
  assert.equal(promotions[1]?.bank, 'Santander')
  assert.equal(promotions.some((item) => item.bank === 'BBVA'), false)
  assert.equal(promotions.some((item) => item.bank === 'Banco inválido'), false)
})
