export const FREE_SHIPPING_THRESHOLD_ARS = 45000
export const STANDARD_SHIPPING_COST_ARS = 3500

export function calculateShippingCost(subtotal: number): number {
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new RangeError('El subtotal debe ser un importe válido no negativo.')
  }

  if (subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_ARS) return 0
  return STANDARD_SHIPPING_COST_ARS
}
