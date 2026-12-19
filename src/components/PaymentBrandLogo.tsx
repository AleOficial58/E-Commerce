import type { PaymentBrand } from '../lib/paymentBrands'

export function PaymentBrandMark({ brand }: { brand: PaymentBrand }) {
  if (brand === 'mastercard' || brand === 'maestro') {
    const firstColor = brand === 'mastercard' ? '#eb001b' : '#009ddd'
    const secondColor = brand === 'mastercard' ? '#f79e1b' : '#eb001b'
    return (
      <span className={`payment-brand-mark payment-brand-mark--${brand}`} aria-hidden="true">
        <svg viewBox="0 0 36 24" focusable="false">
          <circle cx="13" cy="12" r="10" fill={firstColor} />
          <circle cx="23" cy="12" r="10" fill={secondColor} fillOpacity=".88" />
        </svg>
      </span>
    )
  }

  const marks: Record<Exclude<PaymentBrand, 'mastercard' | 'maestro'>, string> = {
    visa: 'VISA',
    'american-express': 'AMEX',
    'naranja-x': 'NX',
    cabal: 'CABAL',
    'mercado-pago': 'MP',
  }

  return (
    <span className={`payment-brand-mark payment-brand-mark--${brand}`} aria-hidden="true">
      {marks[brand]}
    </span>
  )
}
