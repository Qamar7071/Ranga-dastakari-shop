import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package, FolderTree, Users, Star, TicketPercent, Inbox, BarChart3, Settings,
  ExternalLink, LogOut, Menu, X,
} from 'lucide-react'
import { Logo } from '../common/Logo'
import { PageLoader } from '../common/Feedback'
import { logout } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import { useAdminManifest } from '../../hooks/useAdminManifest'
import { useAllOrders } from '../../hooks/useOrders'
import { hasUnreadChat } from '../../utils/chat'
import { useTitleBadge } from '../../hooks/useDocumentTitle'

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

function SideNav({ onNavigate, attention }) {
  return (
    <nav aria-label="Admin" className="space-y-1">
      {LINKS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-cream text-ink' : 'text-cream/90 hover:bg-cream/10 hover:text-cream'}`}>
          <Icon className="size-[18px]" aria-hidden />
          {label}
          {to === '/admin/orders' && attention > 0 && (
            <span className="ml-auto min-w-[1.4rem] rounded-full bg-terracotta px-1.5 text-center text-xs font-bold leading-[1.4rem] text-white" aria-label={`${attention} need attention`}>
              {attention > 99 ? '99+' : attention}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export default function AdminLayout() {
  useAdminManifest()
  const [open, setOpen] = useState(false)
  const { displayName } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])

  // Orders that need the owner: new orders waiting to be accepted, and unread customer messages.
  const { orders } = useAllOrders()
  const attention = orders.filter((o) => o.status === 'received' || hasUnreadChat(o, 'admin')).length
  useTitleBadge(attention)

  const doLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#F4EEE6] lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="hidden flex-col bg-ink p-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="rounded-2xl bg-cream px-3 py-2"><Logo compact stacked /></div>
        <p className="mb-3 mt-6 px-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-cream/90">Business</p>
        <div className="flex-1 overflow-y-auto"><SideNav attention={attention} /></div>
        <div className="mt-4 space-y-1 border-t border-cream/10 pt-4">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-cream/90 hover:bg-cream/10 hover:text-cream"><ExternalLink className="size-[18px]" /> View website</Link>
          <button type="button" onClick={doLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-cream/90 hover:bg-cream/10 hover:text-cream"><LogOut className="size-[18px]" /> Log out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-beige-dark/60 bg-[#F4EEE6]/90 px-5 backdrop-blur lg:px-8">
          <button type="button" className="rounded-full p-2 hover:bg-beige lg:hidden" onClick={() => setOpen(true)} aria-label="Open admin menu"><Menu className="size-5" /></button>
          <p className="text-sm muted">Signed in as <span className="font-semibold text-ink">{displayName}</span> · Admin</p>
          <Link to="/" className="hidden text-sm font-semibold text-terracotta-dark sm:block">View site ↗</Link>
        </header>
        <main className="px-5 py-8 lg:px-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="flex h-full w-72 flex-col bg-ink p-5 animate-fade-up" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="mb-6 flex items-center justify-between">
              <div className="rounded-2xl bg-cream px-3 py-2"><Logo compact stacked /></div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 text-cream hover:bg-cream/10" aria-label="Close menu"><X className="size-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto"><SideNav onNavigate={() => setOpen(false)} attention={attention} /></div>
            <button type="button" onClick={doLogout} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-cream/90 hover:bg-cream/10"><LogOut className="size-[18px]" /> Log out</button>
          </div>
        </div>
      )}
    </div>
  )
}
