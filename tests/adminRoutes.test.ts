import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getAdminOrderIdFromPath,
  getAdminOrderRoute,
  isAdminRoute,
} from '../src/lib/adminRoutes.ts'

test('builds a dedicated, encoded route for each admin order', () => {
  assert.equal(getAdminOrderRoute('order 123'), '/admin/orders/order%20123')
  assert.equal(getAdminOrderIdFromPath('/admin/orders/order%20123'), 'order 123')
})

test('recognizes the admin dashboard and order detail routes', () => {
  assert.equal(isAdminRoute('/admin'), true)
  assert.equal(isAdminRoute('/admin/'), true)
  assert.equal(isAdminRoute('/admin/orders/order-123'), true)
  assert.equal(isAdminRoute('/producto/order-123'), false)
  assert.equal(getAdminOrderIdFromPath('/admin/orders/'), null)
})

test('rejects malformed encoded order IDs', () => {
  assert.equal(getAdminOrderIdFromPath('/admin/orders/%E0%A4%A'), null)
})
