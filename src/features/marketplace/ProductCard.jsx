import { Link } from 'react-router-dom'
import { Badge, SampleBadge } from '../../components/ui/Badge'
import { Price } from '../../components/ui/Price'
import { Stars } from '../../components/ui/RatingStars'
import { WishlistButton } from '../../components/products/WishlistButton'
import { useSettings } from '../../context/SettingsContext'
import { productImage, priceRange, isLowStock } from '../../utils/product'

/** "Ready to ship" or "Made in 3–6 days": how soon the piece leaves the maker. */
export function dispatchLabel(p) {
  if (p.availability === 'in_stock') return 'Ready to ship'
  if (p.availability !== 'made_to_order') return ''
  const { min, max } = p.makingDays || {}
  if (!(max > 0)) return 'Made to order'
  return min > 0 && min !== max ? `Made in ${min}–${max} days` : `Made in ${max} days`
}

/**
 * Marketplace product card: square image with the wishlist heart, a two-line title,
 * rating, price, seller and small badges. Only fields that exist on the product are shown.
 */
export function ProductCard({ product, className = '' }) {
  const { pricing } = useSettings()
  const range = priceRange(product, pricing)
  const second = product.images?.[1]?.url
  const soldOut = product.availability === 'out_of_stock'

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
        <div className="mt-3 space-y-1 px-0.5">
          <h3 className="line-clamp-2 text-[0.95rem] font-medium leading-snug group-hover:underline">{product.name}</h3>
          {product.ratingCount > 0 && <div><Stars value={product.ratingAvg} size="size-3.5" count={product.ratingCount} /></div>}
          <div><Price value={range.min} compareAt={product.compareAtPrice} from={range.max > range.min} /></div>
          {product.sellerName && <p className="text-xs text-muted">by {product.sellerName}</p>}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {product.customizable && <Badge tone="accent">Customizable</Badge>}
            {dispatchLabel(product) && <Badge tone="sage">{dispatchLabel(product)}</Badge>}
          </div>
        </div>
      </Link>
      <WishlistButton productId={product.id} productName={product.name} className="absolute right-2.5 top-2.5" />
    </article>
  )
}
