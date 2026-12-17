import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getShipmentStageOptions,
  hasBeenDispatched,
  isShipmentStageForType,
  normalizeShipmentStageForType,
} from '../src/lib/shipment.js'

test('local shipments only offer local delivery stages', () => {
  const stages = getShipmentStageOptions('local').map((option) => option.value)

  assert.deepEqual(stages, ['preparing', 'local_transit', 'out_for_delivery', 'delivered'])
  assert.equal(isShipmentStageForType('customs', 'local'), false)
  assert.equal(isShipmentStageForType('local_transit', 'local'), true)
})

test('switching shipment type maps an unavailable stage to the next valid equivalent', () => {
  assert.equal(normalizeShipmentStageForType('customs', 'local'), 'local_transit')
  assert.equal(normalizeShipmentStageForType('local_transit', 'international'), 'local_transit')
  assert.equal(normalizeShipmentStageForType('delivered', 'local'), 'delivered')
})

test('keeps a dispatched order non-cancellable after its current stage is rolled back', () => {
  assert.equal(hasBeenDispatched([{ status: 'preparing' }, { status: 'shipped' }]), true)
  assert.equal(hasBeenDispatched([{ status: 'preparing' }, { status: 'local_transit' }]), true)
  assert.equal(hasBeenDispatched([{ status: 'new' }, { status: 'preparing' }]), false)
})
