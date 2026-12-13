import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductCard } from './ProductCard'
import { Skeleton, EmptyState } from '../../components/ui/Feedback'

/** A horizontal shelf of products with a heading, a "see all" link and scroll buttons. */
export function Shelf({ id, title, description, products, loading, seeAllTo, emptyTitle = 'Nothing here yet', emptyText, icon }) {
  const track = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = () => {
    const el = track.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(update, [products])
  const scroll = (dir) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })
  const arrow = 'hidden size-10 items-center justify-center rounded-full border border-line bg-white transition-colors hover:border-chocolate/40 disabled:opacity-40 sm:flex'
  const card = 'w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-4*1.25rem)/5)]'

  return (
    <section aria-labelledby={id} className="container-x">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id={id} className="display text-[1.6rem] sm:text-h2">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {seeAllTo && (
            <Link to={seeAllTo} className="-my-2 mr-1 inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm font-semibold text-terracotta-dark hover:underline">
              See all <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
          {products?.length > 4 && (
            <>
              <button type="button" onClick={() => scroll(-1)} disabled={edges.start} className={arrow} aria-label={`Scroll ${title} left`}><ChevronLeft className="size-5" /></button>
              <button type="button" onClick={() => scroll(1)} disabled={edges.end} className={arrow} aria-label={`Scroll ${title} right`}><ChevronRight className="size-5" /></button>
            </>
          )}
        </div>
      </div>
      {!loading && !products?.length ? (
        <EmptyState icon={icon} title={emptyTitle} description={emptyText} />
      ) : (
        <div ref={track} onScroll={update} className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:gap-5 md:-mx-8 md:scroll-px-8 md:px-8 lg:-mx-2 lg:scroll-px-2 lg:px-2">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={card}>
                  <Skeleton className="aspect-square rounded-[var(--radius-card)]" />
                  <Skeleton className="mt-3 h-4 w-4/5" />
                  <Skeleton className="mt-2 h-4 w-1/3" />
                </div>
              ))
            : products.map((p) => <ProductCard key={p.id} product={p} className={card} />)}
        </div>
      )}
    </section>
  )
}
