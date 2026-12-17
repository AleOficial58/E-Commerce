import assert from 'node:assert/strict'
import test from 'node:test'
import {
  classifyMercadoPagoPaymentStatus,
  isLocalMercadoPagoReturnUrl,
  isTestAccountPayment,
  paymentMatchesMode,
} from '../server/paymentMode.ts'

const testBuyer = { email: 'test_user_1234567890@testuser.com' }
const realBuyer = { email: 'persona@gmail.com' }

test('sandbox acepta pagos de prueba clásicos (live_mode false)', () => {
  assert.equal(paymentMatchesMode('sandbox', { live_mode: false }), true)
})

test('sandbox acepta live_mode true solo si el comprador es un usuario de prueba', () => {
  assert.equal(paymentMatchesMode('sandbox', { live_mode: true, payer: testBuyer }), true)
  assert.equal(paymentMatchesMode('sandbox', { live_mode: true, payer: realBuyer }), false)
  assert.equal(paymentMatchesMode('sandbox', { live_mode: true }), false)
  assert.equal(paymentMatchesMode('sandbox', { live_mode: true, payer: { email: null } }), false)
})

test('sandbox rechaza pagos sin live_mode informado', () => {
  assert.equal(paymentMatchesMode('sandbox', {}), false)
})

test('production solo acepta pagos live_mode true', () => {
  assert.equal(paymentMatchesMode('production', { live_mode: true, payer: realBuyer }), true)
  assert.equal(paymentMatchesMode('production', { live_mode: false }), false)
})

test('no se confunde un dominio parecido con un usuario de prueba', () => {
  assert.equal(isTestAccountPayment({ payer: { email: 'test_user_1@testuser.com.evil.io' } }), false)
  assert.equal(isTestAccountPayment({ payer: { email: 'x@testuser.com' } }), false)
  assert.equal(isTestAccountPayment({ payer: testBuyer }), true)
})

test('rechaza hosts locales en las URLs de retorno de Mercado Pago, no dominios públicos', () => {
  for (const url of [
    'http://localhost:5173',
    'https://store.localhost',
    'http://127.0.0.1:5173',
    'http://127.20.30.40',
    'http://0.0.0.0:5173',
    'http://[::1]:5173',
  ]) {
    assert.equal(isLocalMercadoPagoReturnUrl(new URL(url)), true, url)
  }

  for (const url of [
    'https://lumina-example.ngrok-free.app',
    'https://localhost.example.com',
    'https://lumina.onrender.com',
  ]) {
    assert.equal(isLocalMercadoPagoReturnUrl(new URL(url)), false, url)
  }
})

test('clasifica estados no terminales sin confundirlos con pagos rechazados', () => {
  for (const status of ['pending', 'in_process', 'authorized', 'in_mediation']) {
    assert.equal(classifyMercadoPagoPaymentStatus(status), 'pending')
  }
  assert.equal(classifyMercadoPagoPaymentStatus('rejected'), 'failed')
  assert.equal(classifyMercadoPagoPaymentStatus('cancelled'), 'failed')
  assert.equal(classifyMercadoPagoPaymentStatus('refunded'), 'reversed')
  assert.equal(classifyMercadoPagoPaymentStatus('charged_back'), 'reversed')
  assert.equal(classifyMercadoPagoPaymentStatus('approved'), 'approved')
  assert.equal(classifyMercadoPagoPaymentStatus('new_status'), 'unknown')
})
