import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { AuthShell } from './AuthShell'
import { Input } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { register } from '../../services/authService'
import { useSettings } from '../../context/SettingsContext'

export default function Register() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const navigate = useNavigate()
  const { toast } = useToast()
  const { store } = useSettings()
  useDocumentTitle('Create account')
  const form = useForm(
    { name: '', email: '', phone: '', password: '', confirm: '' },
    {
      name: [rules.required('Enter your name.'), rules.min(2), rules.max(80)],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.phone()],
      password: [rules.required('Choose a password.'), rules.min(8, 'Use at least 8 characters.')],
      confirm: [rules.required('Confirm your password.'), rules.match((v) => v.password, 'Passwords do not match.')],
    },
  )

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await register(values)
      toast({ title: 'Account created', description: `Welcome to ${store.name || 'Rang-o-Dastakari'}!` })
      navigate(next && next.startsWith('/') ? next : '/account', { replace: true })
    } catch (err) {
      toast({ title: 'Could not create account', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  return (
    <AuthShell
      title="Create"
      accent="account"
      subtitle="It takes a minute. You will be able to track every order from your dashboard."
      image="/demo/lilac-bow-frock.webp"
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Full name" autoComplete="name" required {...form.bind('name')} />
        <Input label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
        <Input label="Phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" hint="Optional, used for delivery and WhatsApp updates" {...form.bind('phone')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Password" type="password" autoComplete="new-password" required {...form.bind('password')} />
          <Input label="Confirm password" type="password" autoComplete="new-password" required {...form.bind('confirm')} />
        </div>
        <Button type="submit" variant="accent" size="lg" className="w-full" icon={UserPlus} loading={form.submitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-terracotta-dark hover:underline">Log in</Link>
      </p>
    </AuthShell>
  )
}
