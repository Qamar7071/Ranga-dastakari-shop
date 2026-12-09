import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, Link } from 'react-router-dom'
import { X, Heart, User, ShoppingBag, ChevronRight, Store, ShieldCheck, LogOut } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { NAV_LINKS } from './SiteHeader'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { logout } from '../../services/authService'

export function MobileMenu({ open, onClose, accountTo }) {
  const { user, isSeller, isAdmin } = useAuth()
  const { categories } = useCatalog()

  useEffect(() => {
    if (!open) return undefined
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  const tile = 'flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-line bg-white py-4'
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[85] flex flex-col bg-ivory animate-fade-up">
      <div className="container-x flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line">
        <Logo />
        <button type="button" onClick={onClose} className="rounded-full p-2.5 hover:bg-cream" aria-label="Close menu">
          <X className="size-6" />
        </button>
      </div>
      <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pb-10 pt-4">
        <ul className="divide-y divide-line">
          {[{ to: '/', label: 'Home' }, ...NAV_LINKS].map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => `display flex items-center justify-between py-3.5 text-h3 ${isActive ? 'text-terracotta-dark' : ''}`}>
                {l.label}
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </NavLink>
            </li>
          ))}
        </ul>

        {categories.length > 0 && (
          <>
            <p className="eyebrow mb-3 mt-8">Categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link key={c.id} to={`/shop?category=${c.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium">{c.name}</Link>
              ))}
            </div>
          </>
        )}

        <div className="mt-8 grid grid-cols-3 gap-3 text-sm font-medium">
          <Link to={accountTo} className={tile}><User className="size-5" />{user ? 'Dashboard' : 'Sign in'}</Link>
          <Link to="/account/wishlist" className={tile}><Heart className="size-5" />Wishlist</Link>
          <Link to="/bag" className={tile}><ShoppingBag className="size-5" />Cart</Link>
        </div>
        {user && (
          <div className="mt-3 space-y-2 text-sm font-medium">
            {isSeller && <Link to="/seller" className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-4 py-3"><Store className="size-4 text-muted" />Seller dashboard</Link>}
            {isAdmin && <Link to="/admin" className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-4 py-3"><ShieldCheck className="size-4 text-muted" />Admin</Link>}
            <button type="button" onClick={() => { logout(); onClose() }} className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left hover:bg-cream"><LogOut className="size-4 text-muted" />Sign out</button>
          </div>
        )}
      </nav>
    </div>,
    document.body,
  )
}
