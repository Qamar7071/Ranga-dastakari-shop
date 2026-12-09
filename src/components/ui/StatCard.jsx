import { Link } from 'react-router-dom'

/** A number from real data with a label. Never pass made-up figures. */
export function StatCard({ label, value, hint, icon: Icon, tone = 'white', to }) {
  const tones = {
    white: 'bg-white border border-line',
    accent: 'bg-terracotta-dark text-white',
    dark: 'bg-chocolate text-ivory',
    sage: 'bg-sage-tint',
  }
  tones.rose = tones.accent
  tones.ink = tones.dark
  const soft = tone === 'white' || tone === 'sage'
  const body = (
    <div className={`h-full rounded-[var(--radius-card)] p-5 shadow-soft ${tones[tone] || tones.white}`}>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm font-medium ${soft ? 'text-muted' : 'opacity-90'}`}>{label}</p>
        {Icon && (
          <span className={`flex size-9 items-center justify-center rounded-xl ${soft ? 'bg-cream text-terracotta-dark' : 'bg-white/15'}`}>
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      <p className="display mt-3 text-h1">{value}</p>
      {hint && <p className={`mt-1 text-xs ${soft ? 'text-muted' : 'opacity-90'}`}>{hint}</p>}
    </div>
  )
  return to ? <Link to={to} className="block transition-transform hover:-translate-y-0.5">{body}</Link> : body
}
