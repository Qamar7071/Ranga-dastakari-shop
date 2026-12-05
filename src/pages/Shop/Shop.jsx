import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { ProductGrid } from '../../components/products/ProductGrid'
import { EmptyState, ErrorState } from '../../components/common/Feedback'
import { Button } from '../../components/common/Button'
import { Select, Checkbox } from '../../components/common/Field'
import { Modal } from '../../components/common/Modal'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useReveal } from '../../hooks/useMotion'
import { searchProducts, priceRange } from '../../utils/product'

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

const AVAILABILITY = [
  { value: '', label: 'Any' },
  { value: 'in_stock', label: 'Ready to ship' },
  { value: 'made_to_order', label: 'Made to order' },
]

function Filters({ params, update, clear, activeCount }) {
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Price (Rs)</legend>
        <div className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" placeholder="Min" aria-label="Minimum price" defaultValue={params.get('min') || ''} onBlur={(e) => update({ min: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && update({ min: e.currentTarget.value })} className="input-base" />
          <span className="muted">–</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Max" aria-label="Maximum price" defaultValue={params.get('max') || ''} onBlur={(e) => update({ max: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && update({ max: e.currentTarget.value })} className="input-base" />
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Availability</legend>
        <div className="space-y-2">
          {AVAILABILITY.map((a) => (
            <label key={a.value} className="flex cursor-pointer items-center gap-3 text-sm">
              <input type="radio" name="availability" checked={(params.get('availability') || '') === a.value} onChange={() => update({ availability: a.value })} className="size-4 accent-ink" />
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Checkbox id="filter-custom" label="Customisable only" description="Pieces you can personalise in the Studio" checked={params.get('custom') === '1'} onChange={(e) => update({ custom: e.target.checked ? '1' : '' })} />
      {activeCount > 0 && <Button variant="ghost" size="sm" icon={X} onClick={clear}>Clear filters</Button>}
    </div>
  )
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, categories, loading, error, reload } = useCatalog()
  const { pricing } = useSettings()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [q, setQ] = useState(params.get('q') || '')
  const scope = useRef(null)

  const category = categories.find((c) => c.slug === params.get('category'))
  useDocumentTitle(category ? category.name : 'Shop')
  useReveal(scope, [loading])

  useEffect(() => setQ(params.get('q') || ''), [params])

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') || '') !== q.trim()) update({ q: q.trim() })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const results = useMemo(() => {
    const min = Number(params.get('min')) || 0
    const max = Number(params.get('max')) || Infinity
    const availability = params.get('availability')
    const sort = params.get('sort') || 'featured'
    let list = searchProducts(products, params.get('q') || '')
    if (category) list = list.filter((p) => p.categoryId === category.id)
    if (availability) list = list.filter((p) => p.availability === availability)
    if (params.get('custom') === '1') list = list.filter((p) => p.customizable)
    const withPrice = list.map((p) => ({ p, price: priceRange(p, pricing).min })).filter(({ price }) => price >= min && price <= max)
    const sorters = {
      featured: (a, b) => Number(!!b.p.featured) - Number(!!a.p.featured) || (b.p.popularity || 0) - (a.p.popularity || 0),
      popular: (a, b) => (b.p.popularity || 0) - (a.p.popularity || 0) || (b.p.ratingCount || 0) - (a.p.ratingCount || 0),
      newest: (a, b) => (b.p.createdAt?.seconds || 0) - (a.p.createdAt?.seconds || 0),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
    }
    return withPrice.sort(sorters[sort] || sorters.featured).map(({ p }) => p)
  }, [products, params, category, pricing])

  const activeCount = ['min', 'max', 'availability', 'custom'].filter((k) => params.get(k)).length
  const clear = () => {
    const next = new URLSearchParams()
    if (params.get('category')) next.set('category', params.get('category'))
    setParams(next, { replace: true })
    setQ('')
  }

  return (
    <div ref={scope} className="container-x pb-10 pt-10 sm:pt-14">
      <header className="mb-8">
        <p className="eyebrow mb-3">{category ? 'Collection' : 'Shop'}</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="display text-5xl sm:text-7xl">
            <span key={category?.id || 'all'} data-reveal="lines" className="block">{category ? category.name : 'All products'}</span>
          </h1>
          {!loading && <p className="text-sm muted">{results.length} {results.length === 1 ? 'piece' : 'pieces'}</p>}
        </div>
      </header>

      <div className="sticky top-[4.25rem] z-30 -mx-5 mb-8 bg-cream/95 px-5 py-3 backdrop-blur md:-mx-10 md:px-10 xl:-mx-12 xl:px-12">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="input-base !rounded-full pl-11" />
          </label>
          <Button variant="outline" icon={SlidersHorizontal} onClick={() => setFiltersOpen(true)} className="lg:hidden">
            Filters{activeCount ? ` (${activeCount})` : ''}
          </Button>
          <div className="w-52">
            <Select id="sort" aria-label="Sort products" value={params.get('sort') || 'featured'} onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })} options={SORTS} />
          </div>
        </div>
        <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto" role="list" aria-label="Categories">
          {[{ id: '', slug: '', name: 'All' }, ...categories].map((c) => {
            const on = (params.get('category') || '') === c.slug
            return (
              <button type="button" key={c.id || 'all'} role="listitem" onClick={() => update({ category: c.slug })} aria-pressed={on} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${on ? 'bg-ink text-cream' : 'bg-white hover:bg-beige'}`}>
                {c.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[230px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-48"><Filters params={params} update={update} clear={clear} activeCount={activeCount} /></div>
        </aside>
        <div>
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !loading && results.length === 0 ? (
            <EmptyState
              title={products.length ? 'No pieces match your filters' : 'No products yet'}
              description={products.length ? 'Try a different search or clear the filters. Or design exactly what you want in the Studio.' : 'New handmade pieces are on their way. Check back soon.'}
              action={products.length ? <div className="flex flex-wrap justify-center gap-3"><Button variant="outline" onClick={clear}>Clear filters</Button><Button to="/customize">Design your own</Button></div> : null}
            />
          ) : (
            <ProductGrid products={results} loading={loading} />
          )}
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" side footer={<Button onClick={() => setFiltersOpen(false)} className="w-full">Show {results.length} results</Button>}>
        <Filters params={params} update={update} clear={clear} activeCount={activeCount} />
      </Modal>
    </div>
  )
}
