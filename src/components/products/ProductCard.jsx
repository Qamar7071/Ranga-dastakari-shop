import { Link } from 'react-router-dom'
import { Badge, SampleBadge } from '../common/Badge'
import { Price } from '../common/Price'
import { Stars } from '../common/Rating'
import { WishlistButton } from './WishlistButton'
import { useSettings } from '../../context/SettingsContext'
import { productImage, priceRange, isLowStock } from '../../utils/product'

export function ProductCard({ product, className = '' }) {
  const { pricing } = useSettings()
  const range = priceRange(product, pricing)
  const second = product.images?.[1]?.url
  return (
    <article className={`group relative ${className}`}>
      <Link to={`/product/${product.slug}`} className="block" data-cursor="View">
        <div className="image-bed relative aspect-[4/5]">
          <img
            src={productImage(product)}
            alt={product.images?.[0]?.alt || product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-[transform,opacity] duration-[900ms] ease-[var(--ease-expo)] group-hover:scale-[1.04] ${second ? 'group-hover:opacity-0' : ''}`}
          />
          {second && <img src={second} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.isDemo && <SampleBadge />}
            {product.availability === 'out_of_stock' ? (
              <Badge tone="muted">Sold out</Badge>
            ) : isLowStock(product) ? (
              <Badge tone="terracotta">Only {product.stock} left</Badge>
            ) : product.availability === 'made_to_order' ? (
              <Badge tone="white">Made to order</Badge>
            ) : null}
          </div>
        </div>
        <div className="mt-3.5 space-y-0.5 px-0.5">
          <h3 className="font-semibold leading-snug transition-colors group-hover:text-terracotta-dark">{product.name}</h3>
          <p className="text-sm muted">
            {product.categoryName}
            {product.customizable && ' · Customisable'}
          </p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <Price value={range.min} compareAt={product.compareAtPrice} from={range.max > range.min} />
            {product.ratingCount > 0 && (
              <span className="flex items-center gap-1 text-xs muted">
                <Stars value={product.ratingAvg} size="size-3" /> ({product.ratingCount})
              </span>
            )}
          </div>
        </div>
      </Link>
      <WishlistButton productId={product.id} productName={product.name} className="absolute right-3 top-3" />
    </article>
  )
}
