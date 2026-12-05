import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { readJSON, writeJSON } from '../utils/localStore'
import { STORAGE_KEYS } from '../utils/constants'

const BagContext = createContext(null)

export const bagKey = ({ productId, sizeId, color }) => [productId, sizeId || '-', color || '-'].join('|')

export function BagProvider({ children }) {
  const [items, setItems] = useState(() => readJSON(STORAGE_KEYS.bag, []))
  const [couponCode, setCouponCode] = useState(() => readJSON(STORAGE_KEYS.coupon, ''))

  useEffect(() => { writeJSON(STORAGE_KEYS.bag, items) }, [items])
  useEffect(() => { writeJSON(STORAGE_KEYS.coupon, couponCode || null) }, [couponCode])

  // Keep bags in sync across browser tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.bag) setItems(readJSON(STORAGE_KEYS.bag, []))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback((item) => {
    const key = bagKey(item)
    setItems((list) => {
      const existing = list.find((i) => i.key === key)
      const max = item.maxQty || 50
      if (existing) return list.map((i) => (i.key === key ? { ...i, qty: Math.min(max, i.qty + item.qty) } : i))
      return [...list, { ...item, key, qty: Math.min(max, item.qty) }]
    })
  }, [])

  const updateQty = useCallback((key, qty) => {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(i.maxQty || 50, qty)) } : i)))
  }, [])

  const remove = useCallback((key) => setItems((list) => list.filter((i) => i.key !== key)), [])
  const clear = useCallback(() => {
    setItems([])
    setCouponCode('')
  }, [])

  const value = useMemo(
    () => ({
      items,
      add,
      updateQty,
      remove,
      clear,
      couponCode,
      setCouponCode,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.unitPrice * i.qty, 0),
    }),
    [items, add, updateQty, remove, clear, couponCode],
  )

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export const useBag = () => useContext(BagContext)
