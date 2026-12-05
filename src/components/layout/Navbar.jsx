import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Search, Heart, ShoppingBag, User, Menu } from 'lucide-react'
import { Logo } from '../common/Logo'
import { IconButton, IconLink } from '../common/Button'
import { useBag } from '../../context/BagContext'
import { useWishlist } from '../../context/WishlistContext'
import { useAuth } from '../../context/AuthContext'
import { SearchOverlay } from './SearchOverlay'
import { MobileMenu } from './MobileMenu'

export const NAV_LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/customize', label: 'Customise' },
  { to: '/gifts', label: 'Gift Finder' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { count } = useBag()
  const { count: wishCount } = useWishlist()
  const { user, isAdmin } = useAuth()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastY = useRef(0)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      setHidden(y > 140 && y > lastY.current)
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setHidden(false)
  }, [location.pathname])

  const accountTo = user ? (isAdmin ? '/admin' : '/account') : '/login'

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-expo)] ${hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'} ${scrolled ? 'bg-cream/90 shadow-[0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] backdrop-blur-md' : 'bg-cream'}`}
      >
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    className={({ isActive }) =>
                      `relative rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors hover:bg-beige ${isActive ? 'text-terracotta-dark' : 'text-ink'}`
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-0.5">
            <IconButton label="Search products" icon={Search} onClick={() => setSearchOpen(true)} />
            <IconLink to="/account/wishlist" label="Wishlist" icon={Heart} badge={wishCount} className="max-sm:hidden" />
            <IconLink to="/bag" label="Bag" icon={ShoppingBag} badge={count} />
            <IconLink to={accountTo} label={user ? 'My account' : 'Sign in'} icon={User} className="max-sm:hidden" />
            <IconButton label="Open menu" icon={Menu} className="lg:hidden" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} />
          </div>
        </div>
      </header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} accountTo={accountTo} />
    </>
  )
}
