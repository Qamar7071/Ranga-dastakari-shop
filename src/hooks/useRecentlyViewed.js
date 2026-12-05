import { useCallback, useState } from 'react'
import { readJSON, writeJSON } from '../utils/localStore'
import { STORAGE_KEYS } from '../utils/constants'

export function useRecentlyViewed(max = 8) {
  const [ids, setIds] = useState(() => readJSON(STORAGE_KEYS.recentlyViewed, []))
  const add = useCallback(
    (id) => {
      setIds((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, max)
        writeJSON(STORAGE_KEYS.recentlyViewed, next)
        return next
      })
    },
    [max],
  )
  return { ids, add }
}
