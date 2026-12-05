import { describe, it, expect } from 'vitest'
import { estimatePrice, estimateDelivery, shippingFor, applyCoupon, roundTo, tierFor } from './pricing'
import { DEFAULT_SETTINGS } from './constants'

const rules = DEFAULT_SETTINGS.pricing

const garland = {
  basePrice: 2000,
  complexity: 'standard',
  materials: ['Milk cotton', 'Velvet chenille'],
  includedColors: 2,
  maxQty: 20,
  sizes: [
    { id: 's', label: 'S', multiplier: 0.85 },
    { id: 'm', label: 'M', multiplier: 1 },
    { id: 'l', label: 'L', multiplier: 1.25 },
  ],
  makingDays: { min: 3, max: 6 },
  availability: 'made_to_order',
}

describe('estimatePrice', () => {
  it('matches the worked example in the architecture doc (Rs 6,730)', () => {
    const est = estimatePrice(garland, { sizeId: 'l', material: 'Milk cotton', colors: ['a', 'b', 'c'], text: 'AYESHA', qty: 2 }, rules)
    expect(est.unitPrice).toBe(3025 + 340)
    expect(est.colorFee).toBe(150)
    expect(est.personalization).toBe(340)
    expect(est.subtotal).toBe(6730)
    expect(est.discount).toBe(0)
    expect(est.total).toBe(6730)
  })

  it('uses the base price with no options', () => {
    const est = estimatePrice({ basePrice: 1000, complexity: 'simple' }, {}, rules)
    expect(est.total).toBe(1000)
    expect(est.qty).toBe(1)
  })

  it('adds material surcharge and only charges colours beyond those included', () => {
    const est = estimatePrice(garland, { sizeId: 'm', material: 'Velvet chenille', colors: ['a', 'b'] }, rules)
    expect(est.materialSurcharge).toBe(400)
    expect(est.colorFee).toBe(0)
    expect(est.unitPrice).toBe(Math.round(2000 * 1.15 + 400))
  })

  it('applies the highest matching quantity tier and rounds', () => {
    const est = estimatePrice({ basePrice: 600, complexity: 'simple', maxQty: 100 }, { qty: 12 }, rules)
    expect(est.discountPercent).toBe(10)
    expect(est.subtotal).toBe(7200)
    expect(est.total).toBe(6480)
  })

  it('clamps quantity to the product maximum and to at least 1', () => {
    expect(estimatePrice(garland, { qty: 500 }, rules).qty).toBe(20)
    expect(estimatePrice(garland, { qty: -3 }, rules).qty).toBe(1)
  })

  it('ignores whitespace-only personalisation text', () => {
    expect(estimatePrice(garland, { text: '   ' }, rules).personalization).toBe(0)
  })
})

describe('helpers', () => {
  it('roundTo rounds to the nearest step', () => {
    expect(roundTo(6734, 10)).toBe(6730)
    expect(roundTo(6735, 10)).toBe(6740)
    expect(roundTo(99, 0)).toBe(99)
  })

  it('tierFor picks the largest tier reached', () => {
    expect(tierFor(4, rules.qtyTiers)).toBeNull()
    expect(tierFor(5, rules.qtyTiers).percent).toBe(5)
    expect(tierFor(25, rules.qtyTiers).percent).toBe(10)
  })

  it('shippingFor is free above the threshold', () => {
    expect(shippingFor(4999, { shippingFee: 250, freeShippingOver: 5000 })).toBe(250)
    expect(shippingFor(5000, { shippingFee: 250, freeShippingOver: 5000 })).toBe(0)
    expect(shippingFor(99999, { shippingFee: 250, freeShippingOver: 0 })).toBe(250)
  })
})

describe('estimateDelivery', () => {
  const from = new Date('2026-12-01T10:00:00')
  it('adds making, custom, quantity and courier days', () => {
    const d = estimateDelivery(garland, { qty: 3, customized: true }, rules, from)
    // making 3–6 + custom 2 + ceil(2/2)=1 + courier 2–4
    expect(d.minDays).toBe(8)
    expect(d.maxDays).toBe(13)
    expect(d.from.getDate()).toBe(9)
  })
  it('uses dispatch days for ready stock', () => {
    const d = estimateDelivery({ ...garland, availability: 'in_stock' }, { qty: 4 }, rules, from)
    expect(d.minDays).toBe(1 + 2)
    expect(d.maxDays).toBe(2 + 4)
  })
})

describe('applyCoupon', () => {
  const now = new Date('2026-12-05')
  const coupon = { active: true, type: 'percent', value: 10, minOrder: 2000, usageLimit: 0, usedCount: 0, expiresAt: null }
  it('applies a percent discount', () => {
    expect(applyCoupon(coupon, 5000, now)).toEqual({ discount: 500, error: null })
  })
  it('caps a fixed discount at the amount', () => {
    expect(applyCoupon({ ...coupon, type: 'fixed', value: 9000, minOrder: 0 }, 3000, now).discount).toBe(3000)
  })
  it('rejects inactive, expired, used-up and below-minimum coupons', () => {
    expect(applyCoupon(null, 5000, now).error).toMatch(/not found/)
    expect(applyCoupon({ ...coupon, active: false }, 5000, now).error).toMatch(/no longer active/)
    expect(applyCoupon({ ...coupon, expiresAt: new Date('2026-11-30') }, 5000, now).error).toMatch(/expired/)
    expect(applyCoupon({ ...coupon, usageLimit: 3, usedCount: 3 }, 5000, now).error).toMatch(/usage limit/)
    expect(applyCoupon(coupon, 1500, now).error).toMatch(/Minimum order/)
  })
})
