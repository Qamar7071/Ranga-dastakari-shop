import { describe, it, expect } from 'vitest'
import { shopRating, productsOf } from './artistStats'

describe('shopRating', () => {
  it('weights each product by its number of reviews', () => {
    const r = shopRating([{ ratingAvg: 5, ratingCount: 3 }, { ratingAvg: 3, ratingCount: 1 }, { ratingAvg: 0, ratingCount: 0 }])
    expect(r.count).toBe(4)
    expect(r.avg).toBeCloseTo(4.5)
  })
  it('is zero with no reviews', () => {
    expect(shopRating([{}, { ratingAvg: 4 }])).toEqual({ avg: 0, count: 0 })
  })
  it('picks a shop by owner', () => {
    expect(productsOf([{ id: 'a', ownerId: 'u1' }, { id: 'b', ownerId: 'u2' }, { id: 'c' }], 'u1').map((p) => p.id)).toEqual(['a'])
  })
})
