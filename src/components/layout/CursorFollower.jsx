import { useEffect, useRef, useState } from 'react'
import { gsap, hasFinePointer, prefersReducedMotion } from '../../hooks/useMotion'

/** A "View" bubble that follows the pointer over elements marked data-cursor. Desktop only. */
export function CursorFollower() {
  const ref = useRef(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion())

  useEffect(() => {
    if (!enabled) return undefined
    const el = ref.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
      const target = e.target.closest?.('[data-cursor]')
      setLabel(target ? target.getAttribute('data-cursor') : '')
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={ref} className="pointer-events-none fixed left-0 top-0 z-[60]" aria-hidden>
      <div className={`flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink/90 text-xs font-semibold uppercase tracking-widest text-cream transition-[transform,opacity] duration-300 ease-[var(--ease-expo)] ${label ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
        {label}
      </div>
    </div>
  )
}
