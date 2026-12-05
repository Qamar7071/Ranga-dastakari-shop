import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X, ArrowRight } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { searchProducts, productImage, priceRange } from '../../utils/product'
import { formatPrice } from '../../utils/format'
import { getLenis } from '../../hooks/useLenis'

export function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { products, categories } = useCatalog()
  const { pricing } = useSettings()
  const results = useMemo(() => (q.trim() ? searchProducts(products, q).slice(0, 6) : []), [q, products])

  useEffect(() => {
    if (!open) return undefined
    setTimeout(() => inputRef.current?.focus(), 50)
    getLenis()?.stop()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      getLenis()?.start()
    }
  }, [open, onClose])

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] bg-ink/40 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Search" className="animate-fade-up bg-cream pb-8 shadow-2xl" data-lenis-prevent>
        <div className="container-x pt-5">
          <form onSubmit={submit} className="flex items-center gap-3 rounded-full bg-white px-5 shadow-sm ring-1 ring-beige-dark focus-within:ring-terracotta-dark">
            <Search className="size-5 text-ink-soft" aria-hidden />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search frocks, amigurumi, name garlands…"
              className="h-14 flex-1 bg-transparent text-base focus:outline-none"
              aria-label="Search products"
            />
            <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-beige" aria-label="Close search">
              <X className="size-5" />
            </button>
          </form>
          {!q.trim() ? (
            <div className="mt-6">
              <p className="eyebrow mb-3">Popular</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <Link key={c.id} to={`/shop?category=${c.slug}`} onClick={onClose} className="rounded-full bg-white px-4 py-2 text-sm font-semibold hover:bg-beige">
                    {c.name}
                  </Link>
                ))}
                <Link to="/customize" onClick={onClose} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream">Design your own</Link>
              </div>
            </div>
          ) : results.length ? (
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {results.map((p) => (
                <li key={p.id}>
                  <Link to={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 hover:bg-white">
                    <img src={productImage(p)} alt="" className="size-16 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="text-sm muted">{p.categoryName} · {formatPrice(priceRange(p, pricing).min)}</span>
                    </span>
                  </Link>
                </li>
              ))}
              <li className="sm:col-span-2">
                <button type="button" onClick={submit} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-dark">
                  See all results for “{q}” <ArrowRight className="size-4" />
                </button>
              </li>
            </ul>
          ) : (
            <p className="mt-6 text-sm muted">
              No products match “{q}”. <Link to="/customize" onClick={onClose} className="font-semibold text-terracotta-dark underline">Design it yourself instead</Link>.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
