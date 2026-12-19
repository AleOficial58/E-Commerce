import { useEffect, useState, type FocusEvent } from 'react'
import { getProductDiscountPercentage, type Product } from '../data/products'

type StorefrontHeroProps = {
  offers: Product[]
  onOpenProduct: (product: Product) => void
}

const currency = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

const fallbackImage = 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=85'

export function StorefrontHero({ offers: products, onOpenProduct }: StorefrontHeroProps) {
  const offers = products
    .filter((product) => getProductDiscountPercentage(product) !== null)
    .slice(0, 5)
  const [slideIndex, setSlideIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [userResumed, setUserResumed] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(motionPreference.matches)
    motionPreference.addEventListener('change', updatePreference)
    return () => motionPreference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (
      paused ||
      ((hovered || focused) && !userResumed) ||
      prefersReducedMotion ||
      offers.length < 2
    ) return
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setSlideIndex((current) => (current + 1) % offers.length)
      }
    }, 6500)
    return () => window.clearInterval(interval)
  }, [focused, hovered, offers.length, paused, prefersReducedMotion, userResumed])

  const activeIndex = offers.length ? slideIndex % offers.length : 0
  const product = offers[activeIndex]
  const discount = product ? getProductDiscountPercentage(product) : null

  if (!product || discount === null || !product.originalPrice) {
    return (
      <section className="hero hero--editorial" id="inicio">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> ACCESORIOS PARA ACOMPAÑAR TU DÍA</span>
          <h1>Detalles para<br />acompañar <span>tu estilo.</span></h1>
          <p>Explorá accesorios y complementos elegidos para sumar carácter a lo cotidiano.</p>
          <a className="button button-dark" href="#productos">Ver colección <span aria-hidden="true">→</span></a>
          <div className="hero-note">
            <span className="benefit-icon" aria-hidden="true">✓</span>
            <span><strong>Pago procesado por Mercado Pago</strong> · no guardamos datos de tarjeta</span>
          </div>
        </div>
        <div className="hero-visual">
          <img src={fallbackImage} alt="Aros dorados y accesorios de la colección Lúmina" fetchPriority="high" decoding="async" />
          <div className="hero-caption"><span>Pequeños detalles, grandes momentos</span></div>
        </div>
      </section>
    )
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    const nextTarget = event.relatedTarget
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setFocused(false)
      setUserResumed(false)
    }
  }

  return (
    <section
      className="hero hero--promo-banner"
      id="inicio"
      role="region"
      aria-label="Ofertas destacadas de Lúmina"
      aria-roledescription="carrusel"
      onMouseEnter={() => { setHovered(true); setUserResumed(false) }}
      onMouseLeave={() => { setHovered(false); setUserResumed(false) }}
      onFocusCapture={() => { setFocused(true); setUserResumed(false) }}
      onBlurCapture={handleBlur}
    >
      <div className="hero-copy hero-promo-copy">
        <span className="eyebrow">
          <span className="eyebrow-dot" />
          PRECIO ESPECIAL · {String(activeIndex + 1).padStart(2, '0')} / {String(offers.length).padStart(2, '0')}
        </span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <div className="hero-promo-prices">
          <span><small>Antes</small><del>{currency.format(product.originalPrice)}</del></span>
          <span><small>Ahora</small><strong>{currency.format(product.price)}</strong></span>
          <b aria-label={`${discount} por ciento de descuento`}>-{discount}%</b>
        </div>
        <button className="button button-dark" type="button" onClick={() => onOpenProduct(product)}>
          Ver oferta <span aria-hidden="true">→</span>
        </button>
        <div className="hero-note">
          <span className="benefit-icon" aria-hidden="true">✓</span>
          <span><strong>Pago procesado por Mercado Pago</strong> · no guardamos datos de tarjeta</span>
        </div>
      </div>
      <div className="hero-visual hero-visual--promo">
        <button
          className="hero-promo-image"
          type="button"
          aria-label={`Ver ${product.name}`}
          onClick={() => onOpenProduct(product)}
        >
          <img key={product.id} src={product.image} alt={product.name} fetchPriority="high" decoding="async" />
        </button>
        <div className="hero-caption">
          {offers.length > 1 && (
            <div className="hero-promo-controls" role="group" aria-label="Controles de promociones">
              <button
                type="button"
                aria-label="Promoción anterior"
                onClick={() => setSlideIndex((current) => (current - 1 + offers.length) % offers.length)}
              >
                ‹
              </button>
              {!prefersReducedMotion && (
                <button
                  type="button"
                  aria-label={paused ? 'Reanudar promociones automáticas' : 'Pausar promociones automáticas'}
                  aria-pressed={paused}
                  onClick={() => {
                    if (paused) {
                      setPaused(false)
                      setUserResumed(true)
                    } else {
                      setPaused(true)
                      setUserResumed(false)
                    }
                  }}
                >
                  {paused ? '▶' : 'Ⅱ'}
                </button>
              )}
              <button
                type="button"
                aria-label="Promoción siguiente"
                onClick={() => setSlideIndex((current) => (current + 1) % offers.length)}
              >
                ›
              </button>
            </div>
          )}
          <span>{product.name}</span>
        </div>
      </div>
    </section>
  )
}
