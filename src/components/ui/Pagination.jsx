import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Page numbers with previous/next. Shows first, last and a window around the current page. */
export function Pagination({ page, pageCount, onChange, className = '' }) {
  if (pageCount <= 1) return null
  const pages = []
  for (let p = 1; p <= pageCount; p++) {
    if (p === 1 || p === pageCount || Math.abs(p - page) <= 1) pages.push(p)
    else if (pages[pages.length - 1] !== '…') pages.push('…')
  }
  const btn = 'flex size-10 items-center justify-center rounded-full text-sm font-medium transition-colors'
  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-1 ${className}`}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} className={`${btn} hover:bg-cream disabled:opacity-40`} aria-label="Previous page">
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-muted" aria-hidden>…</span>
        ) : (
          <button key={p} type="button" onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined} className={`${btn} ${p === page ? 'bg-chocolate text-ivory' : 'hover:bg-cream'}`}>
            {p}
          </button>
        ),
      )}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= pageCount} className={`${btn} hover:bg-cream disabled:opacity-40`} aria-label="Next page">
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </nav>
  )
}
