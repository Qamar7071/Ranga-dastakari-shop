import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '../../hooks/useMotion'
import { scrollToTop } from '../../hooks/useLenis'

/** A terracotta curtain lifts on every route change; content rises in underneath. */
export function PageTransition({ children }) {
  const { pathname, hash } = useLocation()
  const panel = useRef(null)
  const content = useRef(null)
  const shown = useRef(`${pathname}${hash}`)

  useLayoutEffect(() => {
    if (hash) {
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 200)
    } else {
      scrollToTop(true)
    }
    // Only animate real navigations (not the first render, and not StrictMode's repeated effect).
    const key = `${pathname}${hash}`
    if (shown.current === key) return undefined
    shown.current = key
    if (prefersReducedMotion()) return undefined
    const panelEl = panel.current
    const contentEl = content.current
    const tl = gsap.timeline()
    tl.fromTo(panelEl, { yPercent: 0, display: 'block' }, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' })
      .set(panelEl, { display: 'none' })
      .fromTo(contentEl, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.25)
    return () => {
      // If interrupted, never leave the curtain or faded content behind.
      tl.kill()
      gsap.set(panelEl, { display: 'none' })
      gsap.set(contentEl, { clearProps: 'transform,opacity' })
    }
  }, [pathname, hash])

  return (
    <>
      <div ref={panel} className="pointer-events-none fixed inset-0 z-[70] hidden bg-terracotta" aria-hidden />
      <div ref={content}>{children}</div>
    </>
  )
}
