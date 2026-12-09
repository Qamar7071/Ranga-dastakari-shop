import { Link } from 'react-router-dom'

/** A curated collection: a large rounded photo with its name and how many pieces it holds. */
export function CollectionTile({ category, count }) {
  return (
    <Link to={`/shop?category=${category.slug}`} className="group block">
      <div className="image-bed aspect-[4/5] transition-shadow duration-300 group-hover:shadow-lift">
        <img src={category.image || '/demo/cat-blobs.webp'} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
      </div>
      <p className="mt-3 font-semibold group-hover:underline">{category.name}</p>
      {count !== undefined && <p className="text-sm text-muted">{count} {count === 1 ? 'piece' : 'pieces'}</p>}
    </Link>
  )
}
