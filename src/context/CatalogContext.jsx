import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { listActiveProducts } from '../services/productService'
import { listCategories } from '../services/categoryService'
import { friendlyFirebaseError } from '../utils/validation'

const CatalogContext = createContext(null)

/**
 * Loads the active catalogue once per session. A boutique catalogue is small
 * (hundreds of items), so search/filter/sort run instantly in the browser.
 */
export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, c] = await Promise.all([listActiveProducts(), listCategories({ activeOnly: true })])
      setProducts(p)
      setCategories(c)
    } catch (err) {
      console.error(err)
      setError(friendlyFirebaseError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(() => {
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
  }, [products, categories, loading, error, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)
