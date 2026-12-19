export type PaymentBrand =
  | 'visa'
  | 'mastercard'
  | 'american-express'
  | 'naranja-x'
  | 'cabal'
  | 'maestro'
  | 'mercado-pago'

export const paymentBrandOptions: { brand: PaymentBrand; label: string }[] = [
  { brand: 'visa', label: 'Visa' },
  { brand: 'mastercard', label: 'Mastercard' },
  { brand: 'american-express', label: 'American Express' },
  { brand: 'naranja-x', label: 'Naranja X' },
  { brand: 'cabal', label: 'Cabal' },
  { brand: 'maestro', label: 'Maestro' },
  { brand: 'mercado-pago', label: 'Mercado Pago' },
]

export function getPaymentBrand(paymentMethodId: string | null | undefined): PaymentBrand | null {
  switch (paymentMethodId?.toLocaleLowerCase('es-AR')) {
    case 'master':
    case 'mastercard':
    case 'debmaster':
      return 'mastercard'
    case 'visa':
    case 'debvisa':
      return 'visa'
    case 'amex':
      return 'american-express'
    case 'naranja':
      return 'naranja-x'
    case 'cabal':
      return 'cabal'
    case 'maestro':
      return 'maestro'
    case 'account_money':
      return 'mercado-pago'
    default:
      return null
  }
}
