import { estimatePrice } from './pricing'

export const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#F2EDE5"/><circle cx="200" cy="230" r="70" fill="none" stroke="#CF97B6" stroke-width="10"/><path d="M140 210c40 20 80 20 120 0M135 250c45 25 85 25 130 0" fill="none" stroke="#CF97B6" stroke-width="7" stroke-linecap="round"/></svg>',
  )

export const productImage = (p, i = 0) => p?.images?.[i]?.url || p?.images?.[0]?.url || PLACEHOLDER_IMG

export function defaultSizeId(product) {
  const sizes = product?.sizes || []
  return (sizes.find((s) => Number(s.multiplier) === 1) || sizes[0])?.id
}

/** Lowest and highest single-piece price across sizes (no customisation). */
export function priceRange(product, pricing) {
  const sizes = product?.sizes?.length ? product.sizes : [{ id: undefined }]
  const prices = sizes.map((s) => estimatePrice(product, { sizeId: s.id, colors: [], qty: 1 }, pricing).unitPrice)
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

export const isLowStock = (p) =>
  p?.availability === 'in_stock' && typeof p.stock === 'number' && p.stock > 0 && p.stock <= (p.lowStockThreshold ?? 2)

export const canBuy = (p) => p && p.availability !== 'out_of_stock'

/** A photo recoloured on a computer to preview another yarn colour (not a photo of a real piece). */
export const isColourPreview = (img) => img?.preview === true

export function colorImageIndex(product, colorName) {
  const c = product?.colors?.find((x) => x.name === colorName)
  return Number.isInteger(c?.imageIndex) && product.images?.[c.imageIndex] ? c.imageIndex : null
}

export function searchProducts(products, q) {
  const term = q.trim().toLowerCase()
  if (!term) return products
  const words = term.split(/\s+/)
  return products.filter((p) => {
    const hay = [p.name, p.description, p.categoryName, ...(p.tags || []), ...(p.materials || []), ...(p.occasions || []), ...(p.colors || []).map((c) => c.name)]
      .join(' ')
      .toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}
