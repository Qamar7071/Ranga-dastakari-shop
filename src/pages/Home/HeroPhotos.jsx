import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SampleBadge } from '../../components/ui/Badge'
import { Skeleton } from '../../components/ui/Feedback'
import { YarnMark } from '../../components/brand/Logo'

/** Width ÷ height of each photo, read before the hero is drawn (missing or slow photos count as square). */
function usePhotoShapes(urls) {
  const key = urls.join('|')
  const [shapes, setShapes] = useState(null)
  useEffect(() => {
    let live = true
    setShapes(null)
    const list = key ? key.split('|') : []
    const read = (url) =>
      new Promise((resolve) => {
        const img = new Image()
        const done = (ratio) => resolve([url, ratio])
        img.onload = () => done(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1)
        img.onerror = () => done(1)
        setTimeout(() => done(1), 2500)
        img.src = url
      })
    Promise.all(list.map(read)).then((pairs) => live && setShapes(Object.fromEntries(pairs)))
    return () => { live = false }
  }, [key])
  return shapes
}

function Photo({ product, className = '', priority = false }) {
  const img = product.images[0]
  return (
    <Link to={`/product/${product.slug}`} className={`group image-bed relative block shadow-soft ${className}`}>
      <img
        src={img.url}
        alt={img.alt || product.name}
        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]"
        fetchPriority={priority ? 'high' : undefined}
      />
      {product.isDemo && <span className="absolute left-2.5 top-2.5"><SampleBadge /></span>}
      <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full bg-ivory/90 px-3 py-1 text-xs font-semibold shadow-soft backdrop-blur-sm">
        {product.name}
      </span>
    </Link>
  )
}

/**
 * Up to three product photos for the hero. The most upright photo takes the tall slot and the
 * others sit in squares, so no photo is stretched into a shape that does not suit it.
 */
export function HeroPhotos({ products, loading }) {
  const shapes = usePhotoShapes(products.map((p) => p.images[0].url))

  if (loading || (products.length && !shapes)) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <Skeleton className="row-span-2 min-h-[20rem] rounded-[var(--radius-card)]" />
        <Skeleton className="aspect-square rounded-[var(--radius-card)]" />
        <Skeleton className="aspect-square rounded-[var(--radius-card)]" />
      </div>
    )
  }
  if (!products.length) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-[var(--radius-card)] bg-cream">
        <YarnMark className="size-24 opacity-80" />
      </div>
    )
  }
  if (products.length === 1) {
    return <Photo product={products[0]} priority />
  }

  const ratio = (p) => shapes[p.images[0].url] || 1
  const byShape = [...products].sort((a, b) => ratio(a) - ratio(b))
  const upright = ratio(byShape[0]) < 0.95

  if (products.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {products.map((p, i) => <Photo key={p.id} product={p} className="aspect-[4/5]" priority={i === 0} />)}
      </div>
    )
  }
  if (upright) {
    const [tall, ...rest] = byShape
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <Photo product={tall} className="row-span-2 min-h-[20rem]" priority />
        {rest.map((p) => <Photo key={p.id} product={p} className="aspect-square" />)}
      </div>
    )
  }
  // No upright photo: the widest one runs across the top, two squares below.
  const [wide, ...rest] = [...byShape].reverse()
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <Photo product={wide} className="col-span-2 aspect-[16/10]" priority />
      {rest.map((p) => <Photo key={p.id} product={p} className="aspect-square" />)}
    </div>
  )
}
