import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { AuthShell } from './AuthShell'
import { Input } from '../../components/common/Field'
import { Button } from '../../components/common/Button'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { login, hasOwnerAccess } from '../../services/authService'

export default function Login() {
  useDocumentTitle('Log in')
  const [params] = useSearchParams()
  const next = params.get('next')
  const navigate = useNavigate()
  const { toast } = useToast()
  const form = useForm({ email: '', password: '' }, { email: [rules.required('Enter your email.'), rules.email()], password: [rules.required('Enter your password.')] })

  const onSubmit = form.handleSubmit(async ({ email, password }) => {
    try {
      const cred = await login(email, password)
      const owner = await hasOwnerAccess(cred.user)
      toast({ title: 'Welcome back!' })
      navigate(next && next.startsWith('/') ? next : owner ? '/admin' : '/account', { replace: true })
    } catch (err) {
      toast({ title: 'Could not log in', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  return (
    <AuthShell title="Welcome" accent="back" subtitle="Log in to track orders, save your wishlist and check out.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
        <Input label="Password" type="password" autoComplete="current-password" required {...form.bind('password')} aside={<Link to="/forgot-password" className="text-xs font-semibold text-terracotta-dark hover:underline">Forgot password?</Link>} />
        <Button type="submit" size="lg" className="w-full" icon={LogIn} loading={form.submitting}>Log in</Button>
      </form>
      <p className="mt-6 text-center text-sm muted">
        New here? <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-terracotta-dark hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  )
}
