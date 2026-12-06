import { Link } from 'react-router-dom'

export function YarnMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="15" className="fill-terracotta" />
      <path d="M8 15c7 4 17 4 24 0M6.5 22c8 5 19 5 27 0M13 7.5c6 6 7 17 3 25M24 6.5c-3 7-2 18 4 25" fill="none" className="stroke-cream" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M33 30c3 2 4 5 2 7" fill="none" className="stroke-terracotta" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ light = false, className = '', compact = false, stacked = false }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Rang-o-Dastakari home">
      <YarnMark className="size-9 shrink-0 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:rotate-[200deg]" />
      <span className="flex flex-col leading-none">
        <span className={`display ${stacked ? '' : 'whitespace-nowrap'} text-[1.2rem] tracking-[0.02em] sm:text-[1.35rem] ${light ? 'text-cream' : 'text-ink'}`}>
          Rang<span className="text-terracotta">-o-</span>Dastakari
        </span>
        {!compact && (
          <span lang="ur" dir="rtl" className={`mt-0.5 self-start font-serif text-[0.78rem] not-italic ${light ? 'text-cream/95' : 'text-ink-soft'}`}>
            رنگ و دستکاری
          </span>
        )}
      </span>
    </Link>
  )
}
