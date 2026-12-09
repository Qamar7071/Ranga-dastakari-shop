import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { SampleBadge } from '../../components/ui/Badge'
import { Stars } from '../../components/ui/RatingStars'
import { plural } from '../../utils/format'
import { productImage } from '../../utils/product'
import { ArtistAvatar } from './ArtistAvatar'
import { shopRating } from './artistStats'

/** A shop in a list: three of its product photos, its avatar, name, city, piece count and rating. */
export function ArtistCard({ artist, products, rating = shopRating(products) }) {
  return (
    <Link to={`/artists/${artist.id}`} className="group block h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow hover:shadow-lift">
      <div className="grid h-28 grid-cols-3 gap-0.5 overflow-hidden bg-cream">
        {products.slice(0, 3).map((p) => <img key={p.id} src={productImage(p)} alt="" loading="lazy" className="h-28 w-full object-cover" />)}
        {products.length === 0 && artist.banner?.url && <img src={artist.banner.url} alt="" className="col-span-3 h-28 w-full object-cover" />}
      </div>
      <div className="p-5 pt-0">
        <ArtistAvatar artist={artist} className="relative -mt-7 size-14 border-4 border-white text-lg" />
        <div className="mt-2 flex items-center gap-2">
          <h3 className="truncate text-lg font-semibold group-hover:underline">{artist.displayName}</h3>
          {artist.isDemo && <SampleBadge />}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted">
          {artist.city && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{artist.city}</span>}
          <span>{plural(products.length, 'piece')}</span>
          {rating.count > 0 && <span className="inline-flex items-center gap-1"><Stars value={rating.avg} size="size-3.5" /> {rating.avg.toFixed(1)}</span>}
        </p>
        {artist.bio && <p className="mt-3 line-clamp-2 text-sm text-chocolate/80">{artist.bio}</p>}
      </div>
    </Link>
  )
}
