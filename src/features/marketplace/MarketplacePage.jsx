import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, SearchX, Store, X } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Drawer } from '../../components/ui/Modal'
import { EmptyState, ErrorState } from '../../components/ui/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatPrice } from '../../utils/format'
import { FilterPanel } from './FilterPanel'
import { ProductGrid } from './ProductGrid'
import { SORTS, DISPATCH, RATINGS, readFilters, applyFilters, activeFilterCount } from './filters'

const PAGE = 24

/** The shop: filter panel (a drawer on phones), sort, result count, grid and "show more". */
export default function MarketplacePage() {
  const [params, setParams] = useSearchParams()
  const { products, categories, loading, error, reload } = useCatalog()
  const { pricing, occasions } = useSettings()
  const [drawer, setDrawer] = useState(false)
  const [shown, setShown] = useState(PAGE)

  const filters = useMemo(() => readFilters(params), [params])
  const category = categories.find((c) => c.slug === filters.category)
  useDocumentTitle(category ? category.name : filters.q ? `Search: ${filters.q}` : 'Shop')

  const results = useMemo(() => applyFilters(products, filters, { pricing, categoryId: category?.id }), [products, filters, pricing, category])
  const categoryCounts = useMemo(() => {
    const m = {}
    products.forEach((p) => { m[p.categoryId] = (m[p.categoryId] || 0) + 1 })
    return m
  }, [products])

  const occasionCounts = useMemo(() => {
    const m = {}
    products.forEach((p) => (p.occasions || []).forEach((id) => { m[id] = (m[id] || 0) + 1 }))
    return m
  }, [products])

  useEffect(() => setShown(PAGE), [params])

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }
  const clear = () => {
    const next = new URLSearchParams()
    if (filters.category) next.set('category', filters.category)
    if (filters.q) next.set('q', filters.q)
    setParams(next, { replace: true })
  }

  const activeCount = activeFilterCount(filters)
  const chips = [
    filters.q && { key: 'q', label: `“${filters.q}”`, clear: { q: '' } },
    filters.occasion && { key: 'occasion', label: occasions.find((o) => o.id === filters.occasion)?.label || filters.occasion, clear: { occasion: '' } },
    (filters.min !== null || filters.max !== null) && {
      key: 'price',
      label: filters.min !== null && filters.max !== null ? `${formatPrice(filters.min)} – ${formatPrice(filters.max)}` : filters.min !== null ? `From ${formatPrice(filters.min)}` : `Up to ${formatPrice(filters.max)}`,
      clear: { min: '', max: '' },
    },
    filters.dispatch && { key: 'dispatch', label: DISPATCH.find((d) => d.value === filters.dispatch)?.label, clear: { dispatch: '' } },
    filters.rating && { key: 'rating', label: RATINGS.find((r) => r.value === filters.rating)?.label, clear: { rating: '' } },
    filters.custom && { key: 'custom', label: 'Customizable', clear: { custom: '' } },
  ].filter(Boolean)

  const title = category ? category.name : filters.q ? `Results for “${filters.q}”` : 'Shop'
  const panel = <FilterPanel filters={filters} categories={categories} categoryCounts={categoryCounts} occasions={occasions} occasionCounts={occasionCounts} update={update} clear={clear} activeCount={activeCount} />

  return (
    <div className="container-x pb-20 pt-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, ...(category ? [{ label: 'Shop', to: '/shop' }, { label: category.name }] : [{ label: 'Shop' }])]} />

      <header className="mb-6 mt-4">
        <h1 className="display text-[2.25rem] sm:text-h1">{title}</h1>
        <p className="mt-1 text-muted">
          {category ? `Handmade ${category.name.toLowerCase()}, made with love.` : 'Handmade crochet, made with love. Many pieces can be customized.'}
        </p>
      </header>

      {categories.length > 0 && (
        <nav aria-label="Collections" className="scrollbar-none -mx-5 mb-8 flex gap-2.5 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8">
          <CollectionChip label="All" active={!filters.category} onClick={() => update({ category: '' })} />
          {categories.map((c) => (
            <CollectionChip key={c.id} label={c.name} image={c.image} active={filters.category === c.slug} onClick={() => update({ category: c.slug })} />
          ))}
        </nav>
      )}

      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pb-6 pr-1">{panel}</div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="sm" icon={SlidersHorizontal} onClick={() => setDrawer(true)} className="lg:hidden">
              Filters{activeCount ? ` (${activeCount})` : ''}
            </Button>
            <p className="text-sm text-muted max-sm:order-last max-sm:basis-full" aria-live="polite">
              {loading ? 'Loading…' : `${results.length} ${results.length === 1 ? 'piece' : 'pieces'}`}
            </p>
            <label className="ml-auto flex items-center gap-2 text-sm">
              <span className="text-muted max-sm:sr-only">Sort by</span>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value === 'recommended' ? '' : e.target.value })} className="h-9 rounded-full border border-line bg-white pl-4 pr-8 text-sm font-medium focus:border-terracotta-dark focus:outline-none">
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2" aria-label="Active filters">
              {chips.map((c) => (
                <Chip key={c.key} onClick={() => update(c.clear)} aria-pressed={undefined} aria-label={`Remove filter: ${c.label}`} className="!pr-3">
                  {c.label} <X className="size-3.5" aria-hidden />
                </Chip>
              ))}
              {chips.length > 1 && <button type="button" onClick={() => setParams(filters.category ? new URLSearchParams({ category: filters.category }) : new URLSearchParams(), { replace: true })} className="px-2 text-sm font-semibold text-terracotta-dark hover:underline">Clear all</button>}
            </div>
          )}

          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !loading && results.length === 0 ? (
            products.length ? (
              <EmptyState
                icon={SearchX}
                title="No products match your filters"
                description="Try a wider price range, another category or fewer filters."
                action={<Button variant="secondary" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear all filters</Button>}
              />
            ) : (
              <EmptyState icon={Store} title="No products yet" description="Products appear here as soon as they are added." />
            )
          ) : (
            <>
              <ProductGrid products={results.slice(0, shown)} loading={loading} skeletons={8} />
              {!loading && results.length > shown && (
                <div className="mt-12 flex flex-col items-center gap-2">
                  <p className="text-sm text-muted">Showing {shown} of {results.length}</p>
                  <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>Show more</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Filters"
        footer={<Button variant="accent" onClick={() => setDrawer(false)} className="w-full">Show {results.length} {results.length === 1 ? 'piece' : 'pieces'}</Button>}
      >
        {panel}
      </Drawer>
    </div>
  )
}

/** A collection shortcut with a small round photo, like the chips above an image search. */
function CollectionChip({ label, image, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center gap-2.5 rounded-full border py-1 text-sm font-medium transition-colors ${image ? 'pl-1 pr-4' : 'px-5'} ${active ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/40'}`}
    >
      {image && <img src={image} alt="" loading="lazy" className="size-8 rounded-full object-cover" />}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  )
}
