import { describe, it, expect } from 'vitest'
import { nextStatuses, canTransition, stockReserved, isClosed, statusLabel, statusIndex, ORDER_FLOW } from './orderStatus'
import { normalizePhone, waLink } from './whatsapp'
import { summarize, monthlySeries, popularProducts } from './analytics'

describe('order workflow', () => {
  it('has the seven customer-facing steps in order', () => {
    expect(ORDER_FLOW.map((s) => s.id)).toEqual(['received', 'confirmed', 'designing', 'making', 'quality_check', 'dispatched', 'delivered'])
    expect(statusIndex('making')).toBe(3)
    expect(statusLabel('quality_check')).toBe('Quality Check')
  })

  it('lets customers cancel only while the order is received', () => {
    expect(nextStatuses('received', 'customer')).toEqual(['cancelled'])
    expect(canTransition('confirmed', 'cancelled', 'customer')).toBe(false)
    expect(canTransition('received', 'confirmed', 'customer')).toBe(false)
  })

  it('lets the admin move forward but never backwards or out of a closed order', () => {
    expect(canTransition('received', 'confirmed', 'admin')).toBe(true)
    expect(canTransition('making', 'designing', 'admin')).toBe(false)
    expect(canTransition('dispatched', 'cancelled', 'admin')).toBe(false)
    expect(nextStatuses('delivered', 'admin')).toEqual([])
    expect(nextStatuses('rejected', 'admin')).toEqual([])
  })

  it('reserves stock from confirmation onwards', () => {
    expect(stockReserved('received')).toBe(false)
    expect(stockReserved('confirmed')).toBe(true)
    expect(stockReserved('delivered')).toBe(true)
    expect(stockReserved('cancelled')).toBe(false)
    expect(isClosed('rejected')).toBe(true)
  })
})

describe('whatsapp', () => {
  it('normalises Pakistani numbers to wa.me format', () => {
    expect(normalizePhone('0300 1234567')).toBe('923001234567')
    expect(normalizePhone('+92 300-1234567')).toBe('923001234567')
    expect(normalizePhone('3001234567')).toBe('923001234567')
    expect(normalizePhone('0044 7700 900123')).toBe('447700900123')
  })
  it('returns no link without a number', () => {
    expect(waLink('', 'hi')).toBe('')
    expect(waLink('03001234567', 'Salam & hi')).toBe('https://wa.me/923001234567?text=Salam%20%26%20hi')
  })
})

describe('analytics', () => {
  const at = (y, m, d = 10) => ({ seconds: new Date(y, m, d).getTime() / 1000, toDate: () => new Date(y, m, d) })
  const orders = [
    { status: 'delivered', createdAt: at(2026, 11, 1), pricing: { finalPrice: 5000, estimatedTotal: 4800 }, items: [{ productId: 'a', name: 'A', qty: 2, lineTotal: 4000 }] },
    { status: 'making', createdAt: at(2026, 10), pricing: { finalPrice: 3000 }, items: [{ productId: 'b', name: 'B', qty: 1, lineTotal: 3000 }] },
    { status: 'received', createdAt: at(2026, 10), pricing: { finalPrice: null, estimatedTotal: 2000 }, items: [{ productId: 'a', name: 'A', qty: 1, lineTotal: 2000 }] },
    { status: 'rejected', createdAt: at(2026, 9), pricing: { estimatedTotal: 9000 }, items: [{ productId: 'c', name: 'C', qty: 5, lineTotal: 9000 }] },
  ]
  it('summarises sales from delivered orders and pipeline from confirmed ones', () => {
    const s = summarize(orders)
    expect(s).toMatchObject({ total: 4, pending: 1, inProgress: 1, completed: 1, sales: 5000, pipeline: 3000 })
  })
  it('buckets revenue (confirmed+) and order counts by month', () => {
    const series = monthlySeries(orders, 3, new Date(2026, 11, 5))
    expect(series.map((b) => b.orders)).toEqual([1, 2, 1])
    expect(series.map((b) => b.revenue)).toEqual([0, 3000, 5000])
  })
  it('ranks products by units, ignoring rejected and cancelled orders', () => {
    const top = popularProducts(orders)
    expect(top.map((p) => [p.productId, p.units])).toEqual([['a', 3], ['b', 1]])
  })
})
