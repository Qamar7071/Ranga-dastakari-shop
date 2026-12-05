import { ProductCard } from './ProductCard'
import { Skeleton } from '../common/Feedback'

export function ProductGrid({ products, loading, skeletons = 8, className = '' }) {
  const grid = `grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4 ${className}`
  if (loading) {
    return (
      <div className={grid} aria-busy="true">
        {Array.from({ length: skeletons }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[4/5] rounded-[var(--radius-card)]" />
            <Skeleton className="mt-4 h-4 w-3/4" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className={grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
