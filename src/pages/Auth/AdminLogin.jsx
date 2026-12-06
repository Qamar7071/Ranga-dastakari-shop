import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react'
import { Logo } from '../../components/common/Logo'
import { Input } from '../../components/common/Field'
import { Button } from '../../components/common/Button'
import { PageLoader } from '../../components/common/Feedback'
import { useAuth } from '../../context/AuthContext'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAdminManifest } from '../../hooks/useAdminManifest'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { login, logout, hasOwnerAccess } from '../../services/authService'

/**
 * The owner's own way in: a focused login that works well on a phone. Owner access comes from
 * the admin claim or an admins/{uid} document (see hasOwnerAccess), never from anything typed
 * here, so a customer account is turned away.
 */
export default function AdminLogin() {
  useDocumentTitle('Owner login')
  useAdminManifest()
  const { user, isAdmin, loading } = useAuth()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = nextParam && nextParam.startsWith('/admin') ? nextParam : '/admin'
  const navigate = useNavigate()
  const { toast } = useToast()
  const [denied, setDenied] = useState(false)
  const form = useForm(
    { email: '', password: '' },
    { email: [rules.required('Enter your email.'), rules.email()], password: [rules.required('Enter your password.')] },
  )

  const onSubmit = form.handleSubmit(async ({ email, password }) => {
    setDenied(false)
    try {
      const cred = await login(email, password)
      if (!(await hasOwnerAccess(cred.user, { refresh: true }))) {
        await logout()
        setDenied(true)
        return
      }
      toast({ title: 'Welcome back!' })
      navigate(next, { replace: true })
    } catch (err) {
      toast({ title: 'Could not log in', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  if (loading) return <PageLoader />
  if (user && isAdmin) return <Navigate to={next} replace />

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="container-x flex items-center justify-between py-5">
        <Logo />
        <Link to="/" className="text-sm font-semibold text-terracotta-dark hover:underline">Back to shop</Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-md rounded-[2rem] bg-white p-7 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:p-10">
          <span className="flex size-12 items-center justify-center rounded-full bg-ink text-cream"><ShieldCheck className="size-6" aria-hidden /></span>
          <h1 className="display mt-5 text-4xl sm:text-5xl">Owner <span className="accent text-terracotta-dark">login</span></h1>
          <p className="mt-2 muted">Manage orders, chat with customers and update products from any phone, tablet or computer.</p>

          {user && !isAdmin ? (
            <div className="mt-7 space-y-4">
              <p className="rounded-2xl bg-beige/70 p-4 text-sm">
                You are signed in as <strong>{user.email}</strong>, which is a customer account. Log out, then sign in with the owner account.
              </p>
              <Button className="w-full" size="lg" variant="outline" icon={LogOut} onClick={() => logout()}>Log out</Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
              {denied && (
                <p role="alert" className="rounded-2xl bg-[#F6DCD6] px-4 py-3 text-sm">
                  This account does not have owner access. Customers can log in from the <Link to="/login" className="font-semibold underline">customer login</Link>.
                </p>
              )}
              <Input label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                required
                {...form.bind('password')}
                aside={<Link to="/forgot-password" className="text-xs font-semibold text-terracotta-dark hover:underline">Forgot password?</Link>}
              />
              <Button type="submit" size="lg" className="w-full" icon={LayoutDashboard} loading={form.submitting}>Open dashboard</Button>
            </form>
          )}
          <p className="mt-6 text-center text-xs muted">Tip: after logging in on your phone, use “Add to Home screen” to open the dashboard like an app.</p>
        </div>
      </main>
    </div>
  )
}
