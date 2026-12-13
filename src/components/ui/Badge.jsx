/**
 * Badge: a small, non-interactive label ("Customizable", "Handmade", "Sold out").
 * Order status chips live in components/orders/StatusBadge and use the status colours.
 */
const TONES = {
  neutral: 'bg-cream text-chocolate',
  accent: 'bg-terracotta-tint text-terracotta-deep',
  sage: 'bg-sage-tint text-[#3A5235]',
  dark: 'bg-chocolate text-ivory',
  white: 'bg-white/95 text-chocolate shadow-soft',
  danger: 'bg-status-red text-status-red-ink',
  muted: 'bg-line/60 text-muted',
  amber: 'bg-status-amber text-status-amber-ink',
  green: 'bg-status-green text-status-green-ink',
  blue: 'bg-status-blue text-status-blue-ink',
}

export function Badge({ tone = 'neutral', children, className = '', icon: Icon }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}>
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  )
}

/** Marks demo inventory so it is never mistaken for real stock. White on photos; `onSurface` on cards. */
export function SampleBadge({ className = '', onSurface = false }) {
  return (
    <Badge tone={onSurface ? 'neutral' : 'white'} className={className}>
      Sample
    </Badge>
  )
}
