import assert from 'node:assert/strict'
import test from 'node:test'
import { getPaymentBrand } from '../src/lib/paymentBrands.ts'

test('maps Mercado Pago payment method IDs to the correct card brand marks', () => {
  assert.equal(getPaymentBrand('master'), 'mastercard')
  assert.equal(getPaymentBrand('mastercard'), 'mastercard')
  assert.equal(getPaymentBrand('debmaster'), 'mastercard')
  assert.equal(getPaymentBrand('visa'), 'visa')
  assert.equal(getPaymentBrand('debvisa'), 'visa')
  assert.equal(getPaymentBrand('amex'), 'american-express')
  assert.equal(getPaymentBrand('naranja'), 'naranja-x')
  assert.equal(getPaymentBrand('cabal'), 'cabal')
  assert.equal(getPaymentBrand('maestro'), 'maestro')
  assert.equal(getPaymentBrand('account_money'), 'mercado-pago')
  assert.equal(getPaymentBrand('unsupported-brand'), null)
})
