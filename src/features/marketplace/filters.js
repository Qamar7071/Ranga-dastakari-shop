import { priceRange, searchProducts } from '../../utils/product'

/** Marketplace filters and sorting. Pure functions: the URL holds the state, these apply it. */

export const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
]

// How soon a piece leaves the maker (shipping time comes on top).
export const DISPATCH = [
  { value: '', label: 'Any time' },
  { value: 'ready', label: 'Ready to ship' },
  { value: '7', label: 'Within 1 week' },
  { value: '14', label: 'Within 2 weeks' },
]

export const RATINGS = [
  { value: '', label: 'Any rating' },
  { value: '4', label: '4 stars & up' },
  { value: '3', label: '3 stars & up' },
]

export const FILTER_KEYS = ['q', 'category', 'occasion', 'min', 'max', 'dispatch', 'rating', 'custom', 'sort']

/** Most days before dispatch: 0 for pieces in stock, otherwise the maker's longest making time. */
export function dispatchDays(p) {
  if (p.availability === 'in_stock') return 0
  return Number(p.makingDays?.max ?? p.makingDays?.min ?? Infinity)
}

export function readFilters(params) {
  const get = (k) => params.get(k) || ''
  const num = (k) => (get(k) !== '' && Number.isFinite(Number(get(k))) ? Number(get(k)) : null)
  return {
    q: get('q'),
    category: get('category'),
    occasion: get('occasion'),
    min: num('min'),
    max: num('max'),
    dispatch: DISPATCH.some((d) => d.value === get('dispatch')) ? get('dispatch') : '',
    rating: RATINGS.some((r) => r.value === get('rating')) ? get('rating') : '',
    custom: get('custom') === '1',
    sort: SORTS.some((s) => s.value === get('sort')) ? get('sort') : 'recommended',
  }
}

/** Filters that narrow results (search and category are shown separately). */
export function activeFilterCount(f) {
  return [f.occasion, f.min !== null || f.max !== null, f.dispatch, f.rating, f.custom].filter(Boolean).length
}

const recommended = (a, b) =>
  Number(!!b.p.featured) - Number(!!a.p.featured) ||
  (b.p.popularity || 0) - (a.p.popularity || 0) ||
  (b.p.ratingCount || 0) - (a.p.ratingCount || 0) ||
  (b.p.createdAt?.seconds || 0) - (a.p.createdAt?.seconds || 0)

const SORTERS = {
  recommended,
  newest: (a, b) => (b.p.createdAt?.seconds || 0) - (a.p.createdAt?.seconds || 0),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => (b.p.ratingAvg || 0) - (a.p.ratingAvg || 0) || (b.p.ratingCount || 0) - (a.p.ratingCount || 0),
}

/**
 * @param {object[]} products active products
 * @param {ReturnType<typeof readFilters>} f
 * @param {{ pricing: object, categoryId?: string }} ctx categoryId: the id for f.category's slug
 */
export function applyFilters(products, f, { pricing, categoryId } = {}) {
  let list = searchProducts(products, f.q)
  if (f.category) list = list.filter((p) => p.categoryId === categoryId || p.categorySlug === f.category)
  if (f.occasion) list = list.filter((p) => (p.occasions || []).includes(f.occasion))
  if (f.custom) list = list.filter((p) => p.customizable)
  if (f.dispatch === 'ready') list = list.filter((p) => p.availability === 'in_stock')
  else if (f.dispatch) list = list.filter((p) => p.availability !== 'out_of_stock' && dispatchDays(p) <= Number(f.dispatch))
  if (f.rating) list = list.filter((p) => (p.ratingCount || 0) > 0 && (p.ratingAvg || 0) >= Number(f.rating))
  const priced = list
    .map((p) => ({ p, price: priceRange(p, pricing).min }))
    .filter(({ price }) => (f.min === null || price >= f.min) && (f.max === null || price <= f.max))
  return priced.sort(SORTERS[f.sort] || recommended).map(({ p }) => p)
}
