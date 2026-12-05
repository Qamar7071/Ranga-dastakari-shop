// Simple social glyphs (lucide-react no longer ships brand icons).
const base = { width: 24, height: 24, viewBox: '0 0 24 24', 'aria-hidden': true }

export function InstagramIcon({ className = 'size-5', ...rest }) {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}

export function FacebookIcon({ className = 'size-5', ...rest }) {
  return (
    <svg {...base} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

export function TikTokIcon({ className = 'size-5', ...rest }) {
  return (
    <svg {...base} fill="currentColor" className={className} {...rest}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.4-2.47V9.68a5.66 5.66 0 0 0-.8-.06 5.7 5.7 0 0 0-5.7 5.7A5.7 5.7 0 0 0 9.86 21a5.7 5.7 0 0 0 5.69-5.7V9.01a7.33 7.33 0 0 0 4.28 1.37V7.32a4.27 4.27 0 0 1-3.23-1.5Z" />
    </svg>
  )
}
