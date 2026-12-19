import assert from 'node:assert/strict'
import test from 'node:test'
import {
  isAdminOrderClaimActive,
  isAdminOrderClaimedByAnother,
  isAdminOrderClaimOwned,
} from '../server/adminOrderClaims.ts'

const now = new Date('2026-12-18T12:00:00.000Z')
const activeClaim = {
  ownerUid: 'admin-1',
  expiresAt: new Date(now.getTime() + 60_000),
}

test('active order claims are hidden from other admins but visible to their owner', () => {
  assert.equal(isAdminOrderClaimActive(activeClaim, now), true)
  assert.equal(isAdminOrderClaimedByAnother(activeClaim, 'admin-2', now), true)
  assert.equal(isAdminOrderClaimedByAnother(activeClaim, 'admin-1', now), false)
  assert.equal(isAdminOrderClaimOwned(activeClaim, 'admin-1', now), true)
})

test('expired or invalid claims do not block another admin', () => {
  const expiredClaim = {
    ...activeClaim,
    expiresAt: new Date(now.getTime()),
  }
  const invalidClaim = { ownerUid: 'admin-1', expiresAt: null }

  assert.equal(isAdminOrderClaimActive(expiredClaim, now), false)
  assert.equal(isAdminOrderClaimedByAnother(expiredClaim, 'admin-2', now), false)
  assert.equal(isAdminOrderClaimActive(invalidClaim, now), false)
  assert.equal(isAdminOrderClaimOwned(invalidClaim, 'admin-1', now), false)
})
