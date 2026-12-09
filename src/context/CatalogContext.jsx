import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { subscribeActiveProducts } from '../services/productService'
import { subscribeApprovedArtists } from '../services/artistService'
import { listCategories } from '../services/categoryService'
import { friendlyFirebaseError } from '../utils/validation'

const CatalogContext = createContext(null)

/**
 * The live marketplace: active products, approved shops and categories. Products and shops are
 * live subscriptions, so a seller's edits show up straight away. Products from a shop that is not
 * approved (pending or suspended) are left out. The catalogue is small enough that search, filters
 * and sorting run in the browser.
 */
export function CatalogProvider({ children }) {
  const [rawProducts, setRawProducts] = useState(null)
  const [artists, setArtists] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoriesLoaded, setCategoriesLoaded] = useState(false)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const fail = useCallback((err) => {
    console.error(err)
    setError(friendlyFirebaseError(err))
  }, [])

  useEffect(() => {
    setError(null)
    const offProducts = subscribeActiveProducts(setRawProducts, fail)
    const offArtists = subscribeApprovedArtists(setArtists, fail)
    listCategories({ activeOnly: true })
      .then(setCategories)
      .catch(fail)
      .finally(() => setCategoriesLoaded(true))
    return () => {
      offProducts()
      offArtists()
    }
  }, [attempt, fail])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const loading = !error && (rawProducts === null || artists === null || !categoriesLoaded)

  const value = useMemo(() => {
    const shops = artists || []
    const shopById = new Map(shops.map((a) => [a.id, a]))
    const products = (rawProducts || []).filter((p) => !p.ownerId || shopById.has(p.ownerId))
    const byId = new Map(products.map((p) => [p.id, p]))
    const bySlug = new Map(products.map((p) => [p.slug, p]))
    return {
      products,
      artists: shops,
      categories,
      loading,
      error,
      reload,
      getById: (id) => byId.get(id) || null,
      getBySlug: (slug) => bySlug.get(slug) || null,
      getArtist: (uid) => shopById.get(uid) || null,
      categoryName: (id) => categories.find((c) => c.id === id)?.name || '',
    }
  }, [rawProducts, artists, categories, loading, error, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)
