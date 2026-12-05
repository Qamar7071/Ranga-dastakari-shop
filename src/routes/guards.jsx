import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from '../components/common/Feedback'
import { Button } from '../components/common/Button'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <Outlet />
}

export function GuestOnlyRoute() {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (user) {
    const next = new URLSearchParams(location.search).get('next')
    return <Navigate to={next && next.startsWith('/') ? next : isAdmin ? '/admin' : '/account'} replace />
  }
  return <Outlet />
}

export function AdminRoute() {
  const { user, isAdmin, loading, refreshClaims } = useAuth()
  const location = useLocation()
  const [checking, setChecking] = useState(false)
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={`/admin/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-6">
        <div className="max-w-md text-center">
          <ShieldAlert className="mx-auto mb-4 size-10 text-terracotta-dark" />
          <h1 className="display text-4xl">Admins only</h1>
          <p className="mt-3 muted">
            This area is for the business owner. If you were just made an admin, refresh your access below.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" to="/">Back to shop</Button>
            <Button loading={checking} onClick={async () => { setChecking(true); await refreshClaims(); setChecking(false) }}>Refresh access</Button>
          </div>
        </div>
      </div>
    )
  }
  return <Outlet />
}
