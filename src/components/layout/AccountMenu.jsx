import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { User, LayoutDashboard, Store, ShieldCheck, LogOut, ExternalLink } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Button, IconButton } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { logout } from '../../services/authService'
import { initials } from '../../utils/format'

/**
 * Account button with a small menu: the dashboards this account can open, and sign out.
 * variant "icon" (site header) or "avatar" (dashboards, with initials and a link back to the site).
 */
export function AccountMenu({ variant = 'icon', className = '' }) {
  const { user, isAdmin, isSeller, displayName } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) {
    return <Button to="/login" variant="secondary" size="sm" className={`ml-1 ${className}`}>Sign in</Button>
  }

  const items = [
    { to: '/account', label: isSeller ? 'Buyer dashboard' : 'My dashboard', icon: LayoutDashboard },
    isSeller && { to: '/seller', label: 'Seller dashboard', icon: Store },
    isAdmin && { to: '/admin', label: 'Admin', icon: ShieldCheck },
    variant === 'avatar' && { to: '/', label: 'View marketplace', icon: ExternalLink },
  ].filter(Boolean)

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      {variant === 'avatar' ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Account menu"
          className="flex items-center gap-2.5 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm font-medium transition-colors hover:border-chocolate/30"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-terracotta-tint text-xs font-bold text-terracotta-deep" aria-hidden>{initials(displayName)}</span>
          <span className="max-w-32 truncate max-sm:hidden">{displayName}</span>
        </button>
      ) : (
        <IconButton label="Account menu" icon={User} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)} />
      )}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white p-1.5 shadow-lift"
          >
            <p className="truncate px-3 pb-2 pt-2 text-sm">
              <span className="block text-xs text-muted">Signed in as</span>
              <span className="font-semibold">{displayName}</span>
            </p>
            <div className="my-1 h-px bg-line" />
            {items.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} role="menuitem" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-cream">
                <Icon className="size-4 text-muted" aria-hidden /> {label}
              </Link>
            ))}
            <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-cream">
              <LogOut className="size-4 text-muted" aria-hidden /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
