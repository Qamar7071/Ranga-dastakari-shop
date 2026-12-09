import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { UserPlus, ShoppingBag, Store } from 'lucide-react'
import { AuthShell } from './AuthShell'
import { Input, RadioGroup } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { Notice } from '../../components/ui/Feedback'
import { useForm } from '../../hooks/useForm'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { register } from '../../services/authService'

const ROLE_OPTIONS = [
  { value: 'buyer', label: 'I want to buy', description: 'Shop, customize pieces and track your orders.', icon: ShoppingBag },
  { value: 'seller', label: 'I want to sell', description: 'Apply to open a shop for your crochet work.', icon: Store },
]

const sellerOnly = (check) => (v, values) => (values.role === 'seller' ? check(v) : null)

export default function Register() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const navigate = useNavigate()
  const { toast } = useToast()
  const form = useForm(
    { role: params.get('role') === 'seller' ? 'seller' : 'buyer', name: '', email: '', phone: '', shopName: '', city: '', password: '', confirm: '' },
    {
      name: [rules.required('Enter your name.'), rules.min(2), rules.max(80)],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.phone()],
      shopName: [sellerOnly(rules.required('Enter a name for your shop.')), sellerOnly(rules.min(2)), sellerOnly(rules.max(60))],
      city: [sellerOnly(rules.max(80))],
      password: [rules.required('Choose a password.'), rules.min(8, 'Use at least 8 characters.')],
      confirm: [rules.required('Confirm your password.'), rules.match((v) => v.password, 'Passwords do not match.')],
    },
  )
  const isSeller = form.values.role === 'seller'
  useDocumentTitle(isSeller ? 'Apply to sell' : 'Create account')

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await register(values)
      if (values.role === 'seller') {
        toast({ title: 'Application sent', description: 'Our team will review your shop. You can follow the status in your seller dashboard.' })
        navigate('/seller', { replace: true })
      } else {
        toast({ title: 'Account created', description: 'Welcome to CROCHÉA!' })
        navigate(next && next.startsWith('/') ? next : '/account', { replace: true })
      }
    } catch (err) {
      toast({ title: 'Could not create account', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  return (
    <AuthShell
      title={isSeller ? 'Apply to' : 'Create'}
      accent={isSeller ? 'sell' : 'account'}
      subtitle={isSeller ? 'Tell us about your shop. Every seller is reviewed by our team before their shop goes live.' : 'It takes a minute. You will be able to track every order from your dashboard.'}
      image={isSeller ? '/demo/freeform-mandala-process.webp' : '/demo/lilac-bow-frock.webp'}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <RadioGroup label="How will you use CROCHÉA?" name="role" value={form.values.role} onChange={(v) => form.setValue('role', v)} options={ROLE_OPTIONS} columns={2} />
        <Input label="Full name" autoComplete="name" required {...form.bind('name')} />
        <Input label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
        <Input label="Phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" hint="Optional, used for delivery and WhatsApp updates" {...form.bind('phone')} />
        {isSeller && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Shop name" required autoComplete="organization" hint="Shown to buyers once you are approved" {...form.bind('shopName')} />
            <Input label="City" autoComplete="address-level2" placeholder="e.g. Lahore" {...form.bind('city')} />
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Password" type="password" autoComplete="new-password" required {...form.bind('password')} />
          <Input label="Confirm password" type="password" autoComplete="new-password" required {...form.bind('confirm')} />
        </div>
        {isSeller && (
          <Notice>You choose buyer or seller once, when you sign up. A seller account can still buy from other shops.</Notice>
        )}
        <Button type="submit" variant="accent" size="lg" className="w-full" icon={isSeller ? Store : UserPlus} loading={form.submitting}>
          {isSeller ? 'Send application' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-terracotta-dark hover:underline">Log in</Link>
      </p>
    </AuthShell>
  )
}
