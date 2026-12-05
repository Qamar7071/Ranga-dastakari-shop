import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle2 } from 'lucide-react'
import { AuthShell } from './AuthShell'
import { Input } from '../../components/common/Field'
import { Button } from '../../components/common/Button'
import { useForm } from '../../hooks/useForm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules } from '../../utils/validation'
import { resetPassword } from '../../services/authService'

export default function ForgotPassword() {
  useDocumentTitle('Reset password')
  const [sent, setSent] = useState(false)
  const form = useForm({ email: '' }, { email: [rules.required('Enter your email.'), rules.email()] })
  const onSubmit = form.handleSubmit(async ({ email }) => {
    try {
      await resetPassword(email)
    } catch {
      /* Same message either way, so nobody can test which emails have accounts. */
    }
    setSent(true)
  })
  return (
    <AuthShell title="Reset" accent="password" subtitle="Enter your email and we will send you a link to choose a new password." image="/demo/name-garland.webp">
      {sent ? (
        <div className="rounded-2xl bg-sage-light p-5" role="status">
          <CheckCircle2 className="size-6" />
          <p className="mt-2 font-semibold">Check your inbox</p>
          <p className="mt-1 text-sm">If an account exists for that email, a reset link is on its way.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <Input label="Email" type="email" autoComplete="email" required {...form.bind('email')} />
          <Button type="submit" size="lg" className="w-full" icon={Mail} loading={form.submitting}>Send reset link</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm muted"><Link to="/login" className="font-semibold text-terracotta-dark hover:underline">Back to log in</Link></p>
    </AuthShell>
  )
}
