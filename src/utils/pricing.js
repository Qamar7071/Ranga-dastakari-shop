// Smart Price Estimator. Pure functions: no Firebase, no React.
// The same functions run in the Customisation Studio, the Bag/Checkout and
// the admin order page (to detect tampered estimates).

const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback)

export function roundTo(value, step = 1) {
  const s = num(step, 1) || 1
  return Math.round(value / s) * s
}

export function findSize(product, sizeId) {
  const sizes = product?.sizes || []
  return sizes.find((s) => s.id === sizeId) || sizes[0] || { id: 'one', label: 'One size', multiplier: 1 }
}

export function tierFor(qty, tiers = []) {
  return [...tiers]
    .filter((t) => num(t.minQty) > 0 && qty >= num(t.minQty))
    .sort((a, b) => num(b.minQty) - num(a.minQty))[0] || null
}

/**
 * @param {object} product  Firestore product document
 * @param {object} sel      { sizeId, colors: string[], qty, material, text }
 * @param {object} rules    settings/pricing
 */
export function estimatePrice(product, sel = {}, rules = {}) {
  const basePrice = num(product?.basePrice)
  const size = findSize(product, sel.sizeId)
  const sizeMultiplier = num(size.multiplier, 1) || 1
  const complexityMultiplier = num(rules.complexity?.[product?.complexity], 1) || 1
  const material = sel.material || product?.materials?.[0] || ''
  const materialSurcharge = num(rules.materialSurcharge?.[material])
  const includedColors = Math.max(1, num(product?.includedColors, 1))
  const colorCount = Array.isArray(sel.colors) ? sel.colors.length : 0
  const extraColors = Math.max(0, colorCount - includedColors)
  const colorFee = extraColors * num(rules.extraColorFee)

  const sizedBase = basePrice * sizeMultiplier * complexityMultiplier
  const unitBeforePersonal = sizedBase + materialSurcharge + colorFee

  const text = String(sel.text || '').trim()
  const p = rules.personalization || {}
  const personalization = text
    ? num(p.flat) + Math.max(0, text.length - num(p.freeChars)) * num(p.perChar)
    : 0

  const maxQty = Math.max(1, num(product?.maxQty, 50))
  const qty = Math.min(maxQty, Math.max(1, Math.floor(num(sel.qty, 1))))
  const unitPrice = unitBeforePersonal + personalization
  const subtotal = unitPrice * qty
  const tier = tierFor(qty, rules.qtyTiers)
  const discountPercent = tier ? num(tier.percent) : 0
  const discount = subtotal * (discountPercent / 100)
  const total = Math.max(0, roundTo(subtotal - discount, rules.roundTo || 1))

  return {
    basePrice,
    size,
    sizeMultiplier,
    complexityMultiplier,
    sizeAdjustment: Math.round(sizedBase - basePrice),
    material,
    materialSurcharge,
    extraColors,
    colorFee,
    personalization,
    customizationCharges: Math.round(unitPrice - basePrice),
    unitPrice: Math.round(unitPrice),
    qty,
    subtotal: Math.round(subtotal),
    discountPercent,
    discount: Math.round(discount),
    total,
  }
}

const addDays = (date, days) => {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

/**
 * Delivery window. Ready-made in-stock items only need dispatch time;
 * everything else needs making time (+ extra for customisation and quantity).
 */
export function estimateDelivery(product, { qty = 1, customized = false } = {}, rules = {}, from = new Date()) {
  const readyNow = !customized && product?.availability === 'in_stock'
  const making = readyNow
    ? rules.readyDispatchDays || { min: 1, max: 2 }
    : product?.makingDays || { min: 3, max: 6 }
  const extra = customized ? num(rules.customExtraDays) : 0
  const perDay = Math.max(1, num(rules.unitsPerExtraDay, 2))
  const qtyDays = readyNow ? 0 : Math.ceil(Math.max(0, num(qty, 1) - 1) / perDay)
  const ship = rules.shippingDays || { min: 2, max: 4 }
  const minDays = num(making.min) + extra + qtyDays + num(ship.min)
  const maxDays = Math.max(minDays, num(making.max) + extra + qtyDays + num(ship.max))
  return { minDays, maxDays, from: addDays(from, minDays), to: addDays(from, maxDays) }
}

/** Shipping fee for a given merchandise total. */
export function shippingFor(amount, store = {}) {
  const fee = num(store.shippingFee)
  const free = num(store.freeShippingOver)
  if (free > 0 && amount >= free) return 0
  return fee
}

/** Coupon discount, or an error message explaining why it does not apply. */
export function applyCoupon(coupon, amount, now = new Date()) {
  if (!coupon) return { discount: 0, error: 'Coupon not found.' }
  if (!coupon.active) return { discount: 0, error: 'This coupon is no longer active.' }
  const expires = coupon.expiresAt?.toDate ? coupon.expiresAt.toDate() : coupon.expiresAt ? new Date(coupon.expiresAt) : null
  if (expires && expires < now) return { discount: 0, error: 'This coupon has expired.' }
  if (num(coupon.usageLimit) > 0 && num(coupon.usedCount) >= num(coupon.usageLimit)) {
    return { discount: 0, error: 'This coupon has reached its usage limit.' }
  }
  if (amount < num(coupon.minOrder)) {
    return { discount: 0, error: `Minimum order for this coupon is Rs ${num(coupon.minOrder).toLocaleString('en-PK')}.` }
  }
  const raw = coupon.type === 'percent' ? (amount * num(coupon.value)) / 100 : num(coupon.value)
  return { discount: Math.round(Math.min(amount, Math.max(0, raw))), error: null }
}
