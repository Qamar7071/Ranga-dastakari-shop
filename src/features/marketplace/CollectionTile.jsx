import { Link } from 'react-router-dom'
import { YarnMark } from '../../components/brand/Logo'

/**
 * A curated collection: a large rounded photo with its name and how many pieces it holds.
 * The photo is the category's own, else one of its products', else the yarn mark.
 */
export function CollectionTile({ category, count, fallbackImage }) {
  const image = category.image || fallbackImage
  return (
    <Link to={`/shop?category=${category.slug}`} className="group block">
      <div className="image-bed flex aspect-[4/5] items-center justify-center transition-shadow duration-300 group-hover:shadow-lift">
        {image
          ? <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
          : <YarnMark className="size-14 opacity-60" />}
      </div>
      <p className="mt-3 font-semibold group-hover:underline">{category.name}</p>
      {count !== undefined && <p className="text-sm text-muted">{count} {count === 1 ? 'piece' : 'pieces'}</p>}
    </Link>
  )
}
