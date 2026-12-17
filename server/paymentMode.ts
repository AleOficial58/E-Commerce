export type PaymentMode = 'sandbox' | 'production'

export type PaymentModeInfo = {
  live_mode?: boolean
  payer?: { email?: string | null } | null
}

export function isLocalMercadoPagoReturnUrl(url: URL): boolean {
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '::1' ||
    hostname === '0.0.0.0'
  ) return true

  const octets = hostname.split('.')
  return octets.length === 4 &&
    octets.every((octet) => /^\d{1,3}$/.test(octet) && Number(octet) <= 255) &&
    Number(octets[0]) === 127
}

export type MercadoPagoPaymentDisposition =
  | 'approved'
  | 'pending'
  | 'failed'
  | 'reversed'
  | 'unknown'

export function classifyMercadoPagoPaymentStatus(
  status: string,
): MercadoPagoPaymentDisposition {
  if (status === 'approved') return 'approved'
  if (['pending', 'in_process', 'authorized', 'in_mediation'].includes(status)) {
    return 'pending'
  }
  if (['rejected', 'cancelled'].includes(status)) return 'failed'
  if (['refunded', 'charged_back'].includes(status)) return 'reversed'
  return 'unknown'
}

// Checkout Pro ejecuta las compras de prueba (cuenta vendedora y compradora de prueba)
// en su entorno "productivo", así que informa `live_mode: true` aunque el dinero sea ficticio.
// Una cuenta de prueba solo puede operar con otras cuentas de prueba (email
// test_user_XXXX@testuser.com): un pago cuyo comprador es un usuario de prueba nunca mueve dinero real.
const TEST_BUYER_EMAIL = /^test_user_[^@\s]+@testuser\.com$/i

export function isTestAccountPayment(payment: PaymentModeInfo): boolean {
  const email = payment.payer?.email
  return typeof email === 'string' && TEST_BUYER_EMAIL.test(email.trim())
}

export function paymentMatchesMode(mode: PaymentMode, payment: PaymentModeInfo): boolean {
  if (mode === 'production') return payment.live_mode === true
  if (payment.live_mode === false) return true
  return payment.live_mode === true && isTestAccountPayment(payment)
}
