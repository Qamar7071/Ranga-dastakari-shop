import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, HandHeart, Palette, Leaf, ShieldCheck, Gift } from 'lucide-react'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { Newsletter } from './Newsletter'
import { Marquee } from '../../components/common/Marquee'
import { Button } from '../../components/common/Button'
import { SectionHeading } from '../../components/common/SectionHeading'
import { ErrorState } from '../../components/common/Feedback'
import { ProductCarousel } from '../../components/products/ProductCarousel'
import { CategoryTile } from '../../components/products/CategoryTile'
import { ReviewCard } from '../../components/products/ReviewList'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useReveal } from '../../hooks/useMotion'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listLatestApproved } from '../../services/reviewService'
import { productImage, priceRange } from '../../utils/product'
import { formatPrice } from '../../utils/format'

const MARQUEE = [
  { text: 'Handmade' },
  { text: 'Personalised' },
  { text: 'رنگ و دستکاری', urdu: true },
  { text: 'Made in Pakistan' },
  { text: 'Cash on delivery' },
]

const VALUES = [
  { icon: HandHeart, title: 'Made by hand', text: 'No machines, no mass production. Every stitch is placed by a real person, so every piece is one of a kind.' },
  { icon: Palette, title: 'Your colours, your way', text: 'Choose from our palette or send a reference. We adapt the design so it feels like yours.' },
  { icon: Leaf, title: 'Gentle materials', text: 'Soft milk cotton and quality yarns that are kind to babies’ skin and last for years.' },
  { icon: ShieldCheck, title: 'Checked twice', text: 'Every piece goes through a quality check for loose ends, shape and finish before it leaves us.' },
]

export default function Home() {
  useDocumentTitle('')
  const scope = useRef(null)
  const { products, categories, loading, error, reload } = useCatalog()
  const { occasions } = useSettings()
  const reviews = useAsync(() => listLatestApproved(6), [])
  useReveal(scope, [loading, reviews.loading])

  const featured = useMemo(() => {
    const f = products.filter((p) => p.featured)
    return (f.length >= 4 ? f : [...f, ...products.filter((p) => !p.featured)]).sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 10)
  }, [products])
  const customizable = useMemo(() => products.filter((p) => p.customizable && p.personalization?.enabled).slice(0, 3), [products])
  const countByCategory = useMemo(() => {
    const m = {}
    products.forEach((p) => { m[p.categoryId] = (m[p.categoryId] || 0) + 1 })
    return m
  }, [products])
  const { pricing } = useSettings()

  const bento = ['col-span-2 row-span-2', '', '', 'col-span-2', 'col-span-2', 'col-span-2']

  return (
    <div ref={scope}>
      <Hero />

      <div className="border-y border-ink/10 bg-beige py-5 text-ink">
        <Marquee items={MARQUEE} />
      </div>

      <div className="space-y-24 pt-20 sm:space-y-32 sm:pt-24">
        {error ? (
          <div className="container-x"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <ProductCarousel
            id="featured-title"
            eyebrow="Featured"
            title="Loved right now"
            products={featured}
            loading={loading}
            action={<Link to="/shop" className="mr-2 hidden text-sm font-semibold underline-offset-4 hover:underline sm:inline">Shop all</Link>}
          />
        )}

        {categories.length > 0 && (
          <section className="container-x" aria-labelledby="collections-title">
            <SectionHeading eyebrow="Popular categories" title="Shop by" id="collections-title" accent="collection" className="mb-10" action={<Button to="/shop" variant="outline" iconRight={ArrowRight}>View all</Button>} />
            <div className="grid auto-rows-[200px] grid-cols-2 gap-4 sm:auto-rows-[260px] lg:grid-cols-4 lg:gap-5">
              {categories.slice(0, 6).map((c, i) => (
                <CategoryTile key={c.id} category={c} count={countByCategory[c.id] || 0} className={bento[i] || ''} />
              ))}
            </div>
          </section>
        )}

        <HowItWorks />

        <section className="container-x" aria-labelledby="gifts-title">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative">
              <div data-reveal="clip" className="image-bed aspect-[4/5] max-h-[640px] w-full">
                <img src="/demo/name-garland.webp" alt="Pastel crochet name garland" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="absolute -bottom-6 -right-2 hidden w-44 rotate-3 overflow-hidden rounded-2xl ring-4 ring-cream sm:block" data-speed="0.3">
                <img src="/demo/name-keychains.webp" alt="Crochet name keychains" className="h-full w-full object-cover" loading="lazy" />
              </div>
            </div>
            <div>
              <SectionHeading eyebrow="Personalised gifts" title="Gifts with their" id="gifts-title" accent="name on it" description="Name garlands, sweaters, keychains and bouquets with a handwritten tag. Tell us the name, pick the colours, and we will stitch it in." />
              <ul className="mt-8 divide-y divide-beige-dark border-y border-beige-dark" data-reveal="stagger">
                {customizable.map((p) => (
                  <li key={p.id}>
                    <Link to={`/customize/${p.slug}`} className="group flex items-center gap-4 py-4">
                      <img src={productImage(p)} alt="" className="size-16 rounded-2xl object-cover" loading="lazy" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-sm muted">From {formatPrice(priceRange(p, pricing).min)}</span>
                      </span>
                      <span className="flex items-center gap-1 text-sm font-semibold text-terracotta-dark">Personalise <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-2" data-reveal="fade">
                {occasions.slice(0, 6).map((o) => (
                  <Link key={o.id} to={`/gifts/${o.id}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold hover:bg-beige">{o.label}</Link>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3" data-reveal="fade">
                <Button to="/customize" icon={Gift}>Design a gift</Button>
                <Button to="/gifts" variant="outline">Open Gift Finder</Button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-beige py-20 sm:py-28" aria-labelledby="why-title">
          <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <div>
              <SectionHeading eyebrow="Why choose handmade" title="Made slowly," id="why-title" accent="made to last" />
              <div data-reveal="clip" className="mt-10 aspect-[4/5] max-w-md overflow-hidden rounded-[var(--radius-card)]">
                <img src="/demo/landscape-wall-art.webp" alt="Crochet landscape wall art with sunflowers" className="h-full w-full object-cover" loading="lazy" />
              </div>
            </div>
            <ul className="grid content-center gap-x-10 gap-y-12 sm:grid-cols-2" data-reveal="stagger">
              {VALUES.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="flex size-14 items-center justify-center rounded-full bg-cream text-terracotta-dark"><Icon className="size-6" aria-hidden /></span>
                  <h3 className="display mt-5 text-3xl">{title}</h3>
                  <p className="mt-2 leading-relaxed muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {reviews.data?.length > 0 && (
          <section className="container-x" aria-labelledby="reviews-title">
            <SectionHeading eyebrow="Customer reviews" title="Loved by" id="reviews-title" accent="our customers" className="mb-10" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
              {reviews.data.slice(0, 3).map((r) => (
                <ReviewCard key={r.id} review={r} showProduct />
              ))}
            </div>
          </section>
        )}

        <section className="container-x" aria-labelledby="story-title">
          <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-white lg:grid-cols-2">
            <div data-reveal="clip" className="aspect-square h-full w-full lg:aspect-auto lg:min-h-[560px]">
              <img src="/demo/freeform-mandala-process.webp" alt="Freeform crochet mandala with yarn, hook and scissors" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="px-6 pb-12 lg:px-4 lg:py-12 lg:pr-14">
              <SectionHeading eyebrow="Our story" title="Behind the" id="story-title" accent="stitches" size="md" />
              <p className="mt-6 leading-relaxed muted" data-reveal="fade">
                Rang-o-Dastakari started with one hook, a basket of yarn and a love for colour. <em>Rang</em> means colour, and <em>dastakari</em> means handcraft.
                We make pieces that carry a story: a frock for a first Eid, a name garland for a nursery, a bouquet that never wilts.
              </p>
              <p className="mt-4 leading-relaxed muted" data-reveal="fade">
                Every order is planned with you, made by hand and checked twice before it is packed.
              </p>
              <Button to="/about" variant="outline" className="mt-8" iconRight={ArrowRight}>Read our story</Button>
            </div>
          </div>
        </section>

        <Newsletter />
      </div>
    </div>
  )
}
