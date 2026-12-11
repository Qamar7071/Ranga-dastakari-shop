import { Link } from 'react-router-dom'
import { Price } from '../../components/ui/Price'
import { SampleBadge } from '../../components/ui/Badge'
import { useSettings } from '../../context/SettingsContext'
import { priceRange } from '../../utils/product'

/**
 * A Pinterest-style wall of the shop's own product photos. Each photo keeps its own
 * shape and opens its product. Only products that have a photo are shown (eight on phones).
 */
export function StudioGallery({ products, limit = 15 }) {
  const { pricing } = useSettings()
  const items = products.filter((p) => p.images?.[0]?.url).slice(0, limit)
  if (!items.length) return null

  return (
    <div className="columns-2 gap-3 sm:columns-3 sm:gap-5 lg:columns-5">
      {items.map((p) => {
        const range = priceRange(p, pricing)
        return (
          <Link key={p.id} to={`/product/${p.slug}`} className="group mb-5 block break-inside-avoid max-sm:nth-[n+9]:hidden sm:mb-7">
            <div className="image-bed relative">
              <img
                src={p.images[0].url}
                alt={p.images[0].alt || p.name}
                loading="lazy"
                className="w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]"
              />
              {p.isDemo && <div className="absolute left-2.5 top-2.5"><SampleBadge /></div>}
            </div>
            <p className="mt-2.5 line-clamp-1 text-sm font-medium decoration-1 underline-offset-4 group-hover:underline">{p.name}</p>
            <Price value={range.min} from={range.max > range.min} className="text-sm" />
          </Link>
        )
      })}
    </div>
  )
}
