/** Tabs: an underline tab bar. tabs: [{ id, label, count }] */
export function Tabs({ tabs, value, onChange, className = '', variant = 'underline' }) {
  if (variant === 'pill') {
    return (
      <div role="tablist" className={`scrollbar-none flex gap-2 overflow-x-auto ${className}`}>
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={value === t.id}
            onClick={() => onChange(t.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${value === t.id ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white text-chocolate hover:border-chocolate/40'}`}
          >
            {t.label}
            {t.count !== undefined && <span className={`ml-1.5 ${value === t.id ? 'text-ivory/80' : 'text-muted'}`}>{t.count}</span>}
          </button>
        ))}
      </div>
    )
  }
  return (
    <div role="tablist" className={`scrollbar-none flex gap-6 overflow-x-auto border-b border-line ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`-mb-px shrink-0 border-b-2 pb-3 pt-1 text-sm font-medium transition-colors ${value === t.id ? 'border-terracotta-dark text-chocolate' : 'border-transparent text-muted hover:text-chocolate'}`}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 rounded-full bg-cream px-1.5 py-0.5 text-xs text-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Accordion({ items, className = '' }) {
  return (
    <div className={`divide-y divide-line border-y border-line ${className}`}>
      {items.map((item, i) => (
        <details key={item.title} className="group py-1" open={item.open || i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {item.title}
            <span className="relative size-4" aria-hidden>
              <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 bg-chocolate" />
              <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-chocolate transition-transform group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <div className="pb-5 text-sm leading-relaxed text-muted">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
