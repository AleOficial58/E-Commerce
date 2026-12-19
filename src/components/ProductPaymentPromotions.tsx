import type { ProductPaymentPromotion } from '../data/products'
import {
  formatPaymentPromotionDate,
  getActiveProductPaymentPromotions,
  getPaymentCardTypeLabel,
} from '../lib/productPaymentPromotions'

type ProductPaymentPromotionsProps = {
  promotions: readonly ProductPaymentPromotion[] | undefined
  compact?: boolean
}

export function ProductPaymentPromotions({
  promotions,
  compact = false,
}: ProductPaymentPromotionsProps) {
  const activePromotions = getActiveProductPaymentPromotions(promotions)
  if (!activePromotions.length) return null

  const visiblePromotions = compact ? activePromotions.slice(0, 1) : activePromotions

  return (
    <div
      className={`product-payment-promotions${compact ? ' product-payment-promotions--compact' : ''}`}
      role="list"
      aria-label="Promociones bancarias vigentes"
    >
      {visiblePromotions.map((promotion, index) => (
        <article
          className="product-payment-promotion"
          role="listitem"
          key={`${promotion.bank}-${promotion.network}-${promotion.cardType}-${promotion.validUntil}-${index}`}
        >
          <span className="product-payment-promotion-bank">{promotion.bank}</span>
          <span className="product-payment-promotion-copy">
            <strong>{promotion.label}</strong>
            <small>{promotion.network} · Tarjeta de {getPaymentCardTypeLabel(promotion.cardType).toLocaleLowerCase('es-AR')}</small>
            {!compact && <small>Válida hasta el {formatPaymentPromotionDate(promotion.validUntil)}</small>}
          </span>
        </article>
      ))}
      {compact && activePromotions.length > 1 && (
        <span className="product-payment-promotion-more">
          +{activePromotions.length - 1} {activePromotions.length === 2 ? 'beneficio' : 'beneficios'} más
        </span>
      )}
    </div>
  )
}
