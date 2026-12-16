import assert from 'node:assert/strict'
import test from 'node:test'
import { getProductDiscountPercentage } from '../src/data/products.ts'

test('calculates a rounded discount percentage for a valid offer', () => {
  assert.equal(getProductDiscountPercentage({ price: 800, originalPrice: 1000 }), 20)
  assert.equal(getProductDiscountPercentage({ price: 550, originalPrice: 650 }), 15)
})

test('does not report a discount without a higher original price', () => {
  assert.equal(getProductDiscountPercentage({ price: 800 }), null)
  assert.equal(getProductDiscountPercentage({ price: 800, originalPrice: 800 }), null)
  assert.equal(getProductDiscountPercentage({ price: 900, originalPrice: 800 }), null)
})
