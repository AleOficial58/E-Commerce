export function getAdminOrderRoute(orderId: string): string {
  return `/admin/orders/${encodeURIComponent(orderId)}`
}

export function getAdminOrderIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/admin\/orders\/([^/]+)\/?$/)
  if (!match) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

export function isAdminRoute(pathname: string): boolean {
  return /^\/admin\/?$/.test(pathname) || getAdminOrderIdFromPath(pathname) !== null
}
