import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingBag, Sparkles, Truck, Clock, Package, ChevronRight } from 'lucide-react'
import { ProductGallery } from '../../components/products/ProductGallery'
import { ColorSwatches, SizeSelector } from '../../components/products/OptionPickers'
import { WishlistButton } from '../../components/products/WishlistButton'
import { ReviewList, ReviewSummary } from '../../components/products/ReviewList'
import { CareCard } from '../../components/products/CareCard'
import { ProductCarousel } from '../../components/products/ProductCarousel'
import { Button } from '../../components/common/Button'
import { Badge, SampleBadge } from '../../components/common/Badge'
import { Stars } from '../../components/common/Rating'
import { QuantityStepper } from '../../components/common/QuantityStepper'
import { Accordion } from '../../components/common/Tabs'
import { PageLoader, EmptyState, Notice } from '../../components/common/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useBag } from '../../context/BagContext'
import { useToast } from '../../context/ToastContext'
import { useAsync } from '../../hooks/useAsync'
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useReveal } from '../../hooks/useMotion'
import { listApprovedReviews } from '../../services/reviewService'
import { getProductBySlug } from '../../services/productService'
import { estimatePrice, estimateDelivery } from '../../utils/pricing'
import { defaultSizeId, colorImageIndex, isLowStock, canBuy, productImage } from '../../utils/product'
import { formatPrice, formatRange } from '../../utils/format'
import { AVAILABILITY } from '../../utils/constants'

export default function ProductDetails() {
  const { slug } = useParams()
  const catalog = useCatalog()
  const fromCatalog = catalog.getBySlug(slug)
  const fallback = useAsync(() => (fromCatalog || catalog.loading ? Promise.resolve(null) : getProductBySlug(slug)), [slug, catalog.loading, !!fromCatalog])
  const product = fromCatalog || fallback.data
  const loading = catalog.loading || (!fromCatalog && fallback.loading)

  if (loading) return <PageLoader />
  if (!product) {
    return (
      <div className="container-x py-20">
        <EmptyState title="We couldn't find that piece" description="It may have sold out or been removed. Have a look at the rest of the shop." action={<Button to="/shop">Back to shop</Button>} />
      </div>
    )
  }
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product }) {
  useDocumentTitle(product.name)
  const { pricing } = useSettings()
  const { products, categoryName } = useCatalog()
  const { add } = useBag()
  const { toast } = useToast()
  const { ids: recentIds, add: addRecent } = useRecentlyViewed()
  const scope = useRef(null)
  const [sizeId, setSizeId] = useState(defaultSizeId(product))
  const [color, setColor] = useState(product.colors?.[0]?.name || '')
  const [qty, setQty] = useState(1)
  const [active, setActive] = useState(0)
  const reviews = useAsync(() => listApprovedReviews(product.id), [product.id])
  useReveal(scope, [reviews.loading])

  useEffect(() => { addRecent(product.id) }, [product.id, addRecent])

  const stockMax = product.availability === 'in_stock' && typeof product.stock === 'number' ? product.stock : product.maxQty || 20
  const maxQty = Math.max(1, Math.min(product.maxQty || 20, stockMax))
  const est = estimatePrice(product, { sizeId, colors: color ? [color] : [], qty }, pricing)
  const delivery = estimateDelivery(product, { qty, customized: false }, pricing)
  const chooseColor = (name) => {
    setColor(name)
    const idx = colorImageIndex(product, name)
    if (idx !== null) setActive(idx)
  }
  const colorHasPhoto = colorImageIndex(product, color) !== null || (product.colors?.[0]?.name === color)

  const related = useMemo(() => products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 8), [products, product])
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

  const availability = AVAILABILITY[product.availability] || AVAILABILITY.made_to_order
  const story = product.story || {}

  return (
    <div ref={scope}>
      <div className="container-x pt-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm muted">
          <Link to="/shop" className="hover:text-ink">Shop</Link>
          <ChevronRight className="size-3.5" />
          <Link to={`/shop?category=${catalogSlug(products, product)}`} className="hover:text-ink">{product.categoryName || categoryName(product.categoryId)}</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-ink" aria-current="page">{product.name}</span>
        </nav>
      </div>

      <div className="container-x grid gap-10 pb-16 pt-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery product={product} active={active} onChange={setActive} />
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {product.isDemo && <SampleBadge className="!bg-beige" />}
            <Badge tone={availability.tone}>{availability.label}</Badge>
            {isLowStock(product) && <Badge tone="terracotta">Only {product.stock} left</Badge>}
            {product.customizable && <Badge tone="ink" icon={Sparkles}>Customisable</Badge>}
          </div>
          <h1 className="display mt-4 text-5xl sm:text-6xl">{product.name}</h1>
          <p className="mt-2 muted">{product.categoryName}</p>
          {product.ratingCount > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm">
              <Stars value={product.ratingAvg} /> <span className="muted">{product.ratingAvg.toFixed(1)} · {product.ratingCount} {product.ratingCount === 1 ? "review" : "reviews"}</span>
            </a>
          )}
          <p className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatPrice(est.unitPrice)}</span>
            {product.compareAtPrice > est.unitPrice && <span className="text-lg muted line-through">{formatPrice(product.compareAtPrice)}</span>}
            <span className="text-sm muted">per piece</span>
          </p>
          <p className="mt-5 leading-relaxed muted">{product.description}</p>

          <div className="mt-8 space-y-7 border-t border-beige-dark pt-7">
            {product.colors?.length > 0 && (
              <div>
                <ColorSwatches colors={product.colors} value={color} onChange={chooseColor} />
                {!colorHasPhoto && <p className="mt-2 text-xs muted">Photo shows the original colours. Yours will be made in {color}.</p>}
              </div>
            )}
            <SizeSelector sizes={product.sizes} value={sizeId} onChange={setSizeId} priceFor={(s) => formatPrice(estimatePrice(product, { sizeId: s.id, colors: [], qty: 1 }, pricing).unitPrice)} />
            <div>
              <p className="mb-3 text-sm font-semibold">Quantity</p>
              <QuantityStepper value={qty} onChange={setQty} max={maxQty} id="qty" />
              {qty > 1 && <p className="mt-2 text-sm muted">Total {formatPrice(est.total)}{est.discount > 0 && ` (includes ${est.discountPercent}% bulk discount)`}</p>}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" icon={ShoppingBag} onClick={addToBag} disabled={!canBuy(product)} className="flex-1">
              {canBuy(product) ? 'Add to bag' : 'Sold out'}
            </Button>
            <WishlistButton productId={product.id} productName={product.name} withLabel />
          </div>
          {product.customizable && (
            <Button to={`/customize/${product.slug}`} variant="secondary" size="lg" icon={Sparkles} className="mt-3 w-full">
              Customise this piece
            </Button>
          )}

          <ul className="mt-8 grid gap-3 rounded-[var(--radius-card)] bg-white p-5 text-sm sm:grid-cols-3">
            <li className="flex gap-2.5"><Truck className="size-5 shrink-0 text-terracotta-dark" aria-hidden /><span><span className="block font-semibold">Estimated delivery</span><span className="muted">{formatRange(delivery.from, delivery.to)}</span></span></li>
            <li className="flex gap-2.5"><Clock className="size-5 shrink-0 text-terracotta-dark" aria-hidden /><span><span className="block font-semibold">{product.availability === 'in_stock' ? 'Ready to ship' : 'Making time'}</span><span className="muted">{product.availability === 'in_stock' ? '1–2 days' : `${product.makingDays?.min}–${product.makingDays?.max} days`}</span></span></li>
            <li className="flex gap-2.5"><Package className="size-5 shrink-0 text-terracotta-dark" aria-hidden /><span><span className="block font-semibold">Payment</span><span className="muted">Cash on Delivery</span></span></li>
          </ul>

          <Accordion
            className="mt-8"
            items={[
              {
                title: 'Details & materials',
                content: (
                  <ul className="space-y-1.5">
                    <li><strong className="text-ink">Materials:</strong> {(product.materials || []).join(', ') || '—'}</li>
                    {product.sizes?.length > 0 && <li><strong className="text-ink">Sizes:</strong> {product.sizes.map((s) => s.label).join(' · ')}</li>}
                    <li><strong className="text-ink">Handmade to order:</strong> {product.makingDays?.min}–{product.makingDays?.max} days</li>
                    {product.personalization?.enabled && <li><strong className="text-ink">Personalisation:</strong> up to {product.personalization.maxChars} characters</li>}
                  </ul>
                ),
              },
              {
                title: 'The handmade story',
                content: (
                  <div className="space-y-2">
                    <p>{story.note || 'Every piece is crocheted by hand, one stitch at a time, and checked before it is packed.'}</p>
                    {(story.hoursToMake || story.yarn) && (
                      <p className="text-ink">
                        {story.hoursToMake ? `About ${story.hoursToMake} hours of handwork` : ''}{story.hoursToMake && story.yarn ? ' · ' : ''}{story.yarn || ''}
                      </p>
                    )}
                  </div>
                ),
              },
              { title: 'Care card', content: <CareCard product={product} /> },
            ]}
          />
        </div>
      </div>

      <section id="reviews" className="container-x border-t border-beige-dark py-16" aria-labelledby="reviews-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-2">Reviews</p>
            <h2 id="reviews-title" className="display text-4xl sm:text-5xl">What customers say</h2>
          </div>
          <ReviewSummary avg={product.ratingAvg || 0} count={product.ratingCount || 0} />
        </div>
        {reviews.data?.length ? (
          <ReviewList reviews={reviews.data} />
        ) : (
          <Notice>No reviews yet. Customers can review this piece from their account once their order is delivered.</Notice>
        )}
      </section>

      {related.length > 0 && <div className="py-10"><ProductCarousel id="related-title" eyebrow="You may also like" title="Related pieces" products={related} /></div>}
      {recent.length > 0 && <div className="py-10"><ProductCarousel id="recent-title" eyebrow="Recently viewed" title="Pick up where you left off" products={recent} /></div>}
    </div>
  )
}

function catalogSlug(products, product) {
  return product.categorySlug || ''
}
