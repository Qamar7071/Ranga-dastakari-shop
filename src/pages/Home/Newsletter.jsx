import { Send } from 'lucide-react'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Field'
import { useForm } from '../../hooks/useForm'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { subscribeNewsletter } from '../../services/messageService'
import { useToast } from '../../context/ToastContext'
import { YarnMark } from '../../components/common/Logo'

export function Newsletter() {
  const { toast } = useToast()
  const { bind, handleSubmit, submitting, reset } = useForm({ email: '' }, { email: [rules.required('Please enter your email.'), rules.email()] })
  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      const res = await subscribeNewsletter(email)
      toast({ title: res === 'exists' ? 'You are already on the list' : 'Welcome to the yarn club!', description: 'We will only email about new collections and offers.' })
      reset({ email: '' })
    } catch (err) {
      toast({ title: 'Could not subscribe', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })
  return (
    <section className="container-x" aria-labelledby="newsletter-title">
      <div className="relative overflow-hidden rounded-[2rem] bg-terracotta-dark px-6 py-12 text-cream sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:py-14" data-reveal="fade">
        <YarnMark className="pointer-events-none absolute -right-10 -top-10 size-56 opacity-15" />
        <div className="relative max-w-xl">
          <h2 id="newsletter-title" className="display text-4xl sm:text-5xl">Join the yarn club</h2>
          <p className="mt-3 text-cream/90">New collections, Eid and seasonal drops, and members-only offers. No spam, unsubscribe any time.</p>
        </div>
        <form onSubmit={onSubmit} noValidate className="relative mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-start lg:mt-0">
          <Input {...bind('email')} id="newsletter-email" type="email" placeholder="you@example.com" aria-label="Email address" className="flex-1 [&_p]:text-cream" autoComplete="email" />
          <Button type="submit" variant="light" icon={Send} loading={submitting} className="h-[3.05rem]">Subscribe</Button>
        </form>
      </div>
    </section>
  )
}
