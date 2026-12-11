import { describe, it, expect } from 'vitest'
import { applyFilters, readFilters, activeFilterCount, dispatchDays } from './filters'

const pricing = { complexity: { standard: 1 }, materialSurcharge: {}, rounding: 1 }
const base = { status: 'active', sizes: [{ id: 's', label: 'S', multiplier: 1 }], complexity: 'standard', materials: [], colors: [] }
const P = [
  { ...base, id: 'a', name: 'Lilac Frock', categoryId: 'baby', categorySlug: 'baby', basePrice: 4000, availability: 'made_to_order', makingDays: { min: 5, max: 8 }, customizable: true, occasions: ['eid', 'newborn'], ratingAvg: 4.8, ratingCount: 5, createdAt: { seconds: 3 } },
  { ...base, id: 'b', name: 'Cat Blob', categoryId: 'toys', categorySlug: 'toys', basePrice: 900, availability: 'in_stock', stock: 4, customizable: false, occasions: ['eid'], ratingAvg: 3.5, ratingCount: 2, createdAt: { seconds: 2 } },
  { ...base, id: 'c', name: 'Big Blanket', categoryId: 'home', categorySlug: 'home', basePrice: 9000, availability: 'made_to_order', makingDays: { min: 10, max: 14 }, customizable: true, ratingAvg: 0, ratingCount: 0, createdAt: { seconds: 1 } },
  { ...base, id: 'd', name: 'Sold Bear', categoryId: 'toys', categorySlug: 'toys', basePrice: 1200, availability: 'out_of_stock', customizable: false, ratingAvg: 5, ratingCount: 1, createdAt: { seconds: 4 } },
]
const run = (query, ctx = {}) => applyFilters(P, readFilters(new URLSearchParams(query)), { pricing, ...ctx }).map((p) => p.id)

describe('marketplace filters', () => {
  it('reads the URL and ignores unknown values', () => {
    const f = readFilters(new URLSearchParams('min=abc&max=500&dispatch=fast&rating=9&sort=weird'))
    expect(f).toMatchObject({ min: null, max: 500, dispatch: '', rating: '', sort: 'recommended' })
  })
  it('filters by category, customizable and search', () => {
    expect(run('category=toys', { categoryId: 'toys' }).sort()).toEqual(['b', 'd'])
    expect(run('custom=1').sort()).toEqual(['a', 'c'])
    expect(run('q=blob')).toEqual(['b'])
  })
  it('filters by occasion, skipping pieces without occasions', () => {
    expect(run('occasion=eid').sort()).toEqual(['a', 'b'])
    expect(run('occasion=newborn')).toEqual(['a'])
    expect(run('occasion=wedding')).toEqual([])
  })
  it('filters by price range', () => {
    expect(run('min=1000&max=5000').sort()).toEqual(['a', 'd'])
  })
  it('filters by dispatch time, leaving out sold-out pieces', () => {
    expect(run('dispatch=ready')).toEqual(['b'])
    expect(run('dispatch=7')).toEqual(['b'])
    expect(run('dispatch=14').sort()).toEqual(['a', 'b', 'c'])
    expect(dispatchDays(P[0])).toBe(8)
  })
  it('filters by rating, never counting unrated pieces', () => {
    expect(run('rating=4').sort()).toEqual(['a', 'd'])
    expect(run('rating=3').sort()).toEqual(['a', 'b', 'd'])
  })
  it('sorts by price, newest and rating', () => {
    expect(run('sort=price-asc')).toEqual(['b', 'd', 'a', 'c'])
    expect(run('sort=price-desc')[0]).toBe('c')
    expect(run('sort=newest')).toEqual(['d', 'a', 'b', 'c'])
    expect(run('sort=rating')[0]).toBe('d')
  })
  it('counts active filters', () => {
    expect(activeFilterCount(readFilters(new URLSearchParams('min=1&dispatch=7&custom=1&q=x')))).toBe(3)
    expect(activeFilterCount(readFilters(new URLSearchParams('occasion=eid')))).toBe(1)
  })
})
