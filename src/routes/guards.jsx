import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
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
  const { user, loading, profileLoaded, isAdmin } = useAuth()
  const location = useLocation()
  if (isSigningUp()) return <Outlet />
  if (loading || (user && !profileLoaded)) return <PageLoader />
  if (user) {
    const next = new URLSearchParams(location.search).get('next')
    return <Navigate to={next && next.startsWith('/') && !next.startsWith('//') ? next : dashboardPath({ isAdmin })} replace />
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
          <Button variant="secondary" to="/">Back to the shop</Button>
          <Button loading={checking} onClick={async () => { setChecking(true); await refreshClaims(); setChecking(false) }}>Refresh access</Button>
        </>}
      >
        This area is for the business owner. If you were just made an admin, refresh your access below.
      </NoAccess>
    )
  }
  return <Outlet />
}
