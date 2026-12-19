import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getProductDiscountPercentage,
  isValidProductDocumentId,
  normalizeProductImages,
} from '../src/data/products.ts'

test('calculates a rounded discount percentage for a valid offer', () => {
  assert.equal(getProductDiscountPercentage({ price: 800, originalPrice: 1000 }), 20)
  assert.equal(getProductDiscountPercentage({ price: 550, originalPrice: 650 }), 15)
})

test('does not report a discount without a higher original price', () => {
  assert.equal(getProductDiscountPercentage({ price: 800 }), null)
  assert.equal(getProductDiscountPercentage({ price: 800, originalPrice: 800 }), null)
  assert.equal(getProductDiscountPercentage({ price: 900, originalPrice: 800 }), null)
})

test('accepts existing Firestore product IDs containing display-name characters', () => {
  assert.equal(isValidProductDocumentId('Aros Luna Dorados'), true)
  assert.equal(isValidProductDocumentId('Collar Sol & Mar'), true)
  assert.equal(isValidProductDocumentId('Anillo de plata'), true)
  assert.equal(isValidProductDocumentId('Pulsera corazón'), true)
})

test('rejects product IDs that cannot safely identify a Firestore document', () => {
  for (const id of ['', '.', '..', '__name__', 'a/b', 'a\\b', 'a\nb', 'x'.repeat(81)]) {
    assert.equal(isValidProductDocumentId(id), false, `Expected ${JSON.stringify(id)} to be rejected`)
  }
})

test('normalizes product galleries to unique secure image URLs with a cover and an eight-image cap', () => {
  const cover = 'https://images.example/cover.jpg'
  const side = 'https://images.example/side.jpg'
  const images = normalizeProductImages(cover, [
    cover,
    side,
    'http://images.example/insecure.jpg',
    'x'.repeat(2049),
    42,
    ...Array.from({ length: 10 }, (_, index) => `https://images.example/${index}.jpg`),
  ])

  assert.equal(images[0], cover)
  assert.equal(images.includes(side), true)
  assert.equal(images.length, 8)
  assert.equal(images.includes('http://images.example/insecure.jpg'), false)
  assert.equal(new Set(images).size, images.length)
})
