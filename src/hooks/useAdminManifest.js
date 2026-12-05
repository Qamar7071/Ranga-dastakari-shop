import { useEffect } from 'react'

/**
 * On owner pages, point "Add to Home screen" at the dashboard instead of the shop, so the
 * installed icon opens straight into /admin. Restores the shop manifest on the way out.
 */
export function useAdminManifest() {
  useEffect(() => {
    const link = document.querySelector('link[rel="manifest"]')
    if (!link) return undefined
    const previous = link.getAttribute('href')
    link.setAttribute('href', '/admin.webmanifest')
    const title = document.querySelector('meta[name="apple-mobile-web-app-title"]') || Object.assign(document.createElement('meta'), { name: 'apple-mobile-web-app-title' })
    title.setAttribute('content', 'R-o-D Studio')
    document.head.appendChild(title)
    return () => {
      link.setAttribute('href', previous)
      title.remove()
    }
  }, [])
}
