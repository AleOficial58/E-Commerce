export type ShipmentType = 'local' | 'international'
export type ShipmentStage =
  | 'preparing'
  | 'international_transit'
  | 'customs'
  | 'in_argentina'
  | 'local_transit'
  | 'out_for_delivery'
  | 'delivered'

export const shipmentStages = [
  'preparing',
  'international_transit',
  'customs',
  'in_argentina',
  'local_transit',
  'out_for_delivery',
  'delivered',
] as const satisfies readonly ShipmentStage[]

const dispatchedStates = new Set([
  'shipped',
  'delivered',
  'international_transit',
  'customs',
  'in_argentina',
  'local_transit',
  'out_for_delivery',
])

const shipmentStageOptions: Record<ShipmentType, { value: ShipmentStage; label: string }[]> = {
  local: [
    { value: 'preparing', label: 'En preparación' },
    { value: 'local_transit', label: 'En camino al domicilio' },
    { value: 'out_for_delivery', label: 'En reparto' },
    { value: 'delivered', label: 'Entregada' },
  ],
  international: [
    { value: 'preparing', label: 'En preparación' },
    { value: 'international_transit', label: 'En camino desde el exterior' },
    { value: 'customs', label: 'En aduana' },
    { value: 'in_argentina', label: 'En Argentina' },
    { value: 'local_transit', label: 'En camino al domicilio' },
    { value: 'out_for_delivery', label: 'En reparto' },
    { value: 'delivered', label: 'Entregada' },
  ],
}

export function isShipmentType(value: unknown): value is ShipmentType {
  return value === 'local' || value === 'international'
}

export function getShipmentStageOptions(type: ShipmentType) {
  return shipmentStageOptions[type]
}

export function isShipmentStageForType(
  value: unknown,
  type: ShipmentType,
): value is ShipmentStage {
  return shipmentStageOptions[type].some((option) => option.value === value)
}

export function normalizeShipmentStageForType(
  stage: ShipmentStage,
  type: ShipmentType,
): ShipmentStage {
  if (isShipmentStageForType(stage, type)) return stage
  if (stage === 'delivered' || stage === 'preparing') return stage
  return type === 'international' ? 'international_transit' : 'local_transit'
}

export function hasBeenDispatched(statusHistory: unknown): boolean {
  return Array.isArray(statusHistory) && statusHistory.some(
    (event: unknown) =>
      typeof event === 'object' &&
      event !== null &&
      'status' in event &&
      typeof event.status === 'string' &&
      dispatchedStates.has(event.status),
  )
}
