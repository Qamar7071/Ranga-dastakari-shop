import { Link } from 'react-router-dom'

/** A number from real data with a label. Never pass made-up figures. */
export function StatCard({ label, value, hint, icon: Icon, tone = 'white', to }) {
  const tones = {
    white: 'bg-white border border-line',
    accent: 'bg-terracotta-dark text-white',
    dark: 'bg-chocolate text-ivory',
    sage: 'bg-sage-tint',
  }
  const soft = tone === 'white' || tone === 'sage'
  // "Rs 38,260": a small currency label keeps the figure on one line in narrow cards.
  const money = typeof value === 'string' && value.match(/^Rs\s?(.+)$/)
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
      <p className="display mt-3 text-[2rem] leading-tight tabular-nums [overflow-wrap:anywhere] xl:text-h1">
        {money ? <><span className="mr-1.5 font-sans text-base font-semibold opacity-80">Rs</span>{money[1]}</> : value}
      </p>
      {hint && <p className={`mt-1 text-xs ${soft ? 'text-muted' : 'opacity-90'}`}>{hint}</p>}
    </div>
  )
  return to ? <Link to={to} className="block transition-transform hover:-translate-y-0.5">{body}</Link> : body
}
