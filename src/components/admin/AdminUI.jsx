import { Link } from 'react-router-dom'

export function AdminHeader({ title, description, actions, back }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && <Link to={back.to} className="mb-2 inline-block text-sm font-semibold muted hover:text-ink">← {back.label}</Link>}
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'white', to }) {
  const tones = { white: 'bg-white', terracotta: 'bg-terracotta-dark text-white', ink: 'bg-ink text-cream', sage: 'bg-sage-light' }
  const body = (
    <div className={`h-full rounded-[var(--radius-card)] p-5 shadow-sm ${tones[tone]}`}>
      <div className="flex items-center justify-between">
        <p className={`text-sm font-semibold ${tone === 'white' || tone === 'sage' ? 'muted' : 'opacity-90'}`}>{label}</p>
        {Icon && <Icon className="size-5 opacity-70" aria-hidden />}
      </div>
      <p className="display mt-3 text-4xl normal-case">{value}</p>
      {hint && <p className={`mt-1 text-xs ${tone === 'white' || tone === 'sage' ? 'muted' : 'opacity-90'}`}>{hint}</p>}
    </div>
  )
  return to ? <Link to={to} className="block transition-transform hover:-translate-y-0.5">{body}</Link> : body
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-[var(--radius-card)] bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Table({ head, children, empty }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] bg-white shadow-sm" data-lenis-prevent>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-beige text-xs uppercase tracking-wider text-ink-soft">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-beige">{children}</tbody>
      </table>
      {empty}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`input-base !rounded-full !py-2.5 ${className}`} />
  )
}

export function exportCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
