import { useEffect, useLayoutEffect, useState } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fn = () => setReduced(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return reduced
}

/**
 * Legacy scroll reveals for pages not rebuilt yet: elements marked [data-reveal] inside the
 * container fade and rise in once when they enter the viewport. New components use Framer
 * Motion (`whileInView`) instead. CSS lives in src/styles/index.css.
 */
export function useReveal(scopeRef, deps = []) {
  useLayoutEffect(() => {
    const root = scopeRef.current
    if (!root || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined
    document.documentElement.classList.add('reveal-ready')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-revealed')
          io.unobserve(e.target)
        })
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.dataset.reveal === 'stagger') [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)))
      io.observe(el)
    })
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
