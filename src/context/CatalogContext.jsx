import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { subscribeActiveProducts } from '../services/productService'
import { listCategories } from '../services/categoryService'
import { friendlyFirebaseError } from '../utils/validation'

const CatalogContext = createContext(null)

/**
 * The live shop: active products and categories. Products are a live subscription, so the owner's
 * edits show up straight away. The catalogue is small enough that search, filters and sorting run
 * in the browser.
 */
export function CatalogProvider({ children }) {
  const [rawProducts, setRawProducts] = useState(null)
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
    listCategories({ activeOnly: true })
      .then(setCategories)
      .catch(fail)
      .finally(() => setCategoriesLoaded(true))
    return offProducts
  }, [attempt, fail])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const loading = !error && (rawProducts === null || !categoriesLoaded)

  const value = useMemo(() => {
    const products = rawProducts || []
    const byId = new Map(products.map((p) => [p.id, p]))
    const bySlug = new Map(products.map((p) => [p.slug, p]))
    return {
      products,
      categories,
      loading,
      error,
      reload,
      getById: (id) => byId.get(id) || null,
      getBySlug: (slug) => bySlug.get(slug) || null,
      categoryName: (id) => categories.find((c) => c.id === id)?.name || '',
    }
  }, [rawProducts, categories, loading, error, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)
