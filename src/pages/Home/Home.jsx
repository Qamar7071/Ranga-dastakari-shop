import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Truck, BadgeCheck, PackageSearch, Mail, TrendingUp } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { Reveal } from '../../components/ui/Reveal'
import { Shelf } from '../../features/marketplace/Shelf'
import { CollectionTile } from '../../features/marketplace/CollectionTile'
import { StudioGallery } from '../../features/marketplace/StudioGallery'
import { GiftGuide } from '../../features/marketplace/GiftGuide'
import { ReviewCard } from '../../components/products/ReviewList'
import { useCatalog } from '../../context/CatalogContext'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listLatestApproved } from '../../services/reviewService'
import { HeroPhotos } from './HeroPhotos'
import { StitchPattern } from '../../components/brand/StitchPattern'
import { SampleBadge } from '../../components/ui/Badge'
import { useShopPhotos } from '../../hooks/useShopPhotos'
import { useSettings } from '../../context/SettingsContext'
import { shopPaymentShort } from '../../utils/payment'


const FACTS = [
  { icon: Truck, text: 'Cash on delivery', payment: true },
  { icon: BadgeCheck, text: 'Estimated price before you order' },
  { icon: PackageSearch, text: 'Track every step' },
]

// The steps that work today. Drawing in the Studio joins this list when it is built.
const STEPS = [
  { title: 'Choose a piece', text: 'Browse the shop and start from something you love.' },
  { title: 'Customize it', text: 'Pick colours, size and a name. The estimated price updates as you go.' },
  { title: 'Confirm the price', text: 'We confirm the final price and timing with you before work starts.' },
  { title: 'Track your order', text: 'Follow each stage from your dashboard and pay what is left when it arrives.' },
]

// py-2/-my-2 gives the link a finger-sized tap area without moving the layout.
const textLink = '-my-2 inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm font-semibold text-terracotta-dark hover:underline'

export default function Home() {
  useDocumentTitle('')
  const { products, categories, loading, error, reload } = useCatalog()
  const reviews = useAsync(() => listLatestApproved(6), [])
  const { payments } = useSettings()

  const trending = useMemo(() => [...products].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 12), [products])
  const hasGiftIdeas = useMemo(() => products.some((p) => p.occasions?.length), [products])
  // Featured products lead the hero, then the most popular ones with a photo.
  const heroPicks = useMemo(() => {
    const withPhoto = products.filter((p) => p.images?.[0]?.url)
    const rest = withPhoto.filter((p) => !p.featured).sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    return [...withPhoto.filter((p) => p.featured), ...rest].slice(0, 3)
  }, [products])
  // The custom-order band shows one of the shop's own photos that the hero is not already using.
  const { photos } = useShopPhotos()
  const bandPhoto = useMemo(() => {
    const inHero = new Set(heroPicks.map((p) => p.images[0].url))
    return photos.find((p) => !inHero.has(p.url)) || photos[0]
  }, [photos, heroPicks])
  const newest = useMemo(
    () => [...products].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 12),
    [products],
  )
  const photoByCategory = useMemo(() => {
    const m = {}
    products.forEach((p) => { if (!m[p.categoryId] && p.images?.[0]?.url) m[p.categoryId] = p.images[0].url })
    return m
  }, [products])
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
          <p className="eyebrow">Handmade crochet shop</p>
          <h1 id="hero-title" className="display mt-4 text-[2.6rem] sm:text-display-sm lg:text-display">
            Handmade with love, <span className="accent text-terracotta-dark">designed by you.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Shop handmade crochet, or customize a piece with your colours, size and name and see an estimated price before you order.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/shop" variant="accent" size="lg" iconRight={ArrowRight}>Shop now</Button>
            <Button to="/customize" variant="secondary" size="lg" icon={Sparkles}>Customize a piece</Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {FACTS.map(({ icon: Icon, text, payment }) => (
              <li key={text} className="flex items-center gap-2"><Icon className="size-4 text-terracotta" aria-hidden />{payment ? shopPaymentShort(payments) : text}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <HeroPhotos products={heroPicks} loading={loading} />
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
                      <CollectionTile category={c} count={countByCategory[c.id] || 0} fallbackImage={photoByCategory[c.id]} />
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
              icon={TrendingUp}
              emptyTitle="No products yet"
              emptyText="Products appear here as soon as they are added to the shop."
            />
          </Reveal>
        )}

        {/* Statement: one large line about the craft, over a chain-stitch pattern */}
        <section className="container-x" aria-labelledby="craft-title">
          <Reveal className="relative overflow-hidden rounded-[1.5rem] bg-chocolate px-7 py-16 text-ivory sm:px-14 sm:py-24">
            <StitchPattern className="text-ivory/[0.07]" />
            <div className="relative mx-auto max-w-3xl text-center">
              <p className="eyebrow text-terracotta-light">Made slowly, by hand</p>
              <h2 id="craft-title" className="display mt-5 text-[1.9rem] leading-[1.15] sm:text-[2.9rem]">
                Every piece begins as a single loop of yarn, and grows <span className="accent text-terracotta-light">one stitch at a time.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-ivory/80">
                Nothing here comes off a machine. Each order is crocheted by hand, so no two pieces are ever exactly alike.
              </p>
              <Link to="/about" className="mt-8 inline-flex items-center gap-2 border-b border-ivory/40 pb-1 text-sm font-semibold hover:border-ivory">
                Read our story <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </section>

        {/* How it works: a quiet, numbered list */}
        <section className="bg-cream section-y" aria-labelledby="how-title">
          <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-20">
            <Reveal>
              <p className="eyebrow">How it works</p>
              <h2 id="how-title" className="display mt-3 text-[2rem] sm:text-h1">From your idea to your door</h2>
              <p className="mt-4 max-w-sm text-muted">Every piece is crocheted by hand, one stitch at a time. This is how an order comes together.</p>
              <Button to="/customize" variant="secondary" icon={Sparkles} className="mt-7">Start with your idea</Button>
            </Reveal>
            <ol className="grid gap-x-10 sm:grid-cols-2">
              {STEPS.map(({ title, text }, i) => (
                <Reveal as="li" key={title} delay={i * 0.06} className="flex gap-5 border-t border-chocolate/15 py-7">
                  <span className="display w-8 shrink-0 text-[1.15rem] text-terracotta-dark" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="display text-h3">{title}</h3>
                    <p className="mt-2 text-sm text-muted">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Photo wall of the shop's own pieces */}
        {!error && !loading && products.length > 0 && (
          <section className="container-x" aria-labelledby="gallery-title">
            <Reveal>
              <SectionHeading
                eyebrow="From our hook"
                title="Fresh off the hook"
                description="A wall of pieces from the shop. Tap any photo to see it up close."
                id="gallery-title"
                size="md"
                className="mb-8"
                action={<Link to="/shop" className={textLink}>See the whole shop <ArrowRight className="size-4" aria-hidden /></Link>}
              />
            </Reveal>
            <StudioGallery products={products} />
          </section>
        )}

        {/* Gift guide (the owner's occasions that have products) */}
        {!error && hasGiftIdeas && (
          <section className="container-x" aria-labelledby="gifts-title">
            <Reveal>
              <SectionHeading
                eyebrow="Gift guide"
                title="A gift for every occasion"
                id="gifts-title"
                size="md"
                className="mb-8"
                action={<Link to="/gifts" className={textLink}>Open the gift finder <ArrowRight className="size-4" aria-hidden /></Link>}
              />
            </Reveal>
            <Reveal><GiftGuide products={products} /></Reveal>
          </section>
        )}

        {/* Newest pieces */}
        {!error && newest.length > 0 && (
          <Reveal>
            <Shelf id="new-title" title="New in the shop" description="The latest handmade pieces." products={newest} seeAllTo="/shop?sort=newest" />
          </Reveal>
        )}

        {/* Reviews (only real, approved reviews) */}
        {reviews.data?.length > 0 && (
          <section className="container-x" aria-labelledby="reviews-title">
            <Reveal>
              <SectionHeading eyebrow="Reviews" title="What buyers say" id="reviews-title" size="md" className="mb-8" />
            </Reveal>
            {/* A swipeable row on phones, three columns from tablets up. */}
            <ul className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
              {reviews.data.slice(0, 3).map((r, i) => (
                <Reveal as="li" key={r.id} delay={i * 0.06} className="w-[85%] shrink-0 snap-start md:w-auto">
                  <ReviewCard review={r} showProduct />
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        {/* Custom orders */}
        <section className="container-x" aria-labelledby="custom-title">
          <Reveal className="grid items-center overflow-hidden rounded-[1.5rem] bg-chocolate text-ivory lg:grid-cols-[1.1fr_1fr]">
            <div className="p-8 sm:p-12">
              <p className="eyebrow text-terracotta-light">Made for you</p>
              <h2 id="custom-title" className="display mt-3 text-[2rem] sm:text-h1">Have something special in mind?</h2>
              <p className="mt-4 max-w-md text-ivory/85">
                Choose the colours, size and name you want. Every piece is made by hand, and we confirm the price with you before we start.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button to="/customize" variant="light" icon={Sparkles}>Customize a piece</Button>
                <Button to="/contact" variant="outlineLight" icon={Mail}>Ask us</Button>
              </div>
            </div>
            <div className="relative aspect-[4/3] min-h-[260px] bg-chocolate-dark lg:aspect-auto lg:h-full">
              {bandPhoto ? (
                <>
                  <img src={bandPhoto.url} alt={bandPhoto.alt} className="h-full w-full object-cover" loading="lazy" />
                  {bandPhoto.isDemo && <SampleBadge className="absolute left-3 top-3" />}
                </>
              ) : (
                <StitchPattern className="text-ivory/10" />
              )}
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  )
}
