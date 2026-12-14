import { Link } from 'react-router-dom'
import { Badge, SampleBadge } from '../../components/ui/Badge'
import { Price } from '../../components/ui/Price'
import { Stars } from '../../components/ui/RatingStars'
import { WishlistButton } from '../../components/products/WishlistButton'
import { useSettings } from '../../context/SettingsContext'
import { productImage, priceRange, isLowStock, isColourPreview } from '../../utils/product'

/** "Ready to ship" or "Made in 3–6 days": how soon the piece is ready to send. */
export function dispatchLabel(p) {
  if (p.availability === 'in_stock') return 'Ready to ship'
  if (p.availability !== 'made_to_order') return ''
  const { min, max } = p.makingDays || {}
  if (!(max > 0)) return 'Made to order'
  return min > 0 && min !== max ? `Made in ${min}–${max} days` : `Made in ${max} days`
}

/**
 * Product card in a calm, editorial style: the photo on a soft cream plinth, the name,
 * one quiet line of facts (customizable, how soon it ships) and the price.
 * Only fields that exist on the product are shown.
 */
export function ProductCard({ product, className = '' }) {
  const { pricing } = useSettings()
  const range = priceRange(product, pricing)
  const second = product.images?.slice(1).find((img) => !isColourPreview(img))?.url
  const soldOut = product.availability === 'out_of_stock'
  const facts = [product.customizable && 'Customizable', dispatchLabel(product)].filter(Boolean)

  return (
    <article className={`group relative ${className}`}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className="image-bed relative aspect-square transition-shadow duration-300 group-hover:shadow-lift">
          <img
            src={productImage(product)}
            alt={product.images?.[0]?.alt || product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03] ${second ? 'group-hover:opacity-0' : ''} ${soldOut ? 'opacity-70' : ''}`}
          />
          {second && <img src={second} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}
          <div className="absolute left-2.5 right-14 top-2.5 flex flex-wrap gap-1.5">
            {product.isDemo && <SampleBadge />}
            {soldOut ? <Badge tone="white">Sold out</Badge> : isLowStock(product) ? <Badge tone="white">Only {product.stock} left</Badge> : null}
          </div>
        </div>
        <div className="mt-3.5 px-0.5">
          <h3 className="display line-clamp-2 text-[1.08rem] leading-snug decoration-1 underline-offset-4 group-hover:underline">{product.name}</h3>
          {facts.length > 0 && <p className="mt-1 text-[0.8rem] text-muted">{facts.join(' · ')}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Price value={range.min} compareAt={product.compareAtPrice} from={range.max > range.min} />
            {product.ratingCount > 0 && <Stars value={product.ratingAvg} size="size-3" count={product.ratingCount} />}
          </div>
        </div>
      </Link>
      <WishlistButton productId={product.id} productName={product.name} className="absolute right-2.5 top-2.5" />
    </article>
  )
}
