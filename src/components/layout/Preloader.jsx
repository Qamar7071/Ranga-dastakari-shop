import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../hooks/useMotion'
import { STORAGE_KEYS } from '../../utils/constants'

const shouldShow = () => {
  try {
    if (prefersReducedMotion()) return false
    if (new URLSearchParams(window.location.search).has('nopreload')) return false
    return !sessionStorage.getItem(STORAGE_KEYS.preloaderSeen)
  } catch {
    return false
  }
}

let endsAt = 0
/** Seconds until the preloader curtain has lifted (0 if it is not showing). */
export const introDelay = () => Math.max(0, (endsAt - Date.now()) / 1000)

/** First-visit preloader: a yarn thread draws a loop while a counter runs, then a curtain lifts. */
export function Preloader() {
  const [show, setShow] = useState(shouldShow)
  const root = useRef(null)

  useLayoutEffect(() => {
    if (!show) return undefined
    endsAt = Date.now() + 2700
    const counter = { v: 0 }
    // Capture nodes now: when the timeline is reverted on unmount, callbacks fire after React has cleared the ref.
    const el = root.current
    const countEl = el.querySelector('[data-count]')
    const ctx = gsap.context(() => {
      const path = el.querySelector('[data-thread]')
      const len = path.getTotalLength()
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem(STORAGE_KEYS.preloaderSeen, '1')
          setShow(false)
        },
      })
      tl.to(path, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0)
        .to(counter, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { countEl.textContent = String(Math.round(counter.v)).padStart(3, '0') } }, 0)
        .from('[data-word]', { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.2)
        .to('[data-content]', { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in' }, '+=0.15')
        .to(el, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.1')
    }, el)
    return () => ctx.revert()
  }, [show])

  if (!show) return null
  return (
    <div ref={root} className="fixed inset-0 z-[200] flex items-center justify-center bg-ink text-cream" aria-hidden>
      <div data-content className="flex flex-col items-center">
        <svg viewBox="0 0 200 120" className="w-56">
          <path data-thread d="M10 90 C 40 90, 50 30, 90 30 S 140 90, 110 90 S 70 50, 100 40 S 160 20, 190 60" fill="none" className="stroke-terracotta" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <div className="mt-4 flex gap-3 overflow-hidden">
          {['Rang', '-o-', 'Dastakari'].map((w) => (
            <span key={w} className="overflow-hidden">
              <span data-word className={`display inline-block text-4xl ${w === '-o-' ? 'text-lilac-light' : ''}`}>{w}</span>
            </span>
          ))}
        </div>
        <p className="mt-6 font-mono text-sm tracking-[0.3em] text-cream/95"><span data-count>000</span></p>
      </div>
    </div>
  )
}
