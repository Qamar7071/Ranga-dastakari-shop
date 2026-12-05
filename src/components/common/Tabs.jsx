export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div role="tablist" className={`scrollbar-none flex gap-2 overflow-x-auto ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${value === t.id ? 'bg-ink text-cream' : 'bg-white text-ink hover:bg-beige'}`}
        >
          {t.label}
          {t.count !== undefined && <span className={`ml-1.5 ${value === t.id ? 'text-cream/90' : 'muted'}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Accordion({ items, className = '' }) {
  return (
    <div className={`divide-y divide-beige-dark border-y border-beige-dark ${className}`}>
      {items.map((item, i) => (
        <details key={item.title} className="group py-1" open={item.open || i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {item.title}
            <span className="relative size-4">
              <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 bg-ink" />
              <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-ink transition-transform group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <div className="pb-5 text-sm leading-relaxed muted">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
