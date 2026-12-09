import { useEffect, useState } from 'react'
import { subscribeSellerProducts } from '../services/productService'

/** Live list of a seller's own products, in every status. */
export function useSellerProducts(uid) {
  const [state, setState] = useState({ products: [], loading: Boolean(uid), error: null })
  useEffect(() => {
    if (!uid) return undefined
    setState((s) => ({ ...s, loading: true }))
    return subscribeSellerProducts(
      uid,
      (products) => setState({ products, loading: false, error: null }),
      (err) => setState({ products: [], loading: false, error: err.message || 'Could not load your products.' }),
    )
  }, [uid])
  return state
}
