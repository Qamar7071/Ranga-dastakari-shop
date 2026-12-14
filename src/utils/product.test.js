import { describe, it, expect } from 'vitest'
import { colorImageIndex, isColourPreview } from './product'
import { toForm, toProductData } from '../features/products/editor/productForm'
import { DEMO_PRODUCTS } from '../../scripts/demo-data.mjs'

const frock = DEMO_PRODUCTS.find((p) => p.id === 'demo-lilac-bow-frock')

describe('colour photos', () => {
  it('links each colour of a sample product to its own photo', () => {
    expect(frock.colors.map((c) => colorImageIndex(frock, c.name))).toEqual([0, 1, 2, 3, 4])
  })

  it('marks recoloured photos as colour previews and keeps the first photo real', () => {
    expect(isColourPreview(frock.images[0])).toBe(false)
    expect(frock.images.slice(1).every(isColourPreview)).toBe(true)
  })

  it('every sample colour points at a photo that exists', () => {
    for (const p of DEMO_PRODUCTS) {
      for (const c of p.colors) {
        if (c.imageIndex !== null) expect(p.images[c.imageIndex], `${p.id} ${c.name}`).toBeTruthy()
      }
    }
  })

  it('the product editor keeps the preview flag when the owner saves', () => {
    const data = toProductData(toForm(frock), { slug: 'lilac-bow-frock', category: { name: 'Baby Wear', slug: 'baby-wear' } })
    expect(data.images[0].preview).toBeUndefined()
    expect(data.images.slice(1).map((img) => img.preview)).toEqual([true, true, true, true])
  })
})
