import { useEffect } from 'react'

const DEFAULT_TITLE = 'Rang-o-Dastakari | Handmade With Love, Designed By You'
let baseTitle = typeof document !== 'undefined' ? document.title : DEFAULT_TITLE
let badge = 0

function apply() {
  document.title = badge > 0 ? `(${badge > 99 ? '99+' : badge}) ${baseTitle}` : baseTitle
}

export function useDocumentTitle(title) {
  useEffect(() => {
    baseTitle = title ? `${title} | Rang-o-Dastakari` : DEFAULT_TITLE
    apply()
  }, [title])
}

/** Shows a count in the browser tab, e.g. "(2) Orders | Rang-o-Dastakari". 0 clears it. */
export function useTitleBadge(count) {
  useEffect(() => {
    badge = count
    apply()
    return () => {
      badge = 0
      apply()
    }
  }, [count])
}
