import assert from 'node:assert/strict'
import test from 'node:test'
import type { Product } from '../src/data/products.ts'
import { rankPersonalizedProducts } from '../src/lib/productRecommendations.ts'

function product(id: string, category: string, overrides: Partial<Product> = {}): Product {
  return {
    id,
    name: id,
    category,
    description: '',
    price: 1000,
    image: '',
    imageTone: 'mint',
    ...overrides,
  }
}

const products = [
  product('favorite-bag', 'Bolsos'),
  product('cart-bag', 'Bolsos'),
  product('related-bag', 'Bolsos'),
  product('favorite-jewelry', 'Bijou'),
  product('related-jewelry', 'Bijou'),
  product('inactive-bag', 'Bolsos', { active: false }),
  product('sold-out-bag', 'Bolsos', { stock: 0 }),
]

test('recommendations prioritize the categories a customer favors and exclude saved items', () => {
  const recommendations = rankPersonalizedProducts(
    products,
    ['favorite-bag'],
    {},
    { 'related-jewelry': 5 },
  )

  assert.equal(recommendations[0]?.id, 'cart-bag')
  assert.equal(recommendations.some((item) => item.id === 'favorite-bag'), false)
  assert.equal(recommendations.some((item) => item.id === 'inactive-bag'), false)
  assert.equal(recommendations.some((item) => item.id === 'sold-out-bag'), false)
})

test('cart quantities influence category affinity and cart products are not repeated', () => {
  const recommendations = rankPersonalizedProducts(
    products,
    ['favorite-jewelry'],
    { 'cart-bag': 2 },
    {},
  )

  assert.equal(recommendations[0]?.category, 'Bolsos')
  assert.equal(recommendations.some((item) => item.id === 'cart-bag'), false)
  assert.equal(recommendations.some((item) => item.id === 'favorite-jewelry'), false)
})

test('cold-start recommendations use ratings and a stable product-ID tie-breaker', () => {
  const recommendations = rankPersonalizedProducts(
    products,
    [],
    {},
    { 'related-jewelry': 4, 'related-bag': 4 },
  )

  assert.deepEqual(
    recommendations.slice(0, 2).map((item) => item.id),
    ['related-bag', 'related-jewelry'],
  )
})
