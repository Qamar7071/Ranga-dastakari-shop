/**
 * Reads a colour from the @theme block in src/styles/index.css, so places that need a plain
 * colour value (charts) follow the site palette. Change colours there, not here.
 */
export function themeColor(name, fallback) {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
  return value || fallback
}
