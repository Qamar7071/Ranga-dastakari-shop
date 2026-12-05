import { estimatePrice, estimateDelivery } from './pricing'
import { canBuy } from './product'

/** Live price for a bag line, always computed from the current product + pricing rules. */
export function priceBagLine(product, item, pricing) {
  if (!product) return null
  const est = estimatePrice(product, { sizeId: item.sizeId, colors: item.color ? [item.color] : [], qty: item.qty }, pricing)
  return { unitPrice: est.unitPrice, total: est.total, discount: est.discount }
}

/** Resolve bag items against the catalogue and flag anything that can no longer be bought. */
export function resolveBag(items, getById, pricing) {
  return items.map((item) => {
    const product = getById(item.productId)
    const line = priceBagLine(product, item, pricing)
    let problem = null
    if (!product) problem = 'This item is no longer available.'
    else if (!canBuy(product)) problem = 'Sold out.'
    else if (product.availability === 'in_stock' && typeof product.stock === 'number' && item.qty > product.stock) problem = `Only ${product.stock} left. Reduce the quantity.`
    return { ...item, product, line, problem }
  })
}

export function latestDelivery(products, rules, opts) {
  const list = products.filter(Boolean).map((p) => estimateDelivery(p, opts, rules))
  if (!list.length) return null
  return list.reduce((a, b) => (b.maxDays > a.maxDays ? b : a))
}
