import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert, Store } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from '../components/ui/Feedback'
import { Button } from '../components/ui/Button'
import { isSigningUp } from '../services/authService'
import { dashboardPath } from '../utils/roles'

function NoAccess({ icon: Icon, title, children, actions }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6">
      <div className="max-w-md text-center">
        <Icon className="mx-auto mb-4 size-10 text-terracotta" aria-hidden />
        <h1 className="display text-h1">{title}</h1>
        <p className="mt-3 text-muted">{children}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>
      </div>
    </div>
  )
}

const loginRedirect = (location, base = '/login') => `${base}?next=${encodeURIComponent(location.pathname + location.search)}`

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={loginRedirect(location)} replace />
  return <Outlet />
}

/** Login and sign-up pages. A signed-in user is sent to `next`, or to the dashboard for their role. */
export function GuestOnlyRoute() {
  const { user, loading, profileLoaded, isAdmin, isSeller } = useAuth()
  const location = useLocation()
  if (isSigningUp()) return <Outlet />
  if (loading || (user && !profileLoaded)) return <PageLoader />
  if (user) {
    const next = new URLSearchParams(location.search).get('next')
    return <Navigate to={next && next.startsWith('/') && !next.startsWith('//') ? next : dashboardPath({ isAdmin, isSeller })} replace />
  }
  return <Outlet />
}

/** Seller dashboard: only accounts that signed up as sellers. The role comes from the profile, which the rules lock. */
export function SellerRoute() {
  const { user, loading, profileLoaded, isSeller } = useAuth()
  const location = useLocation()
  if (loading || (user && !profileLoaded)) return <PageLoader />
  if (!user) return <Navigate to={loginRedirect(location)} replace />
  if (!isSeller) {
    return (
      <NoAccess
        icon={Store}
        title="Sellers only"
        actions={<><Button variant="secondary" to="/account">My dashboard</Button><Button to="/" variant="accent">Back to the marketplace</Button></>}
      >
        This is the dashboard for seller accounts. Your account is a buyer account, and the account type is chosen at sign-up.
        To sell, create a separate seller account with another email address.
      </NoAccess>
    )
  }
  return <Outlet />
}

export function AdminRoute() {
  const { user, isAdmin, loading, refreshClaims } = useAuth()
  const location = useLocation()
  const [checking, setChecking] = useState(false)
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={loginRedirect(location, '/admin/login')} replace />
  if (!isAdmin) {
    return (
      <NoAccess
        icon={ShieldAlert}
        title="Admins only"
        actions={<>
          <Button variant="secondary" to="/">Back to the marketplace</Button>
          <Button loading={checking} onClick={async () => { setChecking(true); await refreshClaims(); setChecking(false) }}>Refresh access</Button>
        </>}
      >
        This area is for the business owner. If you were just made an admin, refresh your access below.
      </NoAccess>
    )
  }
  return <Outlet />
}
