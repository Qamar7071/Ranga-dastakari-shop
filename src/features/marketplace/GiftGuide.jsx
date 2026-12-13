import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { SampleBadge } from '../../components/ui/Badge'

/**
 * Gift guide: the owner's occasions (Admin > Settings) that have at least one product,
 * each with a photo from that occasion and how many pieces it holds. Opens the Gift finder.
 */
export function GiftGuide({ products, limit = 4 }) {
  const { occasions } = useSettings()
  const ideas = useMemo(() => {
    const shown = occasions
      .map((o) => ({ ...o, items: products.filter((p) => (p.occasions || []).includes(o.id)) }))
      .filter((o) => o.items.length > 0)
      .slice(0, limit)
    // Each card gets a different photo where it can: occasions with the fewest pieces choose first.
    const used = new Set()
    const image = {}
    ;[...shown].sort((a, b) => a.items.length - b.items.length).forEach((o) => {
      const photos = o.items.filter((p) => p.images?.[0]?.url).map((p) => ({ url: p.images[0].url, isDemo: !!p.isDemo }))
      image[o.id] = photos.find((ph) => !used.has(ph.url)) || photos[0]
      if (image[o.id]) used.add(image[o.id].url)
    })
    return shown.map(({ items, ...o }) => ({ ...o, count: items.length, image: image[o.id] }))
  }, [occasions, products, limit])
  if (!ideas.length) return null

  return (
    // A swipeable row on phones (so the page stays short), a grid from tablets up.
    <ul className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
      {ideas.map((o) => (
        <li key={o.id} className="w-[72%] shrink-0 snap-start sm:w-auto">
          <Link to={`/gifts/${o.id}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-shadow duration-300 hover:shadow-lift">
            <div className="relative aspect-[5/4] overflow-hidden bg-cream">
              {o.image && <img src={o.image.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />}
              {o.image?.isDemo && <SampleBadge className="absolute left-2.5 top-2.5" />}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="display text-h3">{o.label}</h3>
                <ArrowUpRight className="mt-1 size-5 shrink-0 text-terracotta-dark transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </div>
              {o.blurb && <p className="mt-2 text-sm text-muted">{o.blurb}</p>}
              <p className="mt-auto pt-4 text-xs font-semibold uppercase tracking-[0.1em] text-terracotta-dark">
                {o.count} {o.count === 1 ? 'gift idea' : 'gift ideas'}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
