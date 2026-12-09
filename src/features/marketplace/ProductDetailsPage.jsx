import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingBag, Sparkles, Truck, Banknote, MapPin, Store, MessageSquareText } from 'lucide-react'
import { ColorSwatches, SizeSelector } from '../../components/products/OptionPickers'
import { WishlistButton } from '../../components/products/WishlistButton'
import { ReviewList, ReviewSummary } from '../../components/products/ReviewList'
import { CareCard } from '../../components/products/CareCard'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { Button } from '../../components/ui/Button'
import { Badge, SampleBadge } from '../../components/ui/Badge'
import { Stars } from '../../components/ui/RatingStars'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { Accordion } from '../../components/ui/Tabs'
import { PageLoader, EmptyState, Skeleton } from '../../components/ui/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useBag } from '../../context/BagContext'
import { useToast } from '../../context/ToastContext'
import { useAsync } from '../../hooks/useAsync'
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listApprovedReviews } from '../../services/reviewService'
import { estimatePrice, estimateDelivery } from '../../utils/pricing'
import { defaultSizeId, colorImageIndex, isLowStock, canBuy, productImage } from '../../utils/product'
import { formatPrice, formatRange, plural } from '../../utils/format'
import { ArtistAvatar } from '../artists/ArtistAvatar'
import { shopRating, productsOf } from '../artists/artistStats'
import { ProductGallery } from './ProductGallery'
import { Shelf } from './Shelf'
import { dispatchLabel } from './ProductCard'

/**
 * Product page. Reads from the live catalog, so a seller's change to price, photos, text
 * or availability shows here at once. Hidden or removed products show a not-found state.
 */
export default function ProductDetailsPage() {
  const { slug } = useParams()
  const { getBySlug, loading } = useCatalog()
  const product = getBySlug(slug)

  if (loading) return <PageLoader />
  if (!product) {
    return (
      <div className="container-x py-20">
        <EmptyState
          icon={ShoppingBag}
          title="We couldn't find that piece"
          description="It may have been sold out, hidden by its maker or removed."
          action={<Button to="/shop">Browse the marketplace</Button>}
        />
      </div>
    )
  }
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product }) {
  useDocumentTitle(product.name)
  const { pricing, store } = useSettings()
  const { products, categories, getArtist } = useCatalog()
  const { add } = useBag()
  const { toast } = useToast()
  const { ids: recentIds, add: addRecent } = useRecentlyViewed()
  const [sizeId, setSizeId] = useState(defaultSizeId(product))
  const [color, setColor] = useState(product.colors?.[0]?.name || '')
  const [qty, setQty] = useState(1)
  const [active, setActive] = useState(0)
  const reviews = useAsync(() => listApprovedReviews(product.id), [product.id])

  useEffect(() => { addRecent(product.id) }, [product.id, addRecent])

  // Keep choices valid if the seller edits sizes or colours while this page is open.
  useEffect(() => {
    if (sizeId && !product.sizes?.some((s) => s.id === sizeId)) setSizeId(defaultSizeId(product))
    if (color && !product.colors?.some((c) => c.name === color)) setColor(product.colors?.[0]?.name || '')
  }, [product, sizeId, color])

  const category = categories.find((c) => c.id === product.categoryId)
  const artist = product.ownerId ? getArtist(product.ownerId) : null
  const stockMax = product.availability === 'in_stock' && typeof product.stock === 'number' ? product.stock : product.maxQty || 20
  const maxQty = Math.max(1, Math.min(product.maxQty || 20, stockMax))
  const est = estimatePrice(product, { sizeId, colors: color ? [color] : [], qty }, pricing)
  const delivery = estimateDelivery(product, { qty, customized: false }, pricing)
  const buyable = canBuy(product)

  const chooseColor = (name) => {
    setColor(name)
    const idx = colorImageIndex(product, name)
    if (idx !== null) setActive(idx)
  }
  const colorHasPhoto = colorImageIndex(product, color) !== null || product.colors?.[0]?.name === color

  const fromArtist = useMemo(() => (artist ? productsOf(products, artist.id).filter((p) => p.id !== product.id) : []), [products, artist, product.id])
  const related = useMemo(
    () => products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id && (!artist || p.ownerId !== artist.id)).slice(0, 10),
    [products, product, artist],
  )
  const recent = useMemo(() => recentIds.filter((id) => id !== product.id).map((id) => products.find((p) => p.id === id)).filter(Boolean), [recentIds, products, product.id])

  const addToBag = () => {
    const size = product.sizes?.find((s) => s.id === sizeId)
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: productImage(product),
      sizeId: sizeId || null,
      sizeLabel: size?.label || '',
      color: color || null,
      qty,
      maxQty,
    })
    toast({ title: 'Added to your bag', description: `${product.name} × ${qty}` })
  }

  const readyNow = product.availability === 'in_stock'
  const story = product.story || {}

  return (
    <div>
      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { label: 'Marketplace', to: '/shop' },
            ...(category ? [{ label: category.name, to: `/shop?category=${category.slug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <div className="container-x grid gap-8 pb-16 pt-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-36 lg:self-start">
          <ProductGallery product={product} active={active} onChange={setActive} />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            {product.isDemo && <SampleBadge />}
            {!buyable && <Badge tone="muted">Sold out</Badge>}
            {isLowStock(product) && <Badge tone="accent">Only {product.stock} left</Badge>}
            {product.customizable && <Badge tone="accent" icon={Sparkles}>Customizable</Badge>}
          </div>
          <h1 className="display mt-3 text-[2rem] leading-tight sm:text-h1">{product.name}</h1>
          <p className="mt-2 text-sm text-muted">
            {artist ? <>by <Link to={`/artists/${artist.id}`} className="font-semibold text-terracotta-dark hover:underline">{artist.displayName}</Link></> : `Sold by ${store.name}`}
            {artist?.city && <> · {artist.city}</>}
          </p>
          {product.ratingCount > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm hover:underline">
              <Stars value={product.ratingAvg} size="size-4" />
              <span className="text-muted">{product.ratingAvg.toFixed(1)} · {plural(product.ratingCount, 'review')}</span>
            </a>
          )}

          <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-[1.75rem] font-semibold tracking-tight">{formatPrice(est.unitPrice)}</span>
            {product.compareAtPrice > est.unitPrice && <span className="text-lg text-muted line-through">{formatPrice(product.compareAtPrice)}</span>}
            <span className="text-sm text-muted">per piece</span>
          </p>

          <div className="mt-7 space-y-6 border-t border-line pt-6">
            {product.colors?.length > 0 && (
              <div>
                <ColorSwatches colors={product.colors} value={color} onChange={chooseColor} />
                {!colorHasPhoto && <p className="mt-2 text-xs text-muted">The photos show the original colours. Yours will be made in {color}.</p>}
              </div>
            )}
            <SizeSelector sizes={product.sizes} value={sizeId} onChange={setSizeId} priceFor={(s) => formatPrice(estimatePrice(product, { sizeId: s.id, colors: [], qty: 1 }, pricing).unitPrice)} />
            {buyable && (
              <div>
                <p className="mb-3 text-sm font-semibold">Quantity</p>
                <QuantityStepper value={qty} onChange={setQty} max={maxQty} id="qty" />
                {qty > 1 && <p className="mt-2 text-sm text-muted">Total {formatPrice(est.total)}{est.discount > 0 && ` (includes ${est.discountPercent}% bulk discount)`}</p>}
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button variant="accent" size="lg" icon={ShoppingBag} onClick={addToBag} disabled={!buyable} className="flex-1">
              {buyable ? 'Add to bag' : 'Sold out'}
            </Button>
            <WishlistButton productId={product.id} productName={product.name} withLabel />
          </div>
          {product.customizable && buyable && (
            <Button to={`/customize/${product.slug}`} variant="secondary" size="lg" icon={Sparkles} className="mt-3 w-full">
              Customize this piece
            </Button>
          )}

          <ul className="mt-7 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white text-sm">
            <li className="flex gap-3 p-4">
              <Truck className="mt-0.5 size-5 shrink-0 text-terracotta" aria-hidden />
              <span>
                <span className="block font-semibold">Estimated arrival: {formatRange(delivery.from, delivery.to)}</span>
                <span className="text-muted">
                  {readyNow ? 'Ready to ship, ' : `${dispatchLabel(product)}, `}then {pricing.shippingDays?.min ?? 2}–{pricing.shippingDays?.max ?? 4} days for delivery.
                  {qty > 1 && !readyNow ? ' Larger quantities take a little longer.' : ''}
                </span>
              </span>
            </li>
            <li className="flex gap-3 p-4">
              <Banknote className="mt-0.5 size-5 shrink-0 text-terracotta" aria-hidden />
              <span>
                <span className="block font-semibold">Pay on delivery</span>
                <span className="text-muted">No online payment. Pay cash when it arrives, or agree a bank transfer on WhatsApp.</span>
              </span>
            </li>
          </ul>

          <p className="mt-7 whitespace-pre-line leading-relaxed text-chocolate/85">{product.description}</p>

          <Accordion
            className="mt-7"
            items={[
              {
                title: 'Details & materials',
                content: (
                  <ul className="space-y-1.5">
                    {product.materials?.length > 0 && <li><strong className="text-chocolate">Materials:</strong> {product.materials.join(', ')}</li>}
                    {product.sizes?.length > 0 && <li><strong className="text-chocolate">Sizes:</strong> {product.sizes.map((s) => s.label).join(' · ')}</li>}
                    <li>
                      <strong className="text-chocolate">{readyNow ? 'Ready to ship' : 'Made to order'}:</strong>{' '}
                      {readyNow ? 'packed within 1–2 days' : `${product.makingDays?.min ?? 3}–${product.makingDays?.max ?? 6} days of handwork`}
                    </li>
                    {product.personalization?.enabled && <li><strong className="text-chocolate">Personalization:</strong> up to {product.personalization.maxChars} characters</li>}
                  </ul>
                ),
              },
              ...(story.note || story.hoursToMake || story.yarn
                ? [{
                    title: 'The handmade story',
                    open: false,
                    content: (
                      <div className="space-y-2">
                        {story.note && <p>{story.note}</p>}
                        {(story.hoursToMake || story.yarn) && (
                          <p className="text-chocolate">
                            {story.hoursToMake ? `About ${story.hoursToMake} hours of handwork` : ''}{story.hoursToMake && story.yarn ? ' · ' : ''}{story.yarn || ''}
                          </p>
                        )}
                      </div>
                    ),
                  }]
                : []),
              { title: 'Care', open: false, content: <CareCard product={product} /> },
            ]}
          />

          <SellerCard artist={artist} products={artist ? productsOf(products, artist.id) : []} storeName={store.name} />
        </div>
      </div>

      <section id="reviews" className="container-x scroll-mt-36 border-t border-line py-14" aria-labelledby="reviews-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <h2 id="reviews-title" className="display text-[1.6rem] sm:text-h2">Reviews</h2>
          <ReviewSummary avg={product.ratingAvg || 0} count={product.ratingCount || 0} />
        </div>
        {reviews.loading ? (
          <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
        ) : reviews.data?.length ? (
          <ReviewList reviews={reviews.data} />
        ) : (
          <EmptyState icon={MessageSquareText} title="No reviews yet" description="Customers can review this piece from their account once their order is delivered." />
        )}
      </section>

      <div className="space-y-16 pb-16">
        {artist && fromArtist.length > 0 && (
          <Shelf id="more-artist" title={`More from ${artist.displayName}`} products={fromArtist.slice(0, 10)} seeAllTo={`/artists/${artist.id}`} />
        )}
        {related.length > 0 && (
          <Shelf id="related" title="You may also like" description={category ? `More ${category.name.toLowerCase()} from other makers` : undefined} products={related} seeAllTo={category ? `/shop?category=${category.slug}` : '/shop'} />
        )}
        {recent.length > 0 && <Shelf id="recent" title="Recently viewed" products={recent.slice(0, 10)} />}
      </div>
    </div>
  )
}

function SellerCard({ artist, products, storeName }) {
  if (!artist) {
    return (
      <div className="mt-8 flex items-center gap-4 rounded-[var(--radius-card)] bg-cream/60 p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-terracotta-deep" aria-hidden><Store className="size-5" /></span>
        <div className="text-sm">
          <p className="font-semibold">Sold by {storeName}</p>
          <p className="text-muted">Listed and packed by the {storeName} team.</p>
        </div>
      </div>
    )
  }
  const rating = shopRating(products)
  return (
    <section aria-label="About the maker" className="mt-8 rounded-[var(--radius-card)] bg-cream/60 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <ArtistAvatar artist={artist} className="size-14 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">The maker</p>
          <p className="truncate text-lg font-semibold">{artist.displayName}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted">
            {artist.city && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{artist.city}</span>}
            <span>{plural(products.length, 'piece')}</span>
            {rating.count > 0 && <span className="inline-flex items-center gap-1"><Stars value={rating.avg} size="size-3.5" /> {rating.avg.toFixed(1)}</span>}
          </p>
        </div>
      </div>
      {artist.bio && <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-chocolate/80">{artist.bio}</p>}
      <div className="mt-4 flex items-center gap-3">
        <Button to={`/artists/${artist.id}`} variant="secondary" size="sm">Visit shop</Button>
        {artist.isDemo && <SampleBadge />}
      </div>
    </section>
  )
}

