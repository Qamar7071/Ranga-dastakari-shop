import { toDate } from './format'
import { stockReserved } from './orderStatus'

export const orderValue = (o) => Number(o.pricing?.finalPrice ?? o.pricing?.estimatedTotal ?? 0)
export const countsAsSale = (o) => stockReserved(o.status)

export function summarize(orders) {
  const delivered = orders.filter((o) => o.status === 'delivered')
  return {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'received').length,
    inProgress: orders.filter((o) => ['confirmed', 'designing', 'making', 'quality_check', 'dispatched'].includes(o.status)).length,
    completed: delivered.length,
    sales: delivered.reduce((n, o) => n + orderValue(o), 0),
    pipeline: orders.filter((o) => countsAsSale(o) && o.status !== 'delivered').reduce((n, o) => n + orderValue(o), 0),
  }
}

/** Last `months` calendar months, oldest first, with revenue (confirmed+) and order counts. */
export function monthlySeries(orders, months = 12, now = new Date()) {
  const buckets = []
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }), revenue: 0, orders: 0 })
  }
  const index = new Map(buckets.map((b) => [b.key, b]))
  orders.forEach((o) => {
    const d = toDate(o.createdAt)
    if (!d) return
    const b = index.get(`${d.getFullYear()}-${d.getMonth()}`)
    if (!b) return
    b.orders += 1
    if (countsAsSale(o)) b.revenue += orderValue(o)
  })
  return buckets
}

export function popularProducts(orders, limit = 8) {
  const map = new Map()
  orders
    .filter((o) => !['rejected', 'cancelled'].includes(o.status))
    .forEach((o) =>
      o.items.forEach((i) => {
        const cur = map.get(i.productId) || { productId: i.productId, name: i.name, image: i.image, units: 0, revenue: 0 }
        cur.units += i.qty
        cur.revenue += i.lineTotal || 0
        map.set(i.productId, cur)
      }),
    )
  return [...map.values()].sort((a, b) => b.units - a.units).slice(0, limit)
}
