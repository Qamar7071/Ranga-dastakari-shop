import { useEffect } from 'react'

const DEFAULT_TITLE = 'CROCHÉA | Where Imagination Becomes Handmade Art'
let baseTitle = typeof document !== 'undefined' ? document.title : DEFAULT_TITLE
let badge = 0

function apply() {
  document.title = badge > 0 ? `(${badge > 99 ? '99+' : badge}) ${baseTitle}` : baseTitle
}

export function useDocumentTitle(title) {
  useEffect(() => {
    baseTitle = title ? `${title} | CROCHÉA` : DEFAULT_TITLE
    apply()
  }, [title])
}

/** Shows a count in the browser tab, e.g. "(2) Orders | CROCHÉA". 0 clears it. */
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
