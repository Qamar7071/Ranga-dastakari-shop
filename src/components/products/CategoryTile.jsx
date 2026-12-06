import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export function CategoryTile({ category, count, className = '' }) {
  return (
    <Link to={`/shop?category=${category.slug}`} className={`group relative block overflow-hidden rounded-[var(--radius-card)] bg-beige ${className}`} data-cursor="Shop">
      <div data-reveal="clip" className="h-full w-full">
        <img src={category.image || '/demo/cat-blobs.webp'} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-expo)] group-hover:scale-105" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
        <div>
          {count !== undefined && <p className="text-xs font-semibold uppercase tracking-widest text-cream/95">{count} pieces</p>}
          <h3 className="display mt-1 text-3xl text-cream sm:text-4xl">{category.name}</h3>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-ink transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-5" aria-hidden />
        </span>
      </div>
    </Link>
  )
}
