import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateShippingCost,
  FREE_SHIPPING_THRESHOLD_ARS,
  STANDARD_SHIPPING_COST_ARS,
} from '../src/lib/shipping.ts'

test('charges standard shipping for a non-empty order below the free-shipping threshold', () => {
  assert.equal(calculateShippingCost(FREE_SHIPPING_THRESHOLD_ARS - 1), STANDARD_SHIPPING_COST_ARS)
})

test('waives shipping at and above the threshold, and for an empty cart', () => {
  assert.equal(calculateShippingCost(0), 0)
  assert.equal(calculateShippingCost(FREE_SHIPPING_THRESHOLD_ARS), 0)
  assert.equal(calculateShippingCost(FREE_SHIPPING_THRESHOLD_ARS + 1), 0)
})

test('rejects invalid subtotals instead of producing an invalid order total', () => {
  assert.throws(() => calculateShippingCost(Number.NaN), RangeError)
  assert.throws(() => calculateShippingCost(-1), RangeError)
})
