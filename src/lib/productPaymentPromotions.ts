import type { ProductPaymentPromotion } from '../data/products'
import { getArgentinaDateInputValue } from './deliveryEstimate'

export const MAX_PRODUCT_PAYMENT_PROMOTIONS = 3

const cardNetworks = ['Visa', 'Mastercard', 'American Express', 'Otra'] as const
const cardTypes = ['credit', 'debit'] as const
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isValidDateInput(value: string): boolean {
  if (!datePattern.test(value)) return false
  const parsedDate = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
}

export function isValidProductPaymentPromotion(
  value: unknown,
): value is ProductPaymentPromotion {
  if (typeof value !== 'object' || value === null) return false
  const promotion = value as Partial<ProductPaymentPromotion>
  return typeof promotion.bank === 'string' &&
    promotion.bank.trim().length > 0 &&
    promotion.bank.trim().length <= 60 &&
    typeof promotion.network === 'string' &&
    cardNetworks.some((network) => network === promotion.network) &&
    typeof promotion.cardType === 'string' &&
    cardTypes.some((cardType) => cardType === promotion.cardType) &&
    typeof promotion.label === 'string' &&
    promotion.label.trim().length > 0 &&
    promotion.label.trim().length <= 100 &&
    typeof promotion.validFrom === 'string' &&
    isValidDateInput(promotion.validFrom) &&
    typeof promotion.validUntil === 'string' &&
    isValidDateInput(promotion.validUntil) &&
    promotion.validFrom <= promotion.validUntil
}

export function readProductPaymentPromotions(value: unknown): ProductPaymentPromotion[] {
  if (!Array.isArray(value)) return []
  return value
    .filter(isValidProductPaymentPromotion)
    .slice(0, MAX_PRODUCT_PAYMENT_PROMOTIONS)
    .map((promotion) => ({
      ...promotion,
      bank: promotion.bank.trim(),
      label: promotion.label.trim(),
    }))
}

export function getActiveProductPaymentPromotions(
  promotions: readonly ProductPaymentPromotion[] | undefined,
  today = getArgentinaDateInputValue(),
): ProductPaymentPromotion[] {
  return (promotions ?? []).filter((promotion) =>
    isValidProductPaymentPromotion(promotion) &&
    promotion.validFrom <= today &&
    promotion.validUntil >= today,
  )
}

export function formatPaymentPromotionDate(value: string): string {
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

export function getPaymentCardTypeLabel(cardType: ProductPaymentPromotion['cardType']): string {
  return cardType === 'credit' ? 'Crédito' : 'Débito'
}
