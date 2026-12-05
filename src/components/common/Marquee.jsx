export function Marquee({ items = [], className = '' }) {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-10">
          <span className={t.urdu ? 'font-serif text-2xl normal-case sm:text-3xl' : 'display text-3xl sm:text-5xl'} lang={t.urdu ? 'ur' : undefined} dir={t.urdu ? 'rtl' : undefined}>
            {t.text}
          </span>
          <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-terracotta" aria-hidden>
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M5 9c4 2 10 2 14 0M5 14c4 2.5 10 2.5 14 0" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`relative flex overflow-hidden whitespace-nowrap ${className}`} aria-hidden>
      <div className="flex animate-marquee motion-reduce:animate-none">
        {row}
        {row}
      </div>
    </div>
  )
}
