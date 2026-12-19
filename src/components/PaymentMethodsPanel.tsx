import { paymentBrandOptions } from '../lib/paymentBrands'
import { PaymentBrandMark } from './PaymentBrandLogo'

type PaymentMethodsPanelProps = {
  compact?: boolean
}

function CardIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10h18M7 15h3" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
      <path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" />
    </svg>
  )
}

export function PaymentMethodsPanel({ compact = false }: PaymentMethodsPanelProps) {
  return (
    <section
      className={`payment-methods-panel${compact ? ' payment-methods-panel--compact' : ''}`}
      aria-label="Medios de pago y promociones"
      data-scroll-reveal={compact ? undefined : ''}
    >
      <div className="payment-methods-intro">
        <span className="payment-methods-lock" aria-hidden="true">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 1 1 8 0v3" />
          </svg>
        </span>
        <div>
          <span className="payment-methods-eyebrow">CHECKOUT PROTEGIDO</span>
          <h2>{compact ? 'Pago protegido' : 'Pagá con confianza'}</h2>
          <p>Mercado Pago procesa el pago; Lúmina no guarda los datos de tu tarjeta.</p>
        </div>
      </div>

      <div className="payment-methods-options">
        <span className="payment-methods-label">TARJETAS Y MEDIOS DE PAGO</span>
        <div className="payment-methods-badges">
          <span className="payment-method-badge"><CardIcon /> Crédito</span>
          <span className="payment-method-badge"><CardIcon /> Débito</span>
          {paymentBrandOptions.map(({ brand, label }) => (
            <span className={`payment-network payment-network--${brand}`} key={brand} role="img" aria-label={label}>
              <PaymentBrandMark brand={brand} />
              <span className="payment-network-name">{label}</span>
            </span>
          ))}
        </div>
        <small>Los medios y las promociones de bancos disponibles se confirman en el checkout de Mercado Pago.</small>
      </div>

      <aside className="payment-benefits-note">
        <span className="payment-benefits-icon"><SparkleIcon /></span>
        <span>
          <strong>¿Tenés una promo bancaria?</strong>
          <small>Consultá las promos publicadas en cada producto y verificá sus condiciones. Mercado Pago muestra los medios disponibles al pagar.</small>
        </span>
      </aside>
    </section>
  )
}
