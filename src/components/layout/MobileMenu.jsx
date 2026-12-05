import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, Link } from 'react-router-dom'
import { X, Heart, User, ShoppingBag } from 'lucide-react'
import { Logo } from '../common/Logo'
import { NAV_LINKS } from './Navbar'
import { useAuth } from '../../context/AuthContext'
import { getLenis } from '../../hooks/useLenis'

export function MobileMenu({ open, onClose, accountTo }) {
  const { user } = useAuth()
  useEffect(() => {
    if (!open) return undefined
    getLenis()?.stop()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      getLenis()?.start()
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[85] flex flex-col bg-cream animate-fade-up" data-lenis-prevent>
      <div className="container-x flex h-[4.25rem] items-center justify-between">
        <Logo />
        <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-beige" aria-label="Close menu">
          <X className="size-6" />
        </button>
      </div>
      <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pt-6">
        <ul className="space-y-1">
          {[{ to: '/', label: 'Home' }, ...NAV_LINKS].map((l, i) => (
            <li key={l.to} style={{ animationDelay: `${i * 50}ms` }} className="animate-fade-up">
              <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => `display block py-2 text-5xl ${isActive ? 'text-terracotta-dark' : 'text-ink'}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid grid-cols-3 gap-3 border-t border-beige-dark pt-6 text-sm font-semibold">
          <Link to={accountTo} className="flex flex-col items-center gap-2 rounded-2xl bg-white py-4"><User className="size-5" />{user ? 'Account' : 'Sign in'}</Link>
          <Link to="/account/wishlist" className="flex flex-col items-center gap-2 rounded-2xl bg-white py-4"><Heart className="size-5" />Wishlist</Link>
          <Link to="/bag" className="flex flex-col items-center gap-2 rounded-2xl bg-white py-4"><ShoppingBag className="size-5" />Bag</Link>
        </div>
      </nav>
    </div>,
    document.body,
  )
}
