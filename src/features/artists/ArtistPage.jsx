import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Store, MessageSquareText, PackageOpen } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { SampleBadge } from '../../components/ui/Badge'
import { Stars } from '../../components/ui/RatingStars'
import { PageLoader, EmptyState, Skeleton } from '../../components/ui/Feedback'
import { ReviewCard } from '../../components/products/ReviewList'
import { useCatalog } from '../../context/CatalogContext'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listApprovedReviewsFor } from '../../services/reviewService'
import { formatDate, plural } from '../../utils/format'
import { ProductGrid } from '../marketplace/ProductGrid'
import { ArtistAvatar } from './ArtistAvatar'
import { shopRating, productsOf } from './artistStats'

/** A seller's public shop: banner, photo, story, rating, products and reviews. Live from the catalog. */
export default function ArtistPage() {
  const { uid } = useParams()
  const { getArtist, loading } = useCatalog()
  const artist = getArtist(uid)

  if (loading) return <PageLoader />
  if (!artist) {
    return (
      <div className="container-x py-20">
        <EmptyState icon={Store} title="This shop isn't open" description="It may not be approved yet, or it has closed." action={<Button to="/artists">See all artists</Button>} />
      </div>
    )
  }
  return <ArtistView key={artist.id} artist={artist} />
}

function ArtistView({ artist }) {
  useDocumentTitle(artist.displayName)
  const { products, categories } = useCatalog()
  const [cat, setCat] = useState('')
  const own = useMemo(() => productsOf(products, artist.id), [products, artist.id])
  const rating = shopRating(own)
  const ids = own.map((p) => p.id).sort().join(',')
  const reviews = useAsync(() => (ids ? listApprovedReviewsFor(ids.split(','), 6) : Promise.resolve([])), [ids])

  const shopCats = categories.filter((c) => own.some((p) => p.categoryId === c.id))
  const shown = cat ? own.filter((p) => p.categoryId === cat) : own
  const specialties = categories.filter((c) => artist.categories?.includes(c.slug) || artist.categories?.includes(c.id))

  return (
    <div className="pb-20">
      <div className="container-x pt-6">
        <Breadcrumbs items={[{ label: 'Artists', to: '/artists' }, { label: artist.displayName }]} />
      </div>

      <div className="container-x mt-4">
        <div className="relative h-36 overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-cream via-terracotta-tint to-cream sm:h-52 lg:h-64">
          {artist.banner?.url && <img src={artist.banner.url} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="flex flex-col gap-5 px-1 sm:flex-row sm:items-end sm:px-6">
          <ArtistAvatar artist={artist} className="relative -mt-12 size-24 border-4 border-ivory text-2xl sm:-mt-14 sm:size-28" />
          <div className="min-w-0 flex-1 sm:pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="display text-[2rem] leading-tight sm:text-h1">{artist.displayName}</h1>
              {artist.isDemo && <SampleBadge />}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              {artist.city && <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{artist.city}</span>}
              <span>{plural(own.length, 'piece')}</span>
              {rating.count > 0 ? (
                <span className="inline-flex items-center gap-1.5"><Stars value={rating.avg} size="size-4" /> {rating.avg.toFixed(1)} ({plural(rating.count, 'review')})</span>
              ) : (
                <span>No reviews yet</span>
              )}
              {artist.createdAt && <span>Selling since {formatDate(artist.createdAt, { month: 'long', year: 'numeric' })}</span>}
            </p>
          </div>
        </div>
      </div>

      <div className="container-x mt-10 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
        <aside className="space-y-7">
          {artist.bio && <p className="leading-relaxed text-chocolate/85">{artist.bio}</p>}
          {specialties.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold">Makes</h2>
              <div className="flex flex-wrap gap-2">
                {specialties.map((c) => <Chip key={c.id} as={Link} to={`/shop?category=${c.slug}`}>{c.name}</Chip>)}
              </div>
            </div>
          )}
          {artist.story && (
            <section aria-labelledby="story-title" className="rounded-[var(--radius-card)] bg-cream/60 p-5">
              <h2 id="story-title" className="mb-2 font-semibold">The story</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-chocolate/80">{artist.story}</p>
            </section>
          )}
        </aside>

        <div className="min-w-0 space-y-14">
          <section aria-labelledby="shop-title">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="shop-title" className="display text-[1.6rem] sm:text-h2">Shop</h2>
              {shopCats.length > 1 && (
                <div className="flex flex-wrap gap-2" aria-label="Filter by category">
                  <Chip selected={!cat} onClick={() => setCat('')}>All</Chip>
                  {shopCats.map((c) => <Chip key={c.id} selected={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</Chip>)}
                </div>
              )}
            </div>
            {own.length ? (
              <ProductGrid products={shown} columns={3} />
            ) : (
              <EmptyState icon={PackageOpen} title="No pieces yet" description="This maker hasn't listed anything yet. Check back soon." />
            )}
          </section>

          <section aria-labelledby="shop-reviews">
            <h2 id="shop-reviews" className="display mb-5 text-[1.6rem] sm:text-h2">Reviews</h2>
            {reviews.loading ? (
              <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
            ) : reviews.data?.length ? (
              <div className="grid gap-4 md:grid-cols-2">{reviews.data.map((r) => <ReviewCard key={r.id} review={r} showProduct />)}</div>
            ) : (
              <EmptyState icon={MessageSquareText} title="No reviews yet" description="Reviews appear here after customers receive their orders." />
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
