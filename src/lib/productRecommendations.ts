import { MAX_ORDER_QUANTITY, type Product } from '../data/products'

export function rankPersonalizedProducts(
  products: readonly Product[],
  favoriteIds: readonly string[],
  cart: Readonly<Record<string, number>>,
  ratings: Readonly<Record<string, number | undefined>>,
  limit = 10,
): Product[] {
  const activeProducts = products.filter((product) =>
    product.active !== false && (product.stock === undefined || product.stock > 0),
  )
  const productsById = new Map(activeProducts.map((product) => [product.id, product]))
  const excludedIds = new Set(favoriteIds)
  const categoryScores = new Map<string, number>()

  const addCategoryScore = (category: string, score: number) => {
    categoryScores.set(category, (categoryScores.get(category) ?? 0) + score)
  }

  favoriteIds.forEach((productId) => {
    const product = productsById.get(productId)
    if (product) addCategoryScore(product.category, 3)
  })

  Object.entries(cart).forEach(([productId, quantity]) => {
    if (!Number.isInteger(quantity) || quantity <= 0) return
    const product = productsById.get(productId)
    if (!product) return
    excludedIds.add(productId)
    addCategoryScore(product.category, Math.min(quantity, MAX_ORDER_QUANTITY) * 2)
  })

  return activeProducts
    .filter((product) => !excludedIds.has(product.id))
    .sort((left, right) => {
      const categoryScore =
        (categoryScores.get(right.category) ?? 0) -
        (categoryScores.get(left.category) ?? 0)
      if (categoryScore) return categoryScore

      const ratingDifference =
        (ratings[right.id] ?? 0) - (ratings[left.id] ?? 0)
      if (ratingDifference) return ratingDifference

      const leftDiscount = left.originalPrice && left.originalPrice > left.price
        ? (left.originalPrice - left.price) / left.originalPrice
        : 0
      const rightDiscount = right.originalPrice && right.originalPrice > right.price
        ? (right.originalPrice - right.price) / right.originalPrice
        : 0
      return rightDiscount - leftDiscount || left.id.localeCompare(right.id)
    })
    .slice(0, Math.max(0, limit))
}
