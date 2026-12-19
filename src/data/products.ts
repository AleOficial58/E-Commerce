export type ProductAttribute = {
  label: string
  value: string
}

export type ProductPaymentPromotion = {
  bank: string
  network: 'Visa' | 'Mastercard' | 'American Express' | 'Otra'
  cardType: 'credit' | 'debit'
  label: string
  validFrom: string
  validUntil: string
}

export const MAX_ORDER_QUANTITY = 20

export function isValidProductDocumentId(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > 80 ||
    value === '.' ||
    value === '..' ||
    /^__.*__$/.test(value)
  ) {
    return false
  }

  for (let index = 0; index < value.length; index += 1) {
    const characterCode = value.charCodeAt(index)
    if (
      characterCode === 47 ||
      characterCode === 92 ||
      characterCode <= 31 ||
      characterCode === 127
    ) {
      return false
    }
  }

  return true
}

export type Product = {
  id: string
  name: string
  category: string
  description: string
  price: number
  originalPrice?: number
  rating?: string
  badge?: string
  image: string
  images?: string[]
  imageTone: 'peach' | 'lavender' | 'butter' | 'mint'
  characteristics?: ProductAttribute[]
  specifications?: ProductAttribute[]
  paymentPromotions?: ProductPaymentPromotion[]
  stock?: number
  active?: boolean
}

export function getProductDiscountPercentage(
  product: Pick<Product, 'price' | 'originalPrice'>,
): number | null {
  if (!product.originalPrice || product.originalPrice <= product.price) return null
  return Math.round((1 - product.price / product.originalPrice) * 100)
}

export function normalizeProductImages(image: string, additionalImages: unknown): string[] {
  const validAdditionalImages = Array.isArray(additionalImages)
    ? additionalImages.filter((url): url is string =>
      typeof url === 'string' && url.startsWith('https://') && url.length <= 2048,
    )
    : []
  return Array.from(new Set([image, ...validAdditionalImages])).slice(0, 8)
}

const featuredProducts: Product[] = [
  {
    id: 'aros-luna',
    name: 'Aros Luna Dorados',
    category: 'Bijou',
    description: 'Aros dorados para sumar un brillo sutil.',
    price: 12900,
    rating: '4.9',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'collar-sol',
    name: 'Collar Sol & Mar',
    category: 'Bijou',
    description: 'Un collar delicado con un toque de verano.',
    price: 18400,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'bolso-mora',
    name: 'Mini bolso Mora',
    category: 'Bolsos',
    description: 'El compañero ideal para llevar lo esencial.',
    price: 32900,
    originalPrice: 38900,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'hebillas-flor',
    name: 'Set Hebillas Flor',
    category: 'Cabello',
    description: 'Un dúo de hebillas para peinados con onda.',
    price: 8900,
    rating: '4.7',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1590548784585-643d2b9f2925?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'pulsera-ola',
    name: 'Pulsera Ola Dorada',
    category: 'Bijou',
    description: 'Una forma orgánica para todos los días.',
    price: 14900,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'lentes-lila',
    name: 'Lentes Sol Lila',
    category: 'Accesorios',
    description: 'Tu excusa favorita para mirar el lado lindo.',
    price: 21900,
    rating: '4.6',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'scrunchies',
    name: 'Set Scrunchies Pastel',
    category: 'Cabello',
    description: 'Texturas suaves y colores que combinan con todo.',
    price: 7900,
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'billetera-cielo',
    name: 'Billetera Cielo',
    category: 'Accesorios',
    description: 'Compacta, práctica y lista para acompañarte.',
    price: 16900,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
]

const extendedProducts: Product[] = [
  {
    id: 'collar-aurora',
    name: 'Collar Aurora en capas',
    category: 'Bijou',
    description: 'Dos cadenas delicadas para sumar luz y movimiento a tu look.',
    price: 22900,
    originalPrice: 27900,
    rating: '4.9',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'aros-perla',
    name: 'Aros Perla Mini',
    category: 'Bijou',
    description: 'Un clásico liviano con perlas pequeñas y brillo suave.',
    price: 9900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'anillo-duna',
    name: 'Anillo Duna ajustable',
    category: 'Bijou',
    description: 'Diseño orgánico regulable para usar solo o combinado.',
    price: 11900,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'set-anillos',
    name: 'Set Anillos Constelación',
    category: 'Bijou',
    description: 'Tres anillos finos para crear combinaciones a tu manera.',
    price: 16900,
    originalPrice: 19900,
    rating: '4.9',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'pulsera-eslabones',
    name: 'Pulsera Eslabón Mini',
    category: 'Bijou',
    description: 'Eslabones delicados con cierre regulable para todos los días.',
    price: 13500,
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'collar-inicial',
    name: 'Collar Inicial',
    category: 'Bijou',
    description: 'Un dije sutil para llevar cerca eso que te identifica.',
    price: 19900,
    rating: '4.6',
    badge: 'Personalizable',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'bandolera-lola',
    name: 'Bandolera Lola',
    category: 'Bolsos',
    description: 'Compacta, cómoda y con espacio para tus esenciales.',
    price: 38900,
    originalPrice: 44900,
    rating: '4.9',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'tote-nube',
    name: 'Tote Nube',
    category: 'Bolsos',
    description: 'Un bolso amplio y liviano para acompañarte todo el día.',
    price: 35900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'cartera-media-luna',
    name: 'Cartera Media Luna',
    category: 'Bolsos',
    description: 'Silueta curva, correa regulable y un toque de color.',
    price: 42900,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'monedero-cereza',
    name: 'Monedero Cereza',
    category: 'Bolsos',
    description: 'El tamaño justo para guardar monedas y tarjetas.',
    price: 14900,
    rating: '4.6',
    image: 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'broche-mariposa',
    name: 'Broche Mariposa',
    category: 'Cabello',
    description: 'Un broche con forma delicada para levantar cualquier peinado.',
    price: 7900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'vincha-satin',
    name: 'Vincha Satén Rosa',
    category: 'Cabello',
    description: 'Suave, cómoda y lista para sumar un detalle de color.',
    price: 8500,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1590548784585-643d2b9f2925?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'set-clips',
    name: 'Set Clips Estrella',
    category: 'Cabello',
    description: 'Cuatro clips livianos para combinar y crear tu estilo.',
    price: 6900,
    rating: '4.9',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'scrunchie-terciopelo',
    name: 'Scrunchie Terciopelo',
    category: 'Cabello',
    description: 'Textura suave, buen agarre y un acabado especial.',
    price: 5900,
    rating: '4.6',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'lentes-carey',
    name: 'Lentes Carey Sol',
    category: 'Accesorios',
    description: 'Marco estilo carey para completar tus días de sol.',
    price: 24900,
    originalPrice: 29900,
    rating: '4.8',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'billetera-mini',
    name: 'Billetera Mini Aura',
    category: 'Accesorios',
    description: 'Tarjetero compacto con cierre y lugar para lo esencial.',
    price: 18900,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'llavero-corazon',
    name: 'Llavero Corazón',
    category: 'Accesorios',
    description: 'Un pequeño detalle para encontrar tus llaves con estilo.',
    price: 6900,
    rating: '4.9',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'pañuelo-jardin',
    name: 'Pañuelo Jardín',
    category: 'Accesorios',
    description: 'Estampado floral para usar en el pelo, el cuello o tu bolso.',
    price: 12900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'porta-tarjetas',
    name: 'Porta tarjetas Cielo',
    category: 'Accesorios',
    description: 'Perfil delgado, varios compartimentos y fácil de llevar.',
    price: 13900,
    rating: '4.5',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'set-viaje',
    name: 'Set Viaje Esencial',
    category: 'Accesorios',
    description: 'Un neceser y accesorios organizadores para escapadas.',
    price: 27900,
    originalPrice: 32900,
    rating: '4.8',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1553531384-411a247ccd73?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'aros-estrella',
    name: 'Aros Estrella Mini',
    category: 'Bijou',
    description: 'Un destello pequeño para acompañar tus looks de todos los días.',
    price: 10900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'collar-circulo',
    name: 'Collar Círculo de Luz',
    category: 'Bijou',
    description: 'Dije minimalista con cadena fina y largo regulable.',
    price: 17900,
    originalPrice: 21900,
    rating: '4.7',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'pulsera-perlas',
    name: 'Pulsera Perlas de Río',
    category: 'Bijou',
    description: 'Perlas de inspiración natural para sumar textura y luz.',
    price: 15900,
    rating: '4.9',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'bandolera-caramelo',
    name: 'Bandolera Caramelo',
    category: 'Bolsos',
    description: 'Un formato compacto con correa cómoda para moverte liviana.',
    price: 41900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'tote-lienzo',
    name: 'Tote Lienzo Natural',
    category: 'Bolsos',
    description: 'Amplio y versátil para llevar tus esenciales durante el día.',
    price: 29900,
    originalPrice: 34900,
    rating: '4.7',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'neceser-iris',
    name: 'Neceser Iris',
    category: 'Bolsos',
    description: 'Organizador con espacio para tus básicos de todos los días.',
    price: 18900,
    rating: '4.6',
    image: 'https://images.unsplash.com/photo-1553531384-411a247ccd73?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'hebillas-perla',
    name: 'Hebillas Perla x2',
    category: 'Cabello',
    description: 'Dos hebillas delicadas para sumar un toque especial al peinado.',
    price: 8900,
    rating: '4.8',
    badge: 'Más elegido',
    image: 'https://images.unsplash.com/photo-1590548784585-643d2b9f2925?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
  {
    id: 'vincha-nube',
    name: 'Vincha Nube Acolchada',
    category: 'Cabello',
    description: 'Una silueta suave y cómoda para levantar cualquier conjunto.',
    price: 9900,
    rating: '4.7',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=760&q=82',
    imageTone: 'peach',
  },
  {
    id: 'broche-carey',
    name: 'Broche Carey Grande',
    category: 'Cabello',
    description: 'Sujeción firme y diseño clásico para usar todos los días.',
    price: 7900,
    originalPrice: 9500,
    rating: '4.6',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'porta-cosmeticos',
    name: 'Porta Cosméticos Mini',
    category: 'Accesorios',
    description: 'Guarda tus imprescindibles y encontralos rápido donde vayas.',
    price: 13900,
    rating: '4.8',
    badge: 'Nuevo',
    image: 'https://images.unsplash.com/photo-1553531384-411a247ccd73?auto=format&fit=crop&w=760&q=82',
    imageTone: 'mint',
  },
  {
    id: 'tarjetero-lila',
    name: 'Tarjetero Lila',
    category: 'Accesorios',
    description: 'Diseño delgado con compartimentos para las tarjetas esenciales.',
    price: 14900,
    rating: '4.7',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=760&q=82',
    imageTone: 'lavender',
  },
  {
    id: 'lentes-ambar',
    name: 'Lentes Ámbar',
    category: 'Accesorios',
    description: 'Marco cálido y liviano para disfrutar los días de sol.',
    price: 25900,
    originalPrice: 29900,
    rating: '4.9',
    badge: 'Sale',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=760&q=82',
    imageTone: 'butter',
  },
]

export const products: Product[] = [...featuredProducts, ...extendedProducts]
