import { Link } from 'react-router-dom'

/** A ball of yarn with a loose end: the Rang-o-Dastakari mark. */
export function YarnMark({ className = 'size-8', light = false }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="19" cy="19" r="14" className={light ? 'fill-ivory' : 'fill-terracotta'} />
      <path
        d="M8.5 14.5c6 3.2 15 3.2 21 0M7 21c7 4 17 4 24 0M13.5 7c5 6 6 16 2.5 24M23.5 6.5c-2.5 6.5-1.8 16.5 3.5 23.5"
        fill="none"
        className={light ? 'stroke-chocolate' : 'stroke-ivory'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M31 28.5c3.5 1.5 4.5 5 2.5 7.5" fill="none" className={light ? 'stroke-ivory' : 'stroke-terracotta'} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ light = false, className = '', compact = false, small = false }) {
  // small: for narrow places such as the dashboard sidebar, where the full name must still fit.
  const textSize = small ? 'text-[1.05rem]' : 'text-[0.95rem] min-[360px]:text-[1.2rem] sm:text-[1.35rem]'
  return (
    <Link to="/" className={`group inline-flex items-center gap-2 ${className}`} aria-label="Rang-o-Dastakari home">
      <YarnMark light={light} className="size-8 shrink-0 transition-transform duration-500 group-hover:rotate-[-12deg]" />
      {!compact && (
        <span className={`whitespace-nowrap font-display ${textSize} font-semibold leading-none tracking-[0.01em] ${light ? 'text-ivory' : 'text-chocolate'}`}>
          Rang<span className={light ? 'text-terracotta-light' : 'text-terracotta-dark'}>-o-</span>Dastakari
        </span>
      )}
    </Link>
  )
}
