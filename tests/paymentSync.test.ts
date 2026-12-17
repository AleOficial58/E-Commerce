import assert from 'node:assert/strict'
import test from 'node:test'
import type { CustomerOrderStatus } from '../src/lib/commerceApi.ts'
import { pollCustomerOrder } from '../src/lib/commerceApi.ts'

const pendingOrder: CustomerOrderStatus = {
  id: 'order-1',
  paymentStatus: 'pending',
  status: 'pending_payment',
  canCancel: true,
  subtotal: 100,
  shippingCost: 0,
  total: 100,
  createdAt: null,
  statusHistory: [],
  paymentMethodId: null,
  paymentTypeId: null,
  paymentCardLastFourDigits: null,
  shipmentType: null,
  estimatedDeliveryStart: null,
  estimatedDeliveryEnd: null,
  shipmentStage: null,
  shipmentStageDetail: null,
  trackingCarrier: null,
  trackingCode: null,
  trackingUrl: null,
  shipping: {
    name: 'Cliente',
    phone: '123456789',
    address: 'Calle 1',
    apartment: '',
    city: 'Buenos Aires',
    province: 'Buenos Aires',
    postalCode: '1000',
  },
  items: [{
    id: 'producto',
    name: 'Producto',
    image: '',
    price: 100,
    quantity: 1,
    lineTotal: 100,
  }],
}

test('retries payment sync when the payment is not indexed yet', async (context) => {
  const originalFetch = globalThis.fetch
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const scheduledCallbacks: Array<() => void> = []
  const scheduledDelays: number[] = []
  let paymentSyncCalls = 0

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      setTimeout(callback: () => void, delay: number) {
        scheduledCallbacks.push(callback)
        scheduledDelays.push(delay)
        return scheduledCallbacks.length
      },
      clearTimeout() {},
    },
  })
  globalThis.fetch = async (input: RequestInfo | URL) => {
    if (String(input).includes('/payment-sync')) {
      paymentSyncCalls += 1
      return new Response(JSON.stringify({ paymentFound: paymentSyncCalls > 2 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    return new Response(JSON.stringify({ order: pendingOrder }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  context.after(() => {
    globalThis.fetch = originalFetch
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
    else Reflect.deleteProperty(globalThis, 'window')
  })

  const stop = pollCustomerOrder(
    { getIdToken: async () => 'test-token' },
    'order-1',
    () => {},
    (error) => assert.fail(error.message),
  )

  const waitForNextPoll = async () => {
    for (let attempt = 0; attempt < 10 && scheduledCallbacks.length === 0; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
    assert.ok(scheduledCallbacks.length > 0, 'expected a scheduled order poll')
  }

  try {
    await waitForNextPoll()
    assert.equal(paymentSyncCalls, 1)
    assert.equal(scheduledDelays[0], 5_000)

    scheduledCallbacks.shift()?.()
    await waitForNextPoll()
    assert.equal(paymentSyncCalls, 2)
    assert.equal(scheduledDelays[1], 15_000)

    scheduledCallbacks.shift()?.()
    await waitForNextPoll()
    assert.equal(paymentSyncCalls, 3)

    scheduledCallbacks.shift()?.()
    await waitForNextPoll()
    assert.equal(paymentSyncCalls, 3)
  } finally {
    stop()
  }
})
