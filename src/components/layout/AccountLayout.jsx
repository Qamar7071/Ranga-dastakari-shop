import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, Heart, UserRound, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logout } from '../../services/authService'
import { initials } from '../../utils/format'
import { useMyOrders } from '../../hooks/useOrders'
import { countUnreadChats } from '../../utils/chat'

const LINKS = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/orders', label: 'My orders', icon: Package },
  { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/account/profile', label: 'Profile', icon: UserRound },
]

export default function AccountLayout() {
  const { displayName, user, isAdmin } = useAuth()
  const { orders } = useMyOrders()
  const unread = countUnreadChats(orders, 'customer')
  const navigate = useNavigate()
  const doLogout = async () => {
    await logout()
    navigate('/')
  }
  return (
    <div className="container-x py-10 lg:py-14">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-4 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-full bg-terracotta text-lg font-bold text-white">{initials(displayName)}</span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{displayName}</p>
              <p className="truncate text-xs muted">{user?.email}</p>
            </div>
          </div>
          <nav aria-label="Account" className="scrollbar-none mt-4 flex gap-2 overflow-x-auto lg:flex-col">
            {LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-ink text-cream' : 'bg-white hover:bg-beige lg:bg-transparent'}`}>
                <Icon className="size-4" aria-hidden />
                {label}
                {to === '/account/orders' && unread > 0 && (
                  <span className="min-w-[1.3rem] rounded-full bg-terracotta-dark px-1.5 text-center text-xs font-bold leading-[1.3rem] text-white" aria-label={`${unread} new ${unread === 1 ? 'reply' : 'replies'}`}>{unread}</span>
                )}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className="flex shrink-0 items-center gap-3 rounded-full bg-sage-light px-4 py-2.5 text-sm font-semibold hover:bg-sage">
                <ShieldCheck className="size-4" aria-hidden /> Admin dashboard
              </NavLink>
            )}
            <button type="button" onClick={doLogout} className="flex shrink-0 items-center gap-3 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-danger hover:bg-[#F6DCD6] lg:bg-transparent">
              <LogOut className="size-4" aria-hidden /> Log out
            </button>
          </nav>
        </aside>
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  )
}
