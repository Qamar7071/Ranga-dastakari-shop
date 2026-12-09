import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Heart, ShoppingBag, Menu, ChevronDown } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { IconButton, IconLink } from '../ui/Button'
import { useBag } from '../../context/BagContext'
import { useWishlist } from '../../context/WishlistContext'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { dashboardPath } from '../../utils/roles'
import { AccountMenu } from './AccountMenu'
import { SearchOverlay } from './SearchOverlay'
import { MobileMenu } from './MobileMenu'

export const NAV_LINKS = [
  { to: '/shop', label: 'Marketplace' },
  { to: '/artists', label: 'Artists' },
  { to: '/customize', label: 'Customize a piece' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

/** Large rounded search with a category dropdown (desktop). Submits to the marketplace. */
function HeaderSearch() {
  const { categories } = useCatalog()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const location = useLocation()
  const onShop = location.pathname === '/shop'
  const [q, setQ] = useState(onShop ? params.get('q') || '' : '')
  const [cat, setCat] = useState(onShop ? params.get('category') || '' : '')

  useEffect(() => {
    if (!onShop) return
    setQ(params.get('q') || '')
    setCat(params.get('category') || '')
  }, [onShop, params])

  const submit = (e) => {
    e.preventDefault()
    const next = new URLSearchParams()
    if (q.trim()) next.set('q', q.trim())
    if (cat) next.set('category', cat)
    navigate(`/shop${next.toString() ? `?${next}` : ''}`)
  }

  return (
    <form onSubmit={submit} role="search" className="flex h-12 w-full items-center rounded-full border border-line bg-white pl-1.5 pr-1.5 transition-shadow focus-within:border-terracotta-dark focus-within:shadow-[0_0_0_4px_rgba(194,103,74,0.15)]">
      <div className="relative shrink-0">
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          aria-label="Category"
          className="h-9 max-w-40 appearance-none truncate rounded-full bg-cream pl-4 pr-8 text-sm font-medium focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        placeholder="Search for handmade crochet"
        aria-label="Search products"
        className="h-full min-w-0 flex-1 bg-transparent px-4 text-[0.95rem] placeholder:text-[#8C7C70] focus:outline-none"
      />
      <button type="submit" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-terracotta-dark text-white transition-colors hover:bg-terracotta-deep" aria-label="Search">
        <Search className="size-[18px]" aria-hidden />
      </button>
    </form>
  )
}

/** Slim row of categories under the header, from Firestore. */
function CategoryNav() {
  const { categories } = useCatalog()
  const [params] = useSearchParams()
  const location = useLocation()
  const active = location.pathname === '/shop' ? params.get('category') || 'all' : ''
  const link = (isActive) => `block shrink-0 whitespace-nowrap border-b-2 py-3 text-sm font-medium transition-colors ${isActive ? 'border-terracotta-dark text-chocolate' : 'border-transparent text-muted hover:text-chocolate'}`
  return (
    <nav aria-label="Categories" className="border-b border-line bg-ivory">
      <div className="container-x flex items-center justify-between gap-6">
        <ul className="scrollbar-none -mx-5 -mb-px flex min-w-0 gap-6 overflow-x-auto px-5 md:mx-0 md:px-0">
          <li className="shrink-0"><Link to="/shop" className={link(active === 'all')}>All</Link></li>
          {categories.map((c) => (
            <li key={c.id} className="shrink-0"><Link to={`/shop?category=${c.slug}`} className={link(active === c.slug)}>{c.name}</Link></li>
          ))}
        </ul>
        <ul className="hidden shrink-0 items-center gap-6 lg:flex">
          {NAV_LINKS.slice(1).map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={({ isActive }) => link(isActive)}>{l.label}</NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export function SiteHeader() {
  const { count } = useBag()
  const { count: wishCount } = useWishlist()
  const { user, isAdmin, isSeller } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  const accountTo = user ? dashboardPath({ isAdmin, isSeller }) : '/login'

  return (
    <>
      <header className={`sticky top-0 z-50 bg-ivory/95 backdrop-blur-md transition-shadow ${scrolled ? 'shadow-[0_1px_0_var(--color-line),0_8px_24px_-18px_rgba(59,42,32,0.25)]' : ''}`}>
        <div className="container-x flex h-[4.5rem] items-center gap-3 md:gap-6">
          <IconButton label="Open menu" icon={Menu} className="-ml-2 lg:hidden" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} />
          <Logo />
          <div className="hidden flex-1 md:block lg:mx-4">
            <HeaderSearch />
          </div>
          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <IconButton label="Search" icon={Search} className="md:hidden" onClick={() => setSearchOpen(true)} />
            <IconLink to="/account/wishlist" label="Wishlist" icon={Heart} badge={wishCount} className="max-sm:hidden" />
            <IconLink to="/bag" label="Cart" icon={ShoppingBag} badge={count} />
            <AccountMenu className="max-sm:hidden" />
          </div>
        </div>
      </header>
      <CategoryNav />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} accountTo={accountTo} />
    </>
  )
}
