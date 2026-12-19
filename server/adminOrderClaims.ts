export const ADMIN_ORDER_CLAIM_TTL_MS = 90_000

export type AdminOrderClaim = {
  ownerUid: unknown
  expiresAt: Date | null
}

export function isAdminOrderClaimActive(claim: AdminOrderClaim, now: Date): boolean {
  return typeof claim.ownerUid === 'string' &&
    claim.ownerUid.length > 0 &&
    claim.expiresAt instanceof Date &&
    Number.isFinite(claim.expiresAt.getTime()) &&
    claim.expiresAt.getTime() > now.getTime()
}

export function isAdminOrderClaimedByAnother(
  claim: AdminOrderClaim,
  currentUid: string,
  now: Date,
): boolean {
  return isAdminOrderClaimActive(claim, now) && claim.ownerUid !== currentUid
}

export function isAdminOrderClaimOwned(
  claim: AdminOrderClaim,
  currentUid: string,
  now: Date,
): boolean {
  return isAdminOrderClaimActive(claim, now) && claim.ownerUid === currentUid
}
