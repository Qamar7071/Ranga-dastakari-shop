const TONES = {
  sage: 'bg-sage-light text-[#3E4630]',
  beige: 'bg-beige text-ink',
  terracotta: 'bg-[#F3E1D8] text-terracotta-dark',
  ink: 'bg-ink text-cream',
  danger: 'bg-[#F6DCD6] text-danger',
  muted: 'bg-[#EEE9E3] text-ink-soft',
  white: 'bg-white/90 text-ink backdrop-blur',
}

export function Badge({ tone = 'beige', children, className = '', icon: Icon }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider ${TONES[tone] || TONES.beige} ${className}`}>
      {Icon && <Icon className="size-3" aria-hidden />}
      {children}
    </span>
  )
}

export function SampleBadge({ className = '' }) {
  return (
    <Badge tone="white" className={className}>
      Sample
    </Badge>
  )
}
