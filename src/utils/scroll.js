/** Scroll the window to the top, instantly by default (used on route changes and step changes). */
export function scrollToTop(immediate = true) {
  if (typeof window === 'undefined') return
  window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
}
