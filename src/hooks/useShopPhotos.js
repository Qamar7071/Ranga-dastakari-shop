import { useMemo } from 'react'
import { useCatalog } from '../context/CatalogContext'

/**
 * Photos from the shop's own products (featured first, then the most popular), one per product.
 * Pages that need a mood photo (About, sign-in, the custom-order band) use these instead of fixed
 * files, so they always show the owner's real pieces. `isDemo` lets a page label sample photos.
 */
export function useShopPhotos() {
  const { products, loading } = useCatalog()
  const photos = useMemo(() => {
    const withPhoto = products.filter((p) => p.images?.[0]?.url)
    const ranked = [
      ...withPhoto.filter((p) => p.featured),
      ...withPhoto.filter((p) => !p.featured).sort((a, b) => (b.popularity || 0) - (a.popularity || 0)),
    ]
    const seen = new Set()
    return ranked
      .filter((p) => !seen.has(p.images[0].url) && seen.add(p.images[0].url))
      .map((p) => ({ url: p.images[0].url, alt: p.images[0].alt || p.name, name: p.name, slug: p.slug, isDemo: !!p.isDemo }))
  }, [products])
  return { photos, loading }
}
