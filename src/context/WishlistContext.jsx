import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { subscribeWishlist, saveWishlist } from '../services/wishlistService'
import { readJSON, writeJSON } from '../utils/localStore'
import { STORAGE_KEYS } from '../utils/constants'

const WishlistContext = createContext(null)

/** Guests keep a local wishlist; it merges into Firestore when they log in. */
export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [ids, setIds] = useState(() => readJSON(STORAGE_KEYS.wishlist, []))
  const merged = useRef(null)

  useEffect(() => {
    if (!user) {
      merged.current = null
      setIds(readJSON(STORAGE_KEYS.wishlist, []))
      return undefined
    }
    return subscribeWishlist(
      user.uid,
      (remote) => {
        const local = readJSON(STORAGE_KEYS.wishlist, [])
        if (merged.current !== user.uid && local.length) {
          merged.current = user.uid
          const union = [...new Set([...remote, ...local])]
          writeJSON(STORAGE_KEYS.wishlist, null)
          if (union.length !== remote.length) saveWishlist(user.uid, union).catch(console.error)
          setIds(union)
          return
        }
        merged.current = user.uid
        setIds(remote)
      },
      (err) => console.error('Wishlist unavailable', err),
    )
  }, [user])

  const toggle = useCallback(
    async (productId) => {
      const next = ids.includes(productId) ? ids.filter((i) => i !== productId) : [...ids, productId]
      setIds(next)
      if (user) await saveWishlist(user.uid, next)
      else writeJSON(STORAGE_KEYS.wishlist, next)
      return next.includes(productId)
    },
    [ids, user],
  )

  const removeMany = useCallback(
    async (remove) => {
      const next = ids.filter((i) => !remove.includes(i))
      setIds(next)
      if (user) await saveWishlist(user.uid, next)
      else writeJSON(STORAGE_KEYS.wishlist, next)
    },
    [ids, user],
  )

  const value = useMemo(() => ({ ids, has: (id) => ids.includes(id), toggle, removeMany, count: ids.length }), [ids, toggle, removeMany])
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export const useWishlist = () => useContext(WishlistContext)
