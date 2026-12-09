import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Truck, BadgeCheck, PackageSearch, MousePointerClick, Palette, MessageCircle, Package, Store, Star } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { Reveal } from '../../components/ui/Reveal'
import { Shelf } from '../../features/marketplace/Shelf'
import { CollectionTile } from '../../features/marketplace/CollectionTile'
import { ReviewCard } from '../../components/products/ReviewList'
import { useCatalog } from '../../context/CatalogContext'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listLatestApproved } from '../../services/reviewService'
import { ArtistCard } from '../../features/artists/ArtistCard'
import { productsOf } from '../../features/artists/artistStats'

const HERO_PHOTOS = [
  { src: '/demo/sunflower-pot.webp', alt: 'Crochet sunflower in a small pot', className: 'row-span-2' },
  { src: '/demo/lilac-bow-frock.webp', alt: 'Lilac crochet baby frock on a hanger', className: 'aspect-square' },
  { src: '/demo/amigurumi-bears.webp', alt: 'Two crochet amigurumi bears', className: 'aspect-square' },
]

const FACTS = [
  { icon: Truck, text: 'Cash on delivery' },
  { icon: BadgeCheck, text: 'Estimated price before you order' },
  { icon: PackageSearch, text: 'Track every step' },
]

// The steps that work today. Drawing in the Studio and artist matching join this list when they are built.
const STEPS = [
  { icon: MousePointerClick, title: 'Choose a piece', text: 'Browse the marketplace and start from something you love.' },
  { icon: Palette, title: 'Customize it', text: 'Pick colours, size and a name. The estimated price updates as you go.' },
  { icon: MessageCircle, title: 'Confirm the price', text: 'The maker confirms the final price and timing with you before work starts.' },
  { icon: Package, title: 'Track your order', text: 'Follow each stage from your dashboard and pay cash when it arrives.' },
]

export default function Home() {
  useDocumentTitle('')
  const { products, artists, categories, loading, error, reload } = useCatalog()
  const reviews = useAsync(() => listLatestApproved(6), [])

  const trending = useMemo(() => [...products].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 12), [products])
  const madeToOrder = useMemo(() => products.filter((p) => p.customizable).slice(0, 12), [products])
  const fromArtists = useMemo(
    () => products.filter((p) => p.ownerId).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 12),
    [products],
  )
  const featuredShops = useMemo(
    () => artists.map((a) => ({ artist: a, own: productsOf(products, a.id) })).filter((s) => s.own.length).sort((a, b) => b.own.length - a.own.length).slice(0, 3),
    [artists, products],
  )
  const countByCategory = useMemo(() => {
    const m = {}
    products.forEach((p) => { m[p.categoryId] = (m[p.categoryId] || 0) + 1 })
    return m
  }, [products])

  return (
    <div>
      {/* Hero */}
      <section className="container-x grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-16" aria-labelledby="hero-title">
        <Reveal>
          <p className="eyebrow">Handmade crochet marketplace</p>
          <h1 id="hero-title" className="display mt-4 text-[2.6rem] sm:text-display-sm lg:text-display">
            Imagine it. Draw it. Customize it. <span className="accent text-terracotta-dark">Crochet it.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Shop handmade crochet, or customize a piece with your colours, size and name and see an estimated price before you order.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/shop" variant="accent" size="lg" iconRight={ArrowRight}>Explore Marketplace</Button>
            <Button to="/customize" variant="secondary" size="lg" icon={Sparkles}>Customize a piece</Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {FACTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2"><Icon className="size-4 text-terracotta" aria-hidden />{text}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="grid grid-cols-2 gap-3 sm:gap-4">
          {HERO_PHOTOS.map((p, i) => (
            <div key={p.src} className={`image-bed shadow-soft ${p.className}`}>
              <img src={p.src} alt={p.alt} className="h-full w-full object-cover" fetchPriority={i === 0 ? 'high' : undefined} />
            </div>
          ))}
        </Reveal>
      </section>

      <div className="space-y-20 lg:space-y-28">
        {/* Collections */}
        {(loading || categories.length > 0) && (
          <section className="container-x" aria-labelledby="collections-title">
            <Reveal>
              <SectionHeading eyebrow="Collections" title="Shop by collection" id="collections-title" size="md" className="mb-8" />
            </Reveal>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <div key={i}><Skeleton className="aspect-[4/5] rounded-[var(--radius-card)]" /><Skeleton className="mt-3 h-4 w-2/3" /></div>)
                : categories.slice(0, 6).map((c, i) => (
                    <Reveal key={c.id} delay={i * 0.05}>
                      <CollectionTile category={c} count={countByCategory[c.id] || 0} />
                    </Reveal>
                  ))}
            </div>
          </section>
        )}

        {/* Trending */}
        {error ? (
          <div className="container-x"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <Reveal>
            <Shelf
              id="trending-title"
              title="Trending handmade"
              description="The pieces people are loving right now."
              products={trending}
              loading={loading}
              seeAllTo="/shop"
              icon={Store}
              emptyTitle="No products yet"
              emptyText="Products appear here as soon as they are added to the marketplace."
            />
          </Reveal>
        )}

        {/* How it works */}
        <section className="bg-cream section-y" aria-labelledby="how-title">
          <div className="container-x">
            <Reveal>
              <SectionHeading eyebrow="How CROCHÉA works" title="From your idea to your door" id="how-title" align="center" className="mb-12" />
            </Reveal>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <Reveal as="li" key={title} delay={i * 0.06} className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-terracotta-tint text-terracotta-dark"><Icon className="size-5" aria-hidden /></span>
                    <span className="display text-h2 text-line" aria-hidden>{i + 1}</span>
                  </div>
                  <h3 className="display mt-6 text-h3">{title}</h3>
                  <p className="mt-2 text-sm text-muted">{text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Made to order */}
        {!error && (
          <Reveal>
            <Shelf
              id="made-to-order-title"
              title="Made to order, made for you"
              description="Pieces you can customize with your colours, size and name."
              products={madeToOrder}
              loading={loading}
              seeAllTo="/shop?custom=1"
              icon={Palette}
              emptyTitle="No customizable pieces yet"
              emptyText="Customizable products show up here once they are listed."
            />
          </Reveal>
        )}

        {/* New from artists */}
        {!error && fromArtists.length > 0 && (
          <Reveal>
            <Shelf id="new-artists-title" title="New from the artists" description="Fresh listings from independent makers." products={fromArtists} seeAllTo="/shop?sort=newest" />
          </Reveal>
        )}

        {/* Meet the artists */}
        {featuredShops.length > 0 && (
          <section className="container-x" aria-labelledby="artists-title">
            <Reveal className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 id="artists-title" className="display text-[1.6rem] sm:text-h2">Meet the artists</h2>
                <p className="mt-1 text-sm text-muted">Every shop is reviewed before it opens.</p>
              </div>
              <Link to="/artists" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-terracotta-dark hover:underline">
                All artists <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Reveal>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredShops.map(({ artist, own }, i) => (
                <Reveal as="li" key={artist.id} delay={i * 0.06}><ArtistCard artist={artist} products={own} /></Reveal>
              ))}
            </ul>
          </section>
        )}

        {/* Reviews (only real, approved reviews) */}
        {reviews.data?.length > 0 && (
          <section className="container-x" aria-labelledby="reviews-title">
            <Reveal>
              <SectionHeading eyebrow="Reviews" title="What buyers say" id="reviews-title" size="md" className="mb-8" />
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {reviews.data.slice(0, 3).map((r, i) => (
                <Reveal key={r.id} delay={i * 0.06}><ReviewCard review={r} showProduct /></Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Sell on CROCHÉA */}
        <section className="container-x" aria-labelledby="sell-title">
          <Reveal className="grid items-center overflow-hidden rounded-[1.5rem] bg-chocolate text-ivory lg:grid-cols-[1.1fr_1fr]">
            <div className="p-8 sm:p-12">
              <p className="eyebrow !text-[#E9B7A3]">For crochet artists</p>
              <h2 id="sell-title" className="display mt-3 text-[2rem] sm:text-h1">Turn your stitches into a shop</h2>
              <p className="mt-4 max-w-md text-ivory/85">
                Apply as a seller and tell buyers about your work. Every seller is reviewed by our team before their shop goes live.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button to="/register?role=seller" variant="light" iconRight={ArrowRight}>Apply to sell</Button>
                <Button to="/about" variant="outlineLight" icon={Star}>About CROCHÉA</Button>
              </div>
            </div>
            <div className="h-full min-h-[260px]">
              <img src="/demo/freeform-mandala-process.webp" alt="Freeform crochet mandala with yarn, hook and scissors" className="h-full w-full object-cover" loading="lazy" />
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  )
}
