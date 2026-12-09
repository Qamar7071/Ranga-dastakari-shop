import { useMemo, useState } from 'react'
import { Search, Store } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ArtistCard } from './ArtistCard'
import { shopRating, productsOf } from './artistStats'

/** Directory of approved shops. */
export default function ArtistsPage() {
  useDocumentTitle('Artists')
  const { artists, products, loading, error, reload } = useCatalog()
  const [q, setQ] = useState('')

  const shops = useMemo(() => {
    const term = q.trim().toLowerCase()
    return artists
      .map((a) => {
        const own = productsOf(products, a.id)
        return { artist: a, own, rating: shopRating(own) }
      })
      .filter(({ artist }) => !term || `${artist.displayName} ${artist.city} ${artist.bio}`.toLowerCase().includes(term))
      .sort((a, b) => b.own.length - a.own.length || a.artist.displayName.localeCompare(b.artist.displayName))
  }, [artists, products, q])

  return (
    <div className="container-x pb-20 pt-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Artists' }]} />
      <header className="mb-8 mt-4 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="display text-[2.25rem] sm:text-h1">Meet the artists</h1>
          <p className="mt-1 max-w-xl text-muted">Independent crochet makers. Every shop is reviewed before it opens.</p>
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search artists</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or city" className="input-base !pl-10" />
        </label>
      </header>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-[var(--radius-card)]" />)}</div>
      ) : shops.length === 0 ? (
        <EmptyState icon={Store} title={q ? 'No artists match your search' : 'No shops yet'} description={q ? 'Try another name or city.' : 'Shops appear here once they are approved.'} />
      ) : (
        <>
        <h2 className="sr-only">Shops</h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map(({ artist, own, rating }) => (
            <li key={artist.id}><ArtistCard artist={artist} products={own} rating={rating} /></li>
          ))}
        </ul>
        </>
      )}
    </div>
  )
}
