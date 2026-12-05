import { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductCard } from './ProductCard'
import { Skeleton } from '../common/Feedback'

export function ProductCarousel({ products, loading, title, eyebrow, action, id }) {
  const track = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = () => {
    const el = track.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(update, [products])

  const scroll = (dir) => {
    const el = track.current
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <section aria-labelledby={id} className="container-x">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h2 id={id} className="display text-4xl sm:text-5xl"><span key={title} data-reveal="lines" className="block">{title}</span></h2>
        </div>
        <div className="flex items-center gap-2">
          {action}
          <button type="button" onClick={() => scroll(-1)} disabled={edges.start} className="hidden size-11 items-center justify-center rounded-full bg-beige transition-colors hover:bg-beige-dark disabled:opacity-40 sm:flex" aria-label="Scroll left">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={edges.end} className="hidden size-11 items-center justify-center rounded-full bg-beige transition-colors hover:bg-beige-dark disabled:opacity-40 sm:flex" aria-label="Scroll right">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
      <div ref={track} onScroll={update} className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:gap-6 md:-mx-10 md:scroll-px-10 md:px-10 xl:-mx-12 xl:scroll-px-12 xl:px-12" data-lenis-prevent-wheel>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-[23.5%]">
                <Skeleton className="aspect-[4/5] rounded-[var(--radius-card)]" />
                <Skeleton className="mt-4 h-4 w-3/4" />
              </div>
            ))
          : products.map((p) => <ProductCard key={p.id} product={p} className="w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-[23.5%]" />)}
      </div>
    </section>
  )
}
