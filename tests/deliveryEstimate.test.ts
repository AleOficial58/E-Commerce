import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatDeliveredAt,
  formatEstimatedDelivery,
  isDateRangeOrdered,
  isEstimatedDeliveryToday,
} from '../src/lib/deliveryEstimate.ts'

const now = new Date('2026-10-06T15:00:00.000Z')

test('formats a single date as today or tomorrow in Argentina', () => {
  assert.equal(formatEstimatedDelivery('2026-10-06', '2026-10-06', now), 'Llega hoy')
  assert.equal(formatEstimatedDelivery('2026-10-07', '2026-10-07', now), 'Llega mañana')
})

test('does not render an identical start and end date as a range', () => {
  assert.equal(
    formatEstimatedDelivery('2026-10-12', '2026-10-12', now),
    'Llega el 12 de octubre',
  )
})

test('retains a readable range when the dates are different', () => {
  assert.equal(
    formatEstimatedDelivery('2026-10-07', '2026-10-09', now),
    'Llega entre el 7 de octubre y el 9 de octubre',
  )
})

test('rejects delivery ranges whose start date is after the end date', () => {
  assert.equal(isDateRangeOrdered('2026-12-02', '2026-12-17'), true)
  assert.equal(isDateRangeOrdered('2026-12-17', '2026-12-02'), false)
  assert.equal(isDateRangeOrdered('', '2026-12-17'), false)
})

test('only promises delivery today when the estimate is exactly today', () => {
  const today = '2026-10-06'
  assert.equal(isEstimatedDeliveryToday(today, today, now), true)
  assert.equal(isEstimatedDeliveryToday(today, '2026-10-07', now), false)
  assert.equal(isEstimatedDeliveryToday(null, null, now), false)
})

test('shows the actual delivery date instead of a future estimate after delivery', () => {
  assert.equal(formatDeliveredAt('2026-10-06T14:14:00.000Z', now), 'Entregado hoy')
  assert.equal(formatDeliveredAt('2026-10-05T14:14:00.000Z', now), 'Entregado ayer')
  assert.equal(formatDeliveredAt('2026-10-04T14:14:00.000Z', now), 'Entregado el 4 de octubre')
  assert.equal(formatDeliveredAt(null, now), 'Entrega confirmada')
})
