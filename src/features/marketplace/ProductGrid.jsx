import { ProductCard } from './ProductCard'
import { Skeleton } from '../../components/ui/Feedback'

/** Responsive grid of product cards, with skeletons while loading. columns: 3 or 4 on wide screens. */
export function ProductGrid({ products, loading, skeletons = 8, columns = 4, className = '' }) {
  const grid = `grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 ${columns === 4 ? 'xl:grid-cols-4' : ''} ${className}`
  if (loading) {
    return (
      <div className={grid} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletons }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-square rounded-[var(--radius-card)]" />
            <Skeleton className="mt-3 h-4 w-4/5" />
            <Skeleton className="mt-2 h-4 w-1/3" />
          </div>
        ))}
      </div>
    )
  }
  return (
    <ul className={grid}>
      {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
    </ul>
  )
}
