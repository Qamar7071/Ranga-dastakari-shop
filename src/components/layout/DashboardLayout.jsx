import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ExternalLink, LogOut, MoreHorizontal } from 'lucide-react'
import { Logo } from '../brand/Logo'
import { PageLoader } from '../ui/Feedback'
import { Drawer } from '../ui/Modal'
import { AccountMenu } from './AccountMenu'
import { logout } from '../../services/authService'

const MAX_BOTTOM = 4

function CountBadge({ value, label, className = '' }) {
  if (!value) return null
  return (
    <span className={`min-w-[1.25rem] rounded-full bg-terracotta-dark px-1.5 text-center text-[0.7rem] font-bold leading-5 text-white ${className}`} aria-label={label || `${value} new`}>
      {value > 99 ? '99+' : value}
    </span>
  )
}

function SideLinks({ links, onNavigate }) {
  return (
    <ul className="space-y-0.5">
      {links.map(({ to, label, icon: Icon, end, badge, badgeLabel }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-cream text-chocolate' : 'text-muted hover:bg-cream/60 hover:text-chocolate'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`size-[18px] ${isActive ? 'text-terracotta-dark' : ''}`} aria-hidden />
                {label}
                <CountBadge value={badge} label={badgeLabel} className="ml-auto" />
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

/**
 * Shared dashboard shell for buyers, sellers and the owner: a sidebar on large screens,
 * a top bar with the account menu, and a bottom tab bar on phones (with "More" when needed).
 */
export default function DashboardLayout({ label, links, actions }) {
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => setMoreOpen(false), [location.pathname])

  const needsMore = links.length > MAX_BOTTOM
  const bottom = needsMore ? links.slice(0, MAX_BOTTOM - 1) : links
  const moreBadge = needsMore ? links.slice(MAX_BOTTOM - 1).reduce((n, l) => n + (l.badge || 0), 0) : 0

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-white px-4 py-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="px-2"><Logo /></div>
        <p className="eyebrow mb-3 mt-8 px-3">{label}</p>
        <nav aria-label={`${label} dashboard`} className="min-h-0 flex-1 overflow-y-auto">
          <SideLinks links={links} />
        </nav>
        <div className="mt-4 space-y-0.5 border-t border-line pt-4">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream/60 hover:text-chocolate">
            <ExternalLink className="size-[18px]" aria-hidden /> View marketplace
          </Link>
          <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream/60 hover:text-chocolate">
            <LogOut className="size-[18px]" aria-hidden /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-ivory/90 px-5 backdrop-blur-md lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <Logo compact className="lg:hidden" />
            <span className="text-sm font-semibold lg:hidden">{label}</span>
            <span className="hidden text-sm text-muted lg:inline">{label} dashboard</span>
          </div>
          <div className="flex items-center gap-1.5">
            {actions}
            <AccountMenu variant="avatar" />
          </div>
        </header>
        <main className="px-5 py-8 lg:px-10 lg:py-10">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <nav aria-label={`${label} dashboard`} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <ul className="flex">
          {bottom.map(({ to, label: text, icon: Icon, end, badge, badgeLabel }) => (
            <li key={to} className="flex-1">
              <NavLink to={to} end={end} className={({ isActive }) => `relative flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-medium ${isActive ? 'text-terracotta-dark' : 'text-muted'}`}>
                <Icon className="size-5" aria-hidden />
                <span className="max-w-full truncate px-1">{text}</span>
                <CountBadge value={badge} label={badgeLabel} className="absolute left-1/2 top-1 ml-1.5" />
              </NavLink>
            </li>
          ))}
          {needsMore && (
            <li className="flex-1">
              <button type="button" onClick={() => setMoreOpen(true)} className="relative flex w-full flex-col items-center gap-1 py-2.5 text-[0.7rem] font-medium text-muted" aria-haspopup="dialog">
                <MoreHorizontal className="size-5" aria-hidden />
                More
                <CountBadge value={moreBadge} className="absolute left-1/2 top-1 ml-1.5" />
              </button>
            </li>
          )}
        </ul>
      </nav>

      {needsMore && (
        <Drawer open={moreOpen} onClose={() => setMoreOpen(false)} title={`${label} menu`}>
          <SideLinks links={links} onNavigate={() => setMoreOpen(false)} />
          <div className="mt-4 space-y-0.5 border-t border-line pt-4">
            <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream/60">
              <ExternalLink className="size-[18px]" aria-hidden /> View marketplace
            </Link>
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream/60">
              <LogOut className="size-[18px]" aria-hidden /> Sign out
            </button>
          </div>
        </Drawer>
      )}
    </div>
  )
}
